import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { captureId, imageUrl, shopId, cameraId } = await req.json();
    if (!captureId || !imageUrl || !shopId || !cameraId) {
      return new Response(
        JSON.stringify({ error: "captureId, imageUrl, shopId, cameraId required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const apiKey = Deno.env.get("GOOGLE_VISION_API_KEY");
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "GOOGLE_VISION_API_KEY not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // 1. Call Google Vision API for person detection
    const visionRes = await fetch(
      `https://vision.googleapis.com/v1/images:annotate?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requests: [{
            image: { source: { imageUri: imageUrl } },
            features: [
              { type: "OBJECT_LOCALIZATION", maxResults: 30 },
            ],
          }],
        }),
      }
    );

    if (!visionRes.ok) {
      const errText = await visionRes.text();
      throw new Error(`Vision API error: ${visionRes.status} ${errText}`);
    }

    const visionData = await visionRes.json();
    const response = visionData.responses?.[0] || {};
    const objects = response.localizedObjectAnnotations || [];

    // Filter to persons with confidence >= 0.6 and min bounding box area 3%
    const persons = objects.filter((o: any) => {
      if (o.name !== "Person" && o.name !== "人") return false;
      if ((o.score ?? 0) < 0.6) return false;
      const verts = o.boundingPoly?.normalizedVertices;
      if (verts && verts.length >= 4) {
        const xs = verts.map((v: any) => v.x ?? 0);
        const ys = verts.map((v: any) => v.y ?? 0);
        const w = Math.max(...xs) - Math.min(...xs);
        const h = Math.max(...ys) - Math.min(...ys);
        if (w * h < 0.03) return false;
      }
      return true;
    });

    // Extract center points of detected persons (normalized 0-1)
    const detectedPoints = persons.map((p: any) => {
      const verts = p.boundingPoly?.normalizedVertices || [];
      const xs = verts.map((v: any) => v.x ?? 0);
      const ys = verts.map((v: any) => v.y ?? 0);
      return {
        cx: (Math.min(...xs) + Math.max(...xs)) / 2,
        cy: (Math.min(...ys) + Math.max(...ys)) / 2,
        confidence: p.score ?? 0,
        bbox: {
          x: Math.min(...xs),
          y: Math.min(...ys),
          w: Math.max(...xs) - Math.min(...xs),
          h: Math.max(...ys) - Math.min(...ys),
        },
      };
    });

    // 2. Get seat mappings for this camera
    const { data: mappings } = await supabase
      .from("camera_seat_mappings")
      .select("seat_id, x, y, width, height")
      .eq("camera_id", cameraId)
      .eq("shop_id", shopId);

    // 3. For each mapping, check if any person center falls inside
    const seatResults: Array<{ seat_id: string; detected: boolean; confidence: number }> = [];

    if (mappings && mappings.length > 0) {
      for (const mapping of mappings) {
        // Mapping coords are in normalized (0-100) percentages
        const mx = mapping.x / 100;
        const my = mapping.y / 100;
        const mw = mapping.width / 100;
        const mh = mapping.height / 100;

        let bestConfidence = 0;
        let detected = false;

        for (const point of detectedPoints) {
          if (
            point.cx >= mx && point.cx <= mx + mw &&
            point.cy >= my && point.cy <= my + mh
          ) {
            detected = true;
            bestConfidence = Math.max(bestConfidence, point.confidence);
          }
        }

        seatResults.push({ seat_id: mapping.seat_id, detected, confidence: bestConfidence });
      }

      // 4. Update seat statuses with smoothing
      for (const result of seatResults) {
        await supabase.rpc("update_seat_occupancy", {
          _seat_id: result.seat_id,
          _detected: result.detected,
          _confidence: result.confidence,
          _shop_id: shopId,
          _capture_id: captureId,
        });
      }
    }

    // 5. Update camera capture with vision results
    await supabase
      .from("camera_captures")
      .update({
        vision_status: "done",
        vision_has_person: persons.length > 0,
        vision_person_count: persons.length,
        vision_result_json: { ...response, detected_points: detectedPoints, seat_results: seatResults },
        vision_analyzed_at: new Date().toISOString(),
        vision_error_message: null,
      })
      .eq("id", captureId);

    return new Response(
      JSON.stringify({
        personCount: persons.length,
        detectedPoints,
        seatResults,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err: any) {
    console.error("detect-occupancy error:", err.message);
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
