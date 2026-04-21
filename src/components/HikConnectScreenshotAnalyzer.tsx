import { useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Camera, Loader2, Upload, X, AlertTriangle, CheckCircle, Settings } from "lucide-react";
import ScreenshotTemplateEditor from "./ScreenshotTemplateEditor";
import ScreenshotCameraManager from "./ScreenshotCameraManager";

interface Props {
  shopId: string;
  onClose: () => void;
}

async function blobFromCanvas(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => b ? resolve(b) : reject(new Error("toBlob failed")), "image/jpeg", 0.85);
  });
}

const HikConnectScreenshotAnalyzer = ({ shopId, onClose }: Props) => {
  const { toast } = useToast();
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState("");
  const [editorOpen, setEditorOpen] = useState(false);
  const [lastResult, setLastResult] = useState<{ count: number; previews: string[] } | null>(null);

  // Load active template + regions
  const { data: template, isLoading: tplLoading, refetch: refetchTpl } = useQuery({
    queryKey: ["layout_template_active", shopId],
    enabled: !!shopId,
    queryFn: async () => {
      const { data: tpls, error } = await (supabase as any).from("screenshot_layout_templates")
        .select("*").eq("shop_id", shopId).eq("is_active", true).order("created_at", { ascending: false }).limit(1);
      if (error) throw error;
      const tpl = tpls?.[0];
      if (!tpl) return null;
      const { data: regs, error: e2 } = await (supabase as any).from("screenshot_layout_regions")
        .select("*").eq("template_id", tpl.id).eq("is_active", true).order("sort_order");
      if (e2) throw e2;
      return { tpl, regions: regs || [] };
    },
  });

  const cropWithTemplate = async (file: File) => {
    if (!template || template.regions.length === 0) {
      toast({ title: "No template defined yet", description: "Click 'Define Screenshot Grid' first.", variant: "destructive" });
      return;
    }
    setBusy(true);
    setLastResult(null);
    try {
      console.log("[hik-crop] start, template", template.tpl.id, "regions", template.regions.length);
      setStage("Loading screenshot...");
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = URL.createObjectURL(file);
      await new Promise((res, rej) => { img.onload = res; img.onerror = rej; });
      console.log(`[hik-crop] image ${img.width}x${img.height}`);

      const ts = Date.now();
      const previews: string[] = [];
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d")!;

      for (let i = 0; i < template.regions.length; i++) {
        const r = template.regions[i];
        setStage(`Cropping camera ${i + 1}/${template.regions.length}: ${r.camera_name}...`);
        const sx = Math.floor(img.width * (Number(r.x) / 100));
        const sy = Math.floor(img.height * (Number(r.y) / 100));
        const sw = Math.floor(img.width * (Number(r.width) / 100));
        const sh = Math.floor(img.height * (Number(r.height) / 100));
        if (sw < 4 || sh < 4) {
          console.warn(`[hik-crop] region ${i} too small, skipping`);
          continue;
        }
        canvas.width = sw; canvas.height = sh;
        ctx.clearRect(0, 0, sw, sh);
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

        const blob = await blobFromCanvas(canvas);
        const path = `hik-crops/${shopId}/${ts}_${i}_${r.camera_name.replace(/\W+/g, "_")}.jpg`;
        const up = await supabase.storage.from("camera-captures").upload(path, blob, { contentType: "image/jpeg" });
        if (up.error) throw up.error;
        const pub = supabase.storage.from("camera-captures").getPublicUrl(path);
        console.log(`[hik-crop] region ${i} uploaded -> ${pub.data.publicUrl}`);

        // Insert as a normal capture so it shows up in Capture Gallery and Mapping
        if (!r.device_id) {
          console.warn(`[hik-crop] region ${i} has no device_id; skipping gallery insert`);
          continue;
        }
        const cap = await supabase.from("camera_captures" as any).insert({
          shop_id: shopId,
          device_id: r.device_id,
          file_path: path,
          image_url: pub.data.publicUrl,
          captured_at: new Date().toISOString(),
          source_type: "hik_screenshot_crop",
          status: "uploaded",
        }).select().single();
        if (cap.error) throw cap.error;

        // Bump device last_seen_at so Mapping picks it up
        await supabase.from("camera_devices_v2" as any)
          .update({ last_seen_at: new Date().toISOString() }).eq("id", r.device_id);

        previews.push(pub.data.publicUrl);
      }

      setLastResult({ count: previews.length, previews });
      qc.invalidateQueries({ queryKey: ["camera-captures", shopId] });
      qc.invalidateQueries({ queryKey: ["camera-devices", shopId] });
      toast({ title: "Crops added to Capture Gallery", description: `${previews.length} images created.` });
    } catch (err: any) {
      console.error("[hik-crop] failed:", err);
      toast({ title: "Failed to crop", description: err.message, variant: "destructive" });
    } finally {
      setBusy(false);
      setStage("");
    }
  };

  if (editorOpen) {
    return <ScreenshotTemplateEditor shopId={shopId} onClose={() => { setEditorOpen(false); refetchTpl(); }} />;
  }

  const hasTemplate = !!template && template.regions.length > 0;

  return (
    <div className="fixed inset-0 z-[100] bg-background overflow-y-auto">
      <div className="sticky top-0 bg-card border-b border-border px-4 py-3 flex items-center justify-between z-10">
        <div className="flex items-center gap-2">
          <Camera className="w-5 h-5 text-primary" />
          <h2 className="font-black text-sm">Hik-Connect Screenshot</h2>
        </div>
        <button onClick={onClose} className="p-2 rounded-lg hover:bg-muted">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="max-w-3xl mx-auto p-4 space-y-4">
        {tplLoading && (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-5 h-5 animate-spin text-primary" />
          </div>
        )}

        {!tplLoading && (
          <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-2">
              {hasTemplate ? (
                <>
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <p className="text-sm font-bold">Template ready · {template!.regions.length} camera region(s)</p>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4 text-yellow-500" />
                  <p className="text-sm font-bold">No template defined yet</p>
                </>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              {hasTemplate
                ? "New screenshots will be cropped using these saved regions and added to Capture Gallery automatically."
                : "Define the camera grid once on a reference screenshot. The same coordinates will then be reused for every future upload."}
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <Button variant="outline" onClick={() => setEditorOpen(true)} className="gap-1.5 flex-1">
                <Settings className="w-4 h-4" /> {hasTemplate ? "Edit template" : "Define Screenshot Grid"}
              </Button>
              <Button
                onClick={() => fileRef.current?.click()}
                disabled={!hasTemplate || busy}
                className="gap-1.5 flex-1"
              >
                <Upload className="w-4 h-4" /> Crop Using Saved Template
              </Button>
            </div>
            <input ref={fileRef} type="file" accept="image/png,image/jpeg" className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) cropWithTemplate(f);
                e.target.value = "";
              }} />
          </div>
        )}

        {busy && (
          <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-3">
            <Loader2 className="w-5 h-5 animate-spin text-primary" />
            <p className="text-sm font-bold">{stage || "Processing..."}</p>
          </div>
        )}

        {lastResult && (
          <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <p className="text-sm font-bold">Created {lastResult.count} cropped image(s)</p>
            </div>
            <p className="text-xs text-muted-foreground">
              They are now in Capture Gallery and selectable as cameras in Mapping.
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {lastResult.previews.map((u, i) => (
                <img key={i} src={u} alt="" className="w-full aspect-video object-cover rounded-md border border-border" />
              ))}
            </div>
          </div>
        )}

        {hasTemplate && <ScreenshotCameraManager shopId={shopId} />}
      </div>
    </div>
  );
};

export default HikConnectScreenshotAnalyzer;