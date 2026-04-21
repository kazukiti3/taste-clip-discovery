import { useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Camera, Loader2, Upload, Check, Utensils, X, AlertTriangle, RefreshCw } from "lucide-react";

interface Props {
  shopId: string;
  onClose: () => void;
}

type SceneType = "dining" | "kitchen" | "hallway" | "stairs" | "utility" | "unknown";

const sceneColors: Record<SceneType, string> = {
  dining: "bg-green-100 text-green-700 border-green-300",
  kitchen: "bg-orange-100 text-orange-700 border-orange-300",
  hallway: "bg-blue-100 text-blue-700 border-blue-300",
  stairs: "bg-purple-100 text-purple-700 border-purple-300",
  utility: "bg-gray-100 text-gray-700 border-gray-300",
  unknown: "bg-muted text-muted-foreground border-border",
};

const sceneLabels: Record<SceneType, string> = {
  dining: "Dining (seating)",
  kitchen: "Kitchen",
  hallway: "Hallway",
  stairs: "Stairs",
  utility: "Utility",
  unknown: "Unknown",
};

/**
 * Detect grid layout. Hik-Connect tiles are landscape (~16:9 or 4:3).
 * For phone screenshots (portrait), the most common layouts are 1x2, 2x2, 3x2.
 * For tablet/desktop (landscape), 2x2, 3x3, 4x4 are common.
 * We score by tile aspect closeness to 16:9 AND penalize 1x1 (rarely correct).
 */
function detectGrid(width: number, height: number): { rows: number; cols: number } {
  const isPortrait = height > width;
  const candidates = isPortrait
    ? [
        { rows: 2, cols: 1 }, { rows: 3, cols: 1 }, { rows: 4, cols: 1 },
        { rows: 2, cols: 2 }, { rows: 3, cols: 2 }, { rows: 4, cols: 2 },
      ]
    : [
        { rows: 1, cols: 2 }, { rows: 2, cols: 2 }, { rows: 2, cols: 3 },
        { rows: 3, cols: 3 }, { rows: 3, cols: 4 }, { rows: 4, cols: 4 },
      ];

  let best = candidates[0];
  let bestScore = Infinity;
  for (const c of candidates) {
    const tileRatio = (width / c.cols) / (height / c.rows);
    // Hik tiles are commonly 16:9 (1.78) or 4:3 (1.33). Score against the closer one.
    const score = Math.min(
      Math.abs(tileRatio - 16 / 9),
      Math.abs(tileRatio - 4 / 3),
    );
    if (score < bestScore) { bestScore = score; best = c; }
  }
  console.log(`[hik-connect] grid auto-detect: ${best.rows}x${best.cols} (img ${width}x${height}, portrait=${isPortrait})`);
  return best;
}

/** Heuristic scene classification by simple color analysis. */
function classifyScene(imageData: ImageData): { scene: SceneType; isSeating: boolean } {
  const data = imageData.data;
  let r = 0, g = 0, b = 0, brightness = 0;
  const sample = Math.floor(data.length / 4 / 5000) || 1;
  let count = 0;
  for (let i = 0; i < data.length; i += 4 * sample) {
    r += data[i]; g += data[i + 1]; b += data[i + 2];
    brightness += (data[i] + data[i + 1] + data[i + 2]) / 3;
    count++;
  }
  r /= count; g /= count; b /= count; brightness /= count;

  // Very dark = utility/storage
  if (brightness < 40) return { scene: "utility", isSeating: false };
  // Strong warm tones (high R, moderate G, low B) common in dining/kitchen
  const warm = r > 110 && r > b + 20;
  const cool = b > r + 10;
  // Neutral/grey hallways
  const neutral = Math.abs(r - g) < 12 && Math.abs(g - b) < 12;

  if (warm && brightness > 90) {
    // Dining vs kitchen: kitchens tend to be brighter/whiter
    if (brightness > 160 && Math.abs(r - g) < 25) return { scene: "kitchen", isSeating: false };
    return { scene: "dining", isSeating: true };
  }
  if (cool) return { scene: "stairs", isSeating: false };
  if (neutral) return { scene: "hallway", isSeating: false };
  return { scene: "unknown", isSeating: false };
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
  const [stage, setStage] = useState<string>("");
  const [uploadId, setUploadId] = useState<string | null>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [manualRows, setManualRows] = useState<number>(2);
  const [manualCols, setManualCols] = useState<number>(2);
  const [topCropPct, setTopCropPct] = useState<number>(0);
  const [bottomCropPct, setBottomCropPct] = useState<number>(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const { data: upload } = useQuery({
    queryKey: ["screenshot_upload", uploadId],
    enabled: !!uploadId,
    queryFn: async () => {
      const { data, error } = await supabase.from("screenshot_uploads").select("*").eq("id", uploadId!).single();
      if (error) throw error;
      return data;
    },
  });

  const { data: crops = [] } = useQuery({
    queryKey: ["screenshot_crops", uploadId],
    enabled: !!uploadId,
    queryFn: async () => {
      const { data, error } = await supabase.from("screenshot_camera_crops")
        .select("*").eq("upload_id", uploadId!).order("grid_row").order("grid_col");
      if (error) throw error;
      return data;
    },
    refetchInterval: (query) => {
      const d = query.state.data as any[] | undefined;
      return d && d.length > 0 ? false : 1500;
    },
  });

  const { data: sources = [] } = useQuery({
    queryKey: ["analysis_sources", shopId],
    enabled: !!shopId,
    queryFn: async () => {
      const { data, error } = await supabase.from("shop_analysis_camera_sources")
        .select("*").eq("shop_id", shopId).order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const onPickFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast({ title: "Please select a JPG or PNG image", variant: "destructive" });
      return;
    }
    setPendingFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    // Pre-fill manual grid using auto-detect.
    const img = new Image();
    img.onload = () => {
      const g = detectGrid(img.width, img.height);
      setManualRows(g.rows);
      setManualCols(g.cols);
    };
    img.src = URL.createObjectURL(file);
  };

  const handleFile = async (file: File, rows: number, cols: number, topPct: number, bottomPct: number) => {
    if (!shopId) { toast({ title: "No shop selected", variant: "destructive" }); return; }
    if (!file.type.startsWith("image/")) { toast({ title: "Please select a JPG or PNG image", variant: "destructive" }); return; }
    console.log(`[hik-connect] start processing rows=${rows} cols=${cols} top=${topPct}% bottom=${bottomPct}%`);

    setBusy(true);
    let newUploadId: string | null = null;
    try {
      // 1. Upload original screenshot
      setStage("Uploading screenshot...");
      const ts = Date.now();
      const ext = file.name.split(".").pop() || "jpg";
      const path = `screenshots/${shopId}/${ts}.${ext}`;
      const up = await supabase.storage.from("camera-captures").upload(path, file, { contentType: file.type, upsert: false });
      if (up.error) throw up.error;
      const pub = supabase.storage.from("camera-captures").getPublicUrl(path);
      console.log("[hik-connect] uploaded original:", pub.data.publicUrl);

      const ins = await supabase.from("screenshot_uploads").insert({
        shop_id: shopId, image_url: pub.data.publicUrl, file_path: path, status: "processing",
      }).select().single();
      if (ins.error) throw ins.error;
      newUploadId = ins.data.id;
      setUploadId(newUploadId);

      // 2. Load image into canvas
      setStage("Loading image...");
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = URL.createObjectURL(file);
      await new Promise((res, rej) => { img.onload = res; img.onerror = rej; });
      console.log(`[hik-connect] image loaded ${img.width}x${img.height}`);

      // Strip top/bottom UI chrome based on user-supplied percentages.
      const topOffset = Math.floor(img.height * (topPct / 100));
      const usableH = Math.floor(img.height * (1 - (topPct + bottomPct) / 100));
      const tileW = Math.floor(img.width / cols);
      const tileH = Math.floor(usableH / rows);
      console.log(`[hik-connect] tile size ${tileW}x${tileH}, topOffset=${topOffset}, usableH=${usableH}`);

      const canvas = document.createElement("canvas");
      canvas.width = tileW; canvas.height = tileH;
      const ctx = canvas.getContext("2d")!;

      const cropRows = [];
      let idx = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          idx++;
          setStage(`Cropping camera ${idx}/${rows * cols}...`);
          ctx.clearRect(0, 0, tileW, tileH);
          ctx.drawImage(img, c * tileW, topOffset + r * tileH, tileW, tileH, 0, 0, tileW, tileH);

          // Classify
          const sample = ctx.getImageData(0, 0, tileW, tileH);
          const { scene, isSeating } = classifyScene(sample);
          console.log(`[hik-connect] tile ${idx} (r=${r},c=${c}) -> scene=${scene} seating=${isSeating}`);

          const blob = await blobFromCanvas(canvas);
          const cropPath = `screenshots/${shopId}/${ts}_crop_${r}_${c}.jpg`;
          const cu = await supabase.storage.from("camera-captures").upload(cropPath, blob, { contentType: "image/jpeg" });
          if (cu.error) throw cu.error;
          const cpub = supabase.storage.from("camera-captures").getPublicUrl(cropPath);

          cropRows.push({
            upload_id: newUploadId,
            shop_id: shopId,
            camera_name: `Camera ${idx}`,
            scene_type: scene,
            is_seating_candidate: isSeating,
            cropped_image_url: cpub.data.publicUrl,
            cropped_image_path: cropPath,
            bbox_x: c * tileW, bbox_y: topOffset + r * tileH, bbox_width: tileW, bbox_height: tileH,
            grid_row: r, grid_col: c,
          });
        }
      }

      const cri = await supabase.from("screenshot_camera_crops").insert(cropRows);
      if (cri.error) throw cri.error;
      console.log(`[hik-connect] inserted ${cropRows.length} crop rows`);

      await supabase.from("screenshot_uploads").update({
        status: "done", processed_at: new Date().toISOString(),
        detected_rows: rows, detected_cols: cols,
      }).eq("id", newUploadId);

      qc.invalidateQueries({ queryKey: ["screenshot_upload", newUploadId] });
      qc.invalidateQueries({ queryKey: ["screenshot_crops", newUploadId] });
      setPendingFile(null);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
      toast({ title: "Analysis done", description: `Detected ${rows}×${cols} grid.` });
    } catch (err: any) {
      console.error("[hik-connect] failed:", err);
      if (newUploadId) {
        await supabase.from("screenshot_uploads").update({ status: "error", error_message: err.message }).eq("id", newUploadId);
      }
      toast({ title: "Failed to process screenshot", description: err.message, variant: "destructive" });
    } finally {
      setBusy(false);
      setStage("");
    }
  };

  const useAsSource = async (crop: any) => {
    try {
      const ins = await supabase.from("shop_analysis_camera_sources").insert({
        shop_id: shopId, crop_id: crop.id, camera_name: crop.camera_name,
        scene_type: crop.scene_type, source_image_url: crop.cropped_image_url,
        source_image_path: crop.cropped_image_path,
      });
      if (ins.error) throw ins.error;
      toast({ title: "Saved as camera source" });
      qc.invalidateQueries({ queryKey: ["analysis_sources", shopId] });
    } catch (err: any) {
      toast({ title: "Failed to save", description: err.message, variant: "destructive" });
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-background overflow-y-auto">
      <div className="sticky top-0 bg-card border-b border-border px-4 py-3 flex items-center justify-between z-10">
        <div className="flex items-center gap-2">
          <Camera className="w-5 h-5 text-primary" />
          <h2 className="font-black text-sm">Hik-Connect Screenshot Analysis</h2>
        </div>
        <button onClick={onClose} className="p-2 rounded-lg hover:bg-muted">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="max-w-5xl mx-auto p-4 space-y-6">
        {!uploadId && !busy && !pendingFile && (
          <div
            onClick={() => fileRef.current?.click()}
            className="border-2 border-dashed border-border rounded-2xl p-12 text-center cursor-pointer hover:border-primary hover:bg-primary/5 transition-colors"
          >
            <Upload className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm font-bold">Upload a Hik-Connect screenshot</p>
            <p className="text-xs text-muted-foreground mt-1">JPG or PNG · you'll confirm the grid before processing</p>
          </div>
        )}
        <input ref={fileRef} type="file" accept="image/png,image/jpeg" className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onPickFile(f);
            e.target.value = "";
          }} />

        {pendingFile && previewUrl && !busy && !uploadId && (
          <div className="space-y-4 bg-card border border-border rounded-2xl p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-primary" />
              <p className="text-sm font-bold">Confirm camera grid</p>
            </div>
            <p className="text-xs text-muted-foreground">
              Auto-detected <strong>{manualRows}×{manualCols}</strong>. Adjust if Hik-Connect shows a different layout, then process.
            </p>
            <img src={previewUrl} alt="preview" className="w-full max-h-72 object-contain rounded-lg border border-border bg-muted" />

            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="text-[10px] font-black uppercase text-muted-foreground">Rows</span>
                <select value={manualRows} onChange={(e) => setManualRows(parseInt(e.target.value))}
                  className="w-full h-9 px-2 rounded-lg border border-border bg-background text-sm">
                  {[1,2,3,4,5,6].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-[10px] font-black uppercase text-muted-foreground">Cols</span>
                <select value={manualCols} onChange={(e) => setManualCols(parseInt(e.target.value))}
                  className="w-full h-9 px-2 rounded-lg border border-border bg-background text-sm">
                  {[1,2,3,4,5,6].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-[10px] font-black uppercase text-muted-foreground">Crop top %</span>
                <input type="number" min={0} max={40} value={topCropPct}
                  onChange={(e) => setTopCropPct(Math.max(0, Math.min(40, parseInt(e.target.value) || 0)))}
                  className="w-full h-9 px-2 rounded-lg border border-border bg-background text-sm" />
              </label>
              <label className="space-y-1">
                <span className="text-[10px] font-black uppercase text-muted-foreground">Crop bottom %</span>
                <input type="number" min={0} max={40} value={bottomCropPct}
                  onChange={(e) => setBottomCropPct(Math.max(0, Math.min(40, parseInt(e.target.value) || 0)))}
                  className="w-full h-9 px-2 rounded-lg border border-border bg-background text-sm" />
              </label>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => {
                if (previewUrl) URL.revokeObjectURL(previewUrl);
                setPendingFile(null); setPreviewUrl(null);
              }}>Cancel</Button>
              <Button className="flex-1 gap-1.5" onClick={() => handleFile(pendingFile, manualRows, manualCols, topCropPct, bottomCropPct)}>
                <Upload className="w-4 h-4" /> Process {manualRows * manualCols} tiles
              </Button>
            </div>
          </div>
        )}

        {busy && (
          <div className="bg-card border border-border rounded-xl p-6 flex items-center gap-3">
            <Loader2 className="w-5 h-5 animate-spin text-primary" />
            <div>
              <p className="text-sm font-bold">{stage || "Processing..."}</p>
              <p className="text-xs text-muted-foreground">Please wait</p>
            </div>
          </div>
        )}

        {uploadId && upload?.status === "done" && crops.length === 0 && (
          <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-destructive shrink-0" />
            <div className="space-y-2">
              <p className="text-sm font-bold text-destructive">No camera tiles were detected</p>
              <p className="text-xs text-muted-foreground">
                The screenshot was uploaded but no crops were created. Try a different grid (rows × cols) or crop more UI from the top/bottom.
              </p>
              <Button size="sm" variant="outline" onClick={() => { setUploadId(null); }} className="gap-1.5">
                <RefreshCw className="w-3 h-3" /> Try again
              </Button>
            </div>
          </div>
        )}

        {uploadId && !busy && (upload?.status === "done" || crops.length > 0) && (
          <Button size="sm" variant="outline" onClick={() => { setUploadId(null); }} className="gap-1.5">
            <Upload className="w-3 h-3" /> Upload another screenshot
          </Button>
        )}

        {upload && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black uppercase text-muted-foreground">Original screenshot</h3>
              <span className="text-[10px] px-2 py-1 rounded bg-muted">
                {upload.detected_rows}×{upload.detected_cols} · {upload.status}
              </span>
            </div>
            <img src={upload.image_url} alt="screenshot" className="w-full rounded-xl border border-border" />
          </div>
        )}

        {crops.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-xs font-black uppercase text-muted-foreground">
              Detected cameras ({crops.length})
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {crops.map((c: any) => {
                const scene = c.scene_type as SceneType;
                const alreadySaved = sources.some((s: any) => s.crop_id === c.id);
                return (
                  <div key={c.id} className={`rounded-xl border-2 overflow-hidden bg-card ${
                    c.is_seating_candidate ? "border-green-500 shadow-md" : "border-border"
                  }`}>
                    <div className="relative">
                      <img src={c.cropped_image_url} alt={c.camera_name} className="w-full aspect-video object-cover" />
                      {c.is_seating_candidate && (
                        <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-green-500 text-white text-[10px] font-bold">
                          <Utensils className="w-3 h-3" /> Seating
                        </span>
                      )}
                    </div>
                    <div className="p-3 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold truncate">{c.camera_name}</p>
                        <span className={`text-[9px] px-1.5 py-0.5 rounded border ${sceneColors[scene]}`}>
                          {sceneLabels[scene]}
                        </span>
                      </div>
                      <Button
                        size="sm" variant={alreadySaved ? "secondary" : "default"}
                        disabled={alreadySaved}
                        onClick={() => useAsSource(c)}
                        className="w-full h-8 text-xs gap-1.5"
                      >
                        {alreadySaved ? (<><Check className="w-3 h-3" /> Saved</>) : "Use this image"}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {sources.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-xs font-black uppercase text-muted-foreground">
              Selected camera sources ({sources.length})
            </h3>
            <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
              {sources.map((s: any) => (
                <div key={s.id} className="rounded-lg border border-border overflow-hidden">
                  <img src={s.source_image_url} alt={s.camera_name} className="w-full aspect-video object-cover" />
                  <p className="text-[10px] font-bold p-1.5 truncate">{s.camera_name}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HikConnectScreenshotAnalyzer;