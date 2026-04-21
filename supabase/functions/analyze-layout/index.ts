import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

/**
 * Analyze a cropped still image and propose seat regions (tables / chairs).
 * Uses Lovable AI Gateway (google/gemini-3-flash-preview) with a structured tool call.
 * Returns: { seats: [{ label, seat_type, x, y, width, height, confidence }] }
 * x/y/width/height are PERCENTAGES (0–100) of the image.
 */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { imageUrl, captureId } = await req.json();
    if (!imageUrl) {
      return new Response(JSON.stringify({ error: "imageUrl required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "LOVABLE_API_KEY not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log("[analyze-layout] start", { imageUrl, captureId });

    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          {
            role: "system",
            content:
              "You analyze restaurant CCTV stills. Identify each visible seating spot (chair or seat at a table). Return a bounding box per seat as percentages of the full image (0-100). Be conservative: only mark clearly visible seats. Prefer 4-12 seats per image. If you cannot see a dining area, return an empty list.",
          },
          {
            role: "user",
            content: [
              { type: "text", text: "Detect seat positions in this restaurant camera image and return them via the tool." },
              { type: "image_url", image_url: { url: imageUrl } },
            ],
          },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "report_seats",
              description: "Report detected seat bounding boxes in the image",
              parameters: {
                type: "object",
                properties: {
                  seats: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        label: { type: "string", description: "Short label like 'Seat 1' or 'T1-A'" },
                        seat_type: { type: "string", enum: ["table", "counter", "booth", "other"] },
                        x: { type: "number", description: "Left in percent 0-100" },
                        y: { type: "number", description: "Top in percent 0-100" },
                        width: { type: "number", description: "Width in percent 0-100" },
                        height: { type: "number", description: "Height in percent 0-100" },
                        confidence: { type: "number", description: "0-1" },
                      },
                      required: ["label", "seat_type", "x", "y", "width", "height"],
                    },
                  },
                },
                required: ["seats"],
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "report_seats" } },
      }),
    });

    if (!aiRes.ok) {
      const t = await aiRes.text();
      console.error("[analyze-layout] AI error", aiRes.status, t);
      if (aiRes.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limited, try again shortly" }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (aiRes.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Add credits in Settings > Workspace > Usage." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      throw new Error(`AI error ${aiRes.status}: ${t}`);
    }

    const aiData = await aiRes.json();
    const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];
    let seats: any[] = [];
    if (toolCall?.function?.arguments) {
      try {
        const args = JSON.parse(toolCall.function.arguments);
        seats = Array.isArray(args.seats) ? args.seats : [];
      } catch (e) {
        console.error("[analyze-layout] parse error", e);
      }
    }

    // Clamp & sanitize
    seats = seats
      .map((s, i) => ({
        label: String(s.label || `Seat ${i + 1}`).slice(0, 24),
        seat_type: ["table", "counter", "booth", "other"].includes(s.seat_type) ? s.seat_type : "table",
        x: Math.max(0, Math.min(100, Number(s.x) || 0)),
        y: Math.max(0, Math.min(100, Number(s.y) || 0)),
        width: Math.max(2, Math.min(100, Number(s.width) || 8)),
        height: Math.max(2, Math.min(100, Number(s.height) || 8)),
        confidence: Math.max(0, Math.min(1, Number(s.confidence) || 0.5)),
      }))
      .slice(0, 20);

    console.log(`[analyze-layout] done, ${seats.length} seats`);

    return new Response(JSON.stringify({ seats }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err: any) {
    console.error("[analyze-layout] failed", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});