import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { captureId, imageUrl } = await req.json();
    if (!captureId || !imageUrl) {
      return new Response(
        JSON.stringify({ error: "captureId and imageUrl required" }),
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

    // Call Google Vision API
    const visionRes = await fetch(
      `https://vision.googleapis.com/v1/images:annotate?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requests: [
            {
              image: { source: { imageUri: imageUrl } },
              features: [
                { type: "OBJECT_LOCALIZATION", maxResults: 20 },
                { type: "FACE_DETECTION", maxResults: 20 },
              ],
            },
          ],
        }),
      }
    );

    if (!visionRes.ok) {
      const errText = await visionRes.text();
      throw new Error(`Vision API error: ${visionRes.status} ${errText}`);
    }

    const visionData = await visionRes.json();
    const response = visionData.responses?.[0] || {};

    // Count persons from object localization and face detection
    const objects = response.localizedObjectAnnotations || [];
    const personObjects = objects.filter(
      (o: any) => o.name === "Person" || o.name === "人"
    );
    const faceCount = (response.faceAnnotations || []).length;
    const personCount = Math.max(personObjects.length, faceCount);
    const hasPerson = personCount > 0;

    // Update capture row
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { error: updateError } = await supabase
      .from("camera_captures")
      .update({
        vision_status: "done",
        vision_has_person: hasPerson,
        vision_person_count: personCount,
        vision_result_json: response,
        vision_analyzed_at: new Date().toISOString(),
        vision_error_message: null,
      })
      .eq("id", captureId);

    if (updateError) {
      throw new Error(`DB update error: ${updateError.message}`);
    }

    return new Response(
      JSON.stringify({ hasPerson, personCount, raw: response }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err: any) {
    // Try to update status to error if captureId available
    try {
      const body = await req.clone().json().catch(() => ({}));
      if (body.captureId) {
        const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
        const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
        const supabase = createClient(supabaseUrl, supabaseKey);
        await supabase
          .from("camera_captures")
          .update({
            vision_status: "error",
            vision_error_message: err.message,
          })
          .eq("id", body.captureId);
      }
    } catch (_) {}

    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
