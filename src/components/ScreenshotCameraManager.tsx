import { useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Camera,
  Loader2,
  Upload,
  Image as ImageIcon,
  ScanSearch,
  Users,
  CheckCircle2,
  Sparkles,
  X,
} from "lucide-react";

interface Props {
  shopId: string;
}

interface Region {
  id: string;
  template_id: string;
  shop_id: string;
  camera_name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  device_id: string | null;
}

interface Capture {
  id: string;
  device_id: string;
  image_url: string;
  captured_at: string;
  source_type: string | null;
  vision_status: string | null;
  vision_person_count: number | null;
}

interface SuggestedSeat {
  label: string;
  seat_type: "table" | "counter" | "booth" | "other";
  x: number; y: number; width: number; height: number;
  confidence?: number;
}

function blobFromCanvas(c: HTMLCanvasElement): Promise<Blob> {
  return new Promise((res, rej) =>
    c.toBlob((b) => (b ? res(b) : rej(new Error("toBlob failed"))), "image/jpeg", 0.9)
  );
}

const ScreenshotCameraManager = ({ shopId }: Props) => {
  const { toast } = useToast();
  const qc = useQueryClient();
  const fileRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const [busyRegion, setBusyRegion] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<string>("");
  const [previewCapture, setPreviewCapture] = useState<Capture | null>(null);
  const [layoutModal, setLayoutModal] = useState<{
    capture: Capture;
    seats: SuggestedSeat[];
  } | null>(null);
  const [occupancyModal, setOccupancyModal] = useState<{
    capture: Capture;
    personCount: number;
    occupied: { seat_id: string; seat_name: string; status: string }[];
  } | null>(null);

  // Load template + regions for this shop
  const { data: template } = useQuery({
    queryKey: ["layout_template_active", shopId],
    enabled: !!shopId,
    queryFn: async () => {
      const { data: tpls } = await (supabase as any)
        .from("screenshot_layout_templates")
        .select("*")
        .eq("shop_id", shopId)
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .limit(1);
      const tpl = tpls?.[0];
      if (!tpl) return null;
      const { data: regs } = await (supabase as any)
        .from("screenshot_layout_regions")
        .select("*")
        .eq("template_id", tpl.id)
        .eq("is_active", true)
        .order("sort_order");
      return { tpl, regions: (regs || []) as Region[] };
    },
  });

  // Load latest capture per device_id for these regions
  const deviceIds = (template?.regions || []).map((r) => r.device_id).filter(Boolean) as string[];
  const { data: latestByDevice } = useQuery({
    queryKey: ["latest_caps_by_device", shopId, deviceIds.join(",")],
    enabled: deviceIds.length > 0,
    queryFn: async () => {
      const { data } = await (supabase as any)
        .from("camera_captures")
        .select("*")
        .in("device_id", deviceIds)
        .order("captured_at", { ascending: false });
      const map: Record<string, Capture> = {};
      (data || []).forEach((c: Capture) => {
        if (!map[c.device_id]) map[c.device_id] = c;
      });
      return map;
    },
    refetchInterval: 5000,
  });

  if (!template || template.regions.length === 0) return null;

  // -----------------------------
  // Upload screenshot → crop region → store as capture
  // -----------------------------
  const handleScreenshotForRegion = async (region: Region, file: File) => {
    if (!region.device_id) {
      toast({ title: "Region not linked to a device", variant: "destructive" });
      return;
    }
    setBusyRegion(region.id);
    setBusyAction("Cropping...");
    try {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = URL.createObjectURL(file);
      await new Promise((res, rej) => { img.onload = res; img.onerror = rej; });

      const sx = Math.floor(img.width * (Number(region.x) / 100));
      const sy = Math.floor(img.height * (Number(region.y) / 100));
      const sw = Math.floor(img.width * (Number(region.width) / 100));
      const sh = Math.floor(img.height * (Number(region.height) / 100));
      console.log(`[hik-cap] region ${region.camera_name} -> ${sw}x${sh} @ ${sx},${sy}`);
      if (sw < 8 || sh < 8) throw new Error("Crop region too small");

      const canvas = document.createElement("canvas");
      canvas.width = sw; canvas.height = sh;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
      const blob = await blobFromCanvas(canvas);

      const ts = Date.now();
      const path = `hik-crops/${shopId}/${ts}_${region.camera_name.replace(/\W+/g, "_")}.jpg`;
      const up = await supabase.storage.from("camera-captures").upload(path, blob, { contentType: "image/jpeg" });
      if (up.error) throw up.error;
      const pub = supabase.storage.from("camera-captures").getPublicUrl(path);

      const ins = await supabase.from("camera_captures" as any).insert({
        shop_id: shopId,
        device_id: region.device_id,
        file_path: path,
        image_url: pub.data.publicUrl,
        captured_at: new Date().toISOString(),
        source_type: "hik_screenshot_crop",
        status: "uploaded",
      });
      if (ins.error) throw ins.error;

      await supabase.from("camera_devices_v2" as any)
        .update({ last_seen_at: new Date().toISOString() }).eq("id", region.device_id);

      toast({ title: "Crop saved", description: `${region.camera_name} updated` });
      qc.invalidateQueries({ queryKey: ["latest_caps_by_device", shopId] });
      qc.invalidateQueries({ queryKey: ["camera-captures", shopId] });
    } catch (e: any) {
      console.error(e);
      toast({ title: "Upload failed", description: e.message, variant: "destructive" });
    } finally {
      setBusyRegion(null);
      setBusyAction("");
    }
  };

  // -----------------------------
  // Analyze layout (suggest seat boxes via AI)
  // -----------------------------
  const analyzeLayout = async (region: Region, capture: Capture) => {
    setBusyRegion(region.id);
    setBusyAction("Analyzing layout...");
    try {
      const { data, error } = await supabase.functions.invoke("analyze-layout", {
        body: { imageUrl: capture.image_url, captureId: capture.id },
      });
      if (error) throw new Error(error.message);
      const seats: SuggestedSeat[] = data?.seats || [];
      if (seats.length === 0) {
        toast({ title: "No seats detected", description: "Try a clearer screenshot.", variant: "destructive" });
        return;
      }
      setLayoutModal({ capture, seats });
    } catch (e: any) {
      console.error(e);
      toast({ title: "Layout analysis failed", description: e.message, variant: "destructive" });
    } finally {
      setBusyRegion(null);
      setBusyAction("");
    }
  };

  // Persist suggested seats: create seats + camera_seat_mappings
  const acceptLayout = async (region: Region, capture: Capture, seats: SuggestedSeat[]) => {
    setBusyRegion(region.id);
    setBusyAction("Saving layout...");
    try {
      // Create seats
      const seatRows = seats.map((s, i) => ({
        shop_id: shopId,
        seat_name: `${region.camera_name}-${s.label || i + 1}`,
        seat_type: s.seat_type || "table",
        capacity: 1,
        is_active: true,
        display_order: i,
      }));
      const seatIns = await supabase.from("seats").insert(seatRows).select();
      if (seatIns.error) throw seatIns.error;
      const created = seatIns.data || [];

      // Create mappings linking camera_devices_v2.id <-> seat.id
      const mapRows = created.map((seat: any, i: number) => ({
        camera_id: region.device_id!,
        seat_id: seat.id,
        shop_id: shopId,
        x: seats[i].x,
        y: seats[i].y,
        width: seats[i].width,
        height: seats[i].height,
      }));
      if (mapRows.length > 0) {
        const mapIns = await supabase.from("camera_seat_mappings").insert(mapRows);
        if (mapIns.error) throw mapIns.error;
      }

      toast({ title: "Layout saved", description: `${created.length} seats added. Edit them in Mapping.` });
      setLayoutModal(null);
      qc.invalidateQueries({ queryKey: ["seats", shopId] });
    } catch (e: any) {
      console.error(e);
      toast({ title: "Save failed", description: e.message, variant: "destructive" });
    } finally {
      setBusyRegion(null);
      setBusyAction("");
    }
  };

  // -----------------------------
  // Analyze occupancy (Google Vision via existing analyze-capture)
  // -----------------------------
  const analyzeOccupancy = async (region: Region, capture: Capture) => {
    setBusyRegion(region.id);
    setBusyAction("Counting people...");
    try {
      const { data, error } = await supabase.functions.invoke("analyze-capture", {
        body: { captureId: capture.id, imageUrl: capture.image_url },
      });
      if (error) throw new Error(error.message);

      const personCount = data?.personCount ?? 0;
      const persons: any[] = (data?.raw?.localizedObjectAnnotations || []).filter(
        (o: any) => (o.name === "Person" || o.name === "人") && (o.score ?? 0) >= 0.5
      );

      // Compute person centers (% of image)
      const personCenters = persons.map((p) => {
        const v = p.boundingPoly?.normalizedVertices || [];
        const xs = v.map((q: any) => q.x ?? 0);
        const ys = v.map((q: any) => q.y ?? 0);
        return { cx: ((Math.min(...xs) + Math.max(...xs)) / 2) * 100, cy: ((Math.min(...ys) + Math.max(...ys)) / 2) * 100 };
      });

      // Load mappings for this camera
      const { data: maps } = await (supabase as any)
        .from("camera_seat_mappings")
        .select("id, seat_id, x, y, width, height, seats(seat_name)")
        .eq("camera_id", region.device_id!)
        .eq("shop_id", shopId);

      const occupied: { seat_id: string; seat_name: string; status: string }[] = [];
      if (!maps || maps.length === 0) {
        toast({
          title: "No seat layout yet",
          description: "Run Analyze Layout first to create seats, then Analyze Occupancy.",
          variant: "destructive",
        });
      } else {
        for (const m of maps) {
          const inside = personCenters.some(
            (pc) => pc.cx >= m.x && pc.cx <= m.x + m.width && pc.cy >= m.y && pc.cy <= m.y + m.height
          );
          const status = inside ? "occupied" : "vacant";
          occupied.push({ seat_id: m.seat_id, seat_name: m.seats?.seat_name || "?", status });

          // Persist into seat status pipeline
          await (supabase as any).rpc("update_seat_occupancy", {
            _seat_id: m.seat_id,
            _detected: inside,
            _confidence: inside ? 0.8 : 0.6,
            _shop_id: shopId,
            _capture_id: capture.id,
          });
        }
      }

      setOccupancyModal({ capture, personCount, occupied });
      qc.invalidateQueries({ queryKey: ["latest_caps_by_device", shopId] });
    } catch (e: any) {
      console.error(e);
      toast({ title: "Occupancy analysis failed", description: e.message, variant: "destructive" });
    } finally {
      setBusyRegion(null);
      setBusyAction("");
    }
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
      <div className="flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-primary" />
        <h3 className="font-black text-sm">Screenshot-based cameras</h3>
        <span className="text-[10px] text-muted-foreground ml-auto">{template.regions.length} cameras</span>
      </div>
      <p className="text-xs text-muted-foreground">
        Upload a Hik-Connect screenshot per camera, then analyze layout & occupancy on the cropped still.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {template.regions.map((r) => {
          const latest = latestByDevice?.[r.device_id || ""] || null;
          const isBusy = busyRegion === r.id;

          return (
            <div key={r.id} className="border border-border rounded-xl p-3 space-y-2 bg-background">
              <div className="flex items-center gap-2">
                <Camera className="w-3.5 h-3.5 text-primary" />
                <p className="text-xs font-bold truncate flex-1">{r.camera_name}</p>
                {latest?.vision_person_count != null && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-primary/15 text-primary">
                    👤 {latest.vision_person_count}
                  </span>
                )}
              </div>

              <div className="aspect-video bg-muted rounded-md overflow-hidden border border-border relative">
                {latest ? (
                  <img src={latest.image_url} alt={r.camera_name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[10px] text-muted-foreground">
                    No capture yet
                  </div>
                )}
                {latest && (
                  <span className="absolute top-1 left-1 text-[8px] bg-black/60 text-white px-1.5 py-0.5 rounded">
                    hik_screenshot_crop
                  </span>
                )}
              </div>

              {isBusy && (
                <div className="flex items-center gap-2 text-[11px] text-primary font-bold">
                  <Loader2 className="w-3 h-3 animate-spin" /> {busyAction}
                </div>
              )}

              <div className="grid grid-cols-2 gap-1.5">
                <Button
                  size="sm"
                  variant="default"
                  disabled={isBusy}
                  className="text-[10px] h-7 gap-1"
                  onClick={() => fileRefs.current[r.id]?.click()}
                >
                  <Upload className="w-3 h-3" /> Upload Screenshot
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={isBusy || !latest}
                  className="text-[10px] h-7 gap-1"
                  onClick={() => latest && setPreviewCapture(latest)}
                >
                  <ImageIcon className="w-3 h-3" /> Open Latest
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={isBusy || !latest}
                  className="text-[10px] h-7 gap-1"
                  onClick={() => latest && analyzeLayout(r, latest)}
                >
                  <ScanSearch className="w-3 h-3" /> Analyze Layout
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={isBusy || !latest}
                  className="text-[10px] h-7 gap-1"
                  onClick={() => latest && analyzeOccupancy(r, latest)}
                >
                  <Users className="w-3 h-3" /> Analyze Occupancy
                </Button>
              </div>

              <input
                ref={(el) => (fileRefs.current[r.id] = el)}
                type="file"
                accept="image/png,image/jpeg"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleScreenshotForRegion(r, f);
                  e.target.value = "";
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Preview latest crop */}
      <Dialog open={!!previewCapture} onOpenChange={(o) => !o && setPreviewCapture(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Latest cropped capture</DialogTitle>
          </DialogHeader>
          {previewCapture && (
            <div className="space-y-2">
              <img src={previewCapture.image_url} alt="" className="w-full rounded-lg border border-border" />
              <p className="text-xs text-muted-foreground">
                {new Date(previewCapture.captured_at).toLocaleString()} · {previewCapture.source_type}
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Layout suggestion preview */}
      <Dialog open={!!layoutModal} onOpenChange={(o) => !o && setLayoutModal(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Suggested seat layout ({layoutModal?.seats.length})</DialogTitle>
          </DialogHeader>
          {layoutModal && (
            <div className="space-y-3">
              <div className="relative w-full">
                <img src={layoutModal.capture.image_url} alt="" className="w-full rounded-lg border border-border" />
                {layoutModal.seats.map((s, i) => (
                  <div
                    key={i}
                    className="absolute border-2 border-primary bg-primary/20 rounded"
                    style={{
                      left: `${s.x}%`, top: `${s.y}%`,
                      width: `${s.width}%`, height: `${s.height}%`,
                    }}
                  >
                    <span className="absolute -top-4 left-0 text-[9px] font-bold bg-primary text-primary-foreground px-1 rounded">
                      {s.label}
                    </span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                Accepting will create seats + mappings. You can fine-tune positions in Mapping afterwards.
              </p>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" size="sm" onClick={() => setLayoutModal(null)}>Cancel</Button>
                <Button
                  size="sm"
                  onClick={() => {
                    const reg = template.regions.find((rr) => rr.device_id === layoutModal.capture.device_id);
                    if (reg) acceptLayout(reg, layoutModal.capture, layoutModal.seats);
                  }}
                  className="gap-1"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Accept & Save
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Occupancy result */}
      <Dialog open={!!occupancyModal} onOpenChange={(o) => !o && setOccupancyModal(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Occupancy result</DialogTitle>
          </DialogHeader>
          {occupancyModal && (
            <div className="space-y-3">
              <img src={occupancyModal.capture.image_url} alt="" className="w-full rounded-lg border border-border" />
              <p className="text-sm font-bold">People detected: {occupancyModal.personCount}</p>
              {occupancyModal.occupied.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {occupancyModal.occupied.map((o) => (
                    <div
                      key={o.seat_id}
                      className={`text-[11px] font-bold px-2 py-1 rounded border ${
                        o.status === "occupied"
                          ? "bg-red-500/10 border-red-500/40 text-red-500"
                          : "bg-green-500/10 border-green-500/40 text-green-600"
                      }`}
                    >
                      {o.seat_name}: {o.status}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  No saved seat regions. Run Analyze Layout first.
                </p>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ScreenshotCameraManager;