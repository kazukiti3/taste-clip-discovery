import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Upload, X, Plus, Trash2, Save, Grid3X3 } from "lucide-react";

interface Props {
  shopId: string;
  onClose: () => void;
}

interface Region {
  id?: string;
  camera_name: string;
  x: number; y: number; width: number; height: number; // percent
  sort_order: number;
  is_active: boolean;
  device_id?: string | null;
  _dirty?: boolean;
  _new?: boolean;
}

type DragMode = null | "move" | "nw" | "ne" | "sw" | "se";

const COLORS = [
  "#facc15", "#22d3ee", "#a78bfa", "#fb923c", "#34d399",
  "#f472b6", "#60a5fa", "#e879f9", "#fbbf24", "#2dd4bf",
];

const ScreenshotTemplateEditor = ({ shopId, onClose }: Props) => {
  const { toast } = useToast();
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState("");
  const [templateId, setTemplateId] = useState<string | null>(null);
  const [refUrl, setRefUrl] = useState<string | null>(null);
  const [refDims, setRefDims] = useState<{ w: number; h: number } | null>(null);
  const [regions, setRegions] = useState<Region[]>([]);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const [drag, setDrag] = useState<{ idx: number; mode: DragMode; startX: number; startY: number; orig: Region } | null>(null);

  // Load existing active template for this shop
  const { data: existing } = useQuery({
    queryKey: ["layout_template", shopId],
    enabled: !!shopId,
    queryFn: async () => {
      const { data: tpls, error } = await (supabase as any).from("screenshot_layout_templates")
        .select("*").eq("shop_id", shopId).eq("is_active", true).order("created_at", { ascending: false }).limit(1);
      if (error) throw error;
      const tpl = tpls?.[0];
      if (!tpl) return null;
      const { data: regs } = await (supabase as any).from("screenshot_layout_regions")
        .select("*").eq("template_id", tpl.id).order("sort_order");
      return { tpl, regs: regs || [] };
    },
  });

  useEffect(() => {
    if (existing?.tpl) {
      setTemplateId(existing.tpl.id);
      setRefUrl(existing.tpl.reference_image_url);
      if (existing.tpl.reference_width && existing.tpl.reference_height) {
        setRefDims({ w: existing.tpl.reference_width, h: existing.tpl.reference_height });
      }
      setRegions((existing.regs as any[]).map((r) => ({
        id: r.id, camera_name: r.camera_name,
        x: Number(r.x), y: Number(r.y), width: Number(r.width), height: Number(r.height),
        sort_order: r.sort_order, is_active: r.is_active, device_id: r.device_id,
      })));
    }
  }, [existing?.tpl?.id]);

  const onPickFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast({ title: "Please select a JPG or PNG image", variant: "destructive" });
      return;
    }
    setBusy(true);
    setStage("Uploading reference screenshot...");
    try {
      const ts = Date.now();
      const ext = file.name.split(".").pop() || "jpg";
      const path = `templates/${shopId}/${ts}.${ext}`;
      const up = await supabase.storage.from("camera-captures").upload(path, file, { contentType: file.type });
      if (up.error) throw up.error;
      const pub = supabase.storage.from("camera-captures").getPublicUrl(path);

      // Get dimensions
      const img = new Image();
      img.src = URL.createObjectURL(file);
      await new Promise((res, rej) => { img.onload = res; img.onerror = rej; });
      const w = img.width, h = img.height;

      // Deactivate any prior active templates
      await (supabase as any).from("screenshot_layout_templates").update({ is_active: false }).eq("shop_id", shopId);

      const ins = await (supabase as any).from("screenshot_layout_templates").insert({
        shop_id: shopId, name: "Default", reference_image_url: pub.data.publicUrl,
        reference_image_path: path, reference_width: w, reference_height: h, is_active: true,
      }).select().single();
      if (ins.error) throw ins.error;

      setTemplateId(ins.data.id);
      setRefUrl(pub.data.publicUrl);
      setRefDims({ w, h });
      setRegions([]);
      console.log("[template] created template:", ins.data.id);
    } catch (err: any) {
      console.error("[template] upload failed:", err);
      toast({ title: "Upload failed", description: err.message, variant: "destructive" });
    } finally {
      setBusy(false); setStage("");
    }
  };

  const addRegion = () => {
    if (!templateId) return;
    const next: Region = {
      camera_name: `Camera ${regions.length + 1}`,
      x: 10, y: 10, width: 25, height: 25,
      sort_order: regions.length, is_active: true,
      _new: true, _dirty: true,
    };
    setRegions((r) => [...r, next]);
    setSelectedIdx(regions.length);
  };

  const updateRegion = (i: number, patch: Partial<Region>) => {
    setRegions((rs) => rs.map((r, idx) => idx === i ? { ...r, ...patch, _dirty: true } : r));
  };

  const deleteRegion = async (i: number) => {
    const r = regions[i];
    if (r.id) {
      await (supabase as any).from("screenshot_layout_regions").delete().eq("id", r.id);
      // also clean up the device row if any
      if (r.device_id) {
        await supabase.from("camera_devices_v2" as any).delete().eq("id", r.device_id);
      }
    }
    setRegions((rs) => rs.filter((_, idx) => idx !== i));
    setSelectedIdx(null);
  };

  // Pointer handlers (work for mouse + touch via Pointer Events)
  const onPointerDown = (e: React.PointerEvent, idx: number, mode: DragMode) => {
    e.stopPropagation();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    setSelectedIdx(idx);
    setDrag({ idx, mode, startX: e.clientX, startY: e.clientY, orig: { ...regions[idx] } });
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const dxPct = ((e.clientX - drag.startX) / rect.width) * 100;
    const dyPct = ((e.clientY - drag.startY) / rect.height) * 100;
    const o = drag.orig;
    let next: Partial<Region> = {};
    if (drag.mode === "move") {
      next = {
        x: Math.max(0, Math.min(100 - o.width, o.x + dxPct)),
        y: Math.max(0, Math.min(100 - o.height, o.y + dyPct)),
      };
    } else {
      let nx = o.x, ny = o.y, nw = o.width, nh = o.height;
      if (drag.mode === "nw") { nx = o.x + dxPct; ny = o.y + dyPct; nw = o.width - dxPct; nh = o.height - dyPct; }
      if (drag.mode === "ne") { ny = o.y + dyPct; nw = o.width + dxPct; nh = o.height - dyPct; }
      if (drag.mode === "sw") { nx = o.x + dxPct; nw = o.width - dxPct; nh = o.height + dyPct; }
      if (drag.mode === "se") { nw = o.width + dxPct; nh = o.height + dyPct; }
      // Clamp
      if (nw < 3) nw = 3; if (nh < 3) nh = 3;
      if (nx < 0) { nw += nx; nx = 0; }
      if (ny < 0) { nh += ny; ny = 0; }
      if (nx + nw > 100) nw = 100 - nx;
      if (ny + nh > 100) nh = 100 - ny;
      next = { x: nx, y: ny, width: nw, height: nh };
    }
    updateRegion(drag.idx, next);
  };

  const onPointerUp = () => setDrag(null);

  const saveAll = async () => {
    if (!templateId) return;
    if (regions.length === 0) {
      toast({ title: "Add at least one camera region", variant: "destructive" });
      return;
    }
    setBusy(true);
    setStage("Saving template...");
    try {
      const updated: Region[] = [...regions];
      for (let i = 0; i < updated.length; i++) {
        const r = updated[i];
        // Ensure a backing camera_devices_v2 row exists for this region (used by Capture Gallery + Mapping)
        if (!r.device_id) {
          const dev = await supabase.from("camera_devices_v2" as any).insert({
            shop_id: shopId,
            device_name: r.camera_name,
            device_type: "hik_screenshot",
            location_note: "From Hik-Connect template",
            is_active: true,
          }).select().single();
          if (dev.error) throw dev.error;
          r.device_id = (dev.data as any).id;
        } else {
          // Keep device name in sync
          await supabase.from("camera_devices_v2" as any).update({ device_name: r.camera_name }).eq("id", r.device_id);
        }
        const payload = {
          template_id: templateId, shop_id: shopId,
          camera_name: r.camera_name, x: r.x, y: r.y, width: r.width, height: r.height,
          sort_order: i, is_active: r.is_active, device_id: r.device_id,
        };
        if (r.id) {
          const { error } = await (supabase as any).from("screenshot_layout_regions").update(payload).eq("id", r.id);
          if (error) throw error;
        } else {
          const { data, error } = await (supabase as any).from("screenshot_layout_regions").insert(payload).select().single();
          if (error) throw error;
          r.id = (data as any).id;
        }
        r._dirty = false; r._new = false;
      }
      setRegions(updated);
      qc.invalidateQueries({ queryKey: ["layout_template", shopId] });
      qc.invalidateQueries({ queryKey: ["camera-devices", shopId] });
      toast({ title: "Template saved", description: `${updated.length} camera regions ready.` });
    } catch (err: any) {
      console.error("[template] save failed:", err);
      toast({ title: "Save failed", description: err.message, variant: "destructive" });
    } finally {
      setBusy(false); setStage("");
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-background overflow-y-auto">
      <div className="sticky top-0 bg-card border-b border-border px-4 py-3 flex items-center justify-between z-10">
        <div className="flex items-center gap-2">
          <Grid3X3 className="w-5 h-5 text-primary" />
          <h2 className="font-black text-sm">Screenshot Grid Template</h2>
        </div>
        <button onClick={onClose} className="p-2 rounded-lg hover:bg-muted">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="max-w-5xl mx-auto p-4 space-y-4">
        {!refUrl && !busy && (
          <div
            onClick={() => fileRef.current?.click()}
            className="border-2 border-dashed border-border rounded-2xl p-12 text-center cursor-pointer hover:border-primary hover:bg-primary/5 transition-colors"
          >
            <Upload className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm font-bold">Upload a reference Hik-Connect screenshot</p>
            <p className="text-xs text-muted-foreground mt-1">You'll draw the camera tile rectangles on top of it.</p>
          </div>
        )}
        <input ref={fileRef} type="file" accept="image/png,image/jpeg" className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) onPickFile(f); e.target.value = ""; }} />

        {busy && (
          <div className="bg-card border border-border rounded-xl p-6 flex items-center gap-3">
            <Loader2 className="w-5 h-5 animate-spin text-primary" />
            <p className="text-sm font-bold">{stage || "Working..."}</p>
          </div>
        )}

        {refUrl && (
          <>
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="text-xs text-muted-foreground">
                {regions.length} region{regions.length !== 1 ? "s" : ""} ·
                {refDims ? ` ${refDims.w}×${refDims.h}px` : ""}
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline" onClick={addRegion} className="gap-1.5">
                  <Plus className="w-3.5 h-3.5" /> Add region
                </Button>
                <Button size="sm" onClick={saveAll} disabled={busy} className="gap-1.5">
                  <Save className="w-3.5 h-3.5" /> Save template
                </Button>
              </div>
            </div>

            <div
              ref={canvasRef}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerLeave={onPointerUp}
              className="relative w-full bg-muted rounded-lg overflow-hidden select-none"
              style={{ touchAction: "none" }}
            >
              <img src={refUrl} alt="reference" className="w-full block pointer-events-none" draggable={false} />
              {regions.map((r, i) => {
                const color = COLORS[i % COLORS.length];
                const selected = selectedIdx === i;
                return (
                  <div
                    key={i}
                    onPointerDown={(e) => onPointerDown(e, i, "move")}
                    className="absolute cursor-move"
                    style={{
                      left: `${r.x}%`, top: `${r.y}%`, width: `${r.width}%`, height: `${r.height}%`,
                      border: `2px solid ${color}`, background: `${color}22`,
                      boxShadow: selected ? `0 0 0 2px ${color}` : undefined,
                    }}
                  >
                    <div className="absolute top-0 left-0 px-1.5 py-0.5 text-[10px] font-black text-white"
                      style={{ background: color }}>
                      {i + 1}. {r.camera_name}
                    </div>
                    {/* Resize handles */}
                    {(["nw","ne","sw","se"] as const).map((corner) => (
                      <div
                        key={corner}
                        onPointerDown={(e) => onPointerDown(e, i, corner)}
                        className="absolute w-3 h-3 bg-white border-2 rounded-sm"
                        style={{
                          borderColor: color,
                          cursor: corner === "nw" || corner === "se" ? "nwse-resize" : "nesw-resize",
                          top: corner.startsWith("n") ? -6 : "auto",
                          bottom: corner.startsWith("s") ? -6 : "auto",
                          left: corner.endsWith("w") ? -6 : "auto",
                          right: corner.endsWith("e") ? -6 : "auto",
                        }}
                      />
                    ))}
                  </div>
                );
              })}
            </div>

            {/* Region list */}
            <div className="space-y-2">
              {regions.map((r, i) => (
                <div key={i} className={`bg-card border rounded-lg p-3 flex items-center gap-2 ${selectedIdx === i ? "border-primary" : "border-border"}`}>
                  <div className="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-black text-white"
                    style={{ background: COLORS[i % COLORS.length] }}>{i + 1}</div>
                  <input
                    value={r.camera_name}
                    onChange={(e) => updateRegion(i, { camera_name: e.target.value })}
                    onFocus={() => setSelectedIdx(i)}
                    className="flex-1 px-2 py-1 rounded border border-border bg-background text-xs"
                  />
                  <span className="text-[10px] text-muted-foreground tabular-nums hidden sm:inline">
                    {r.x.toFixed(0)},{r.y.toFixed(0)} · {r.width.toFixed(0)}×{r.height.toFixed(0)}
                  </span>
                  <button
                    onClick={() => deleteRegion(i)}
                    className="p-1.5 rounded hover:bg-red-50">
                    <Trash2 className="w-3.5 h-3.5 text-red-500" />
                  </button>
                </div>
              ))}
              {regions.length === 0 && (
                <p className="text-xs text-muted-foreground text-center py-4">
                  Click <strong>Add region</strong> to draw your first camera tile, then drag/resize on the image above.
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ScreenshotTemplateEditor;