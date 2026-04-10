import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RefreshCw, Loader2, Eye } from "lucide-react";

interface Props {
  shopId: string;
}

interface DetectedPoint {
  cx: number;
  cy: number;
  confidence: number;
  bbox: { x: number; y: number; w: number; h: number };
}

interface SeatResult {
  seat_id: string;
  detected: boolean;
  confidence: number;
}

interface SeatInfo {
  id: string;
  seat_name: string;
  current_status: string;
  status_source: string;
  ai_suggested_status: string;
  last_ai_update_at: string | null;
  last_manual_update_at: string | null;
  manual_lock_until: string | null;
}

interface Mapping {
  seat_id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  seat_name?: string;
}

const OccupancyDebugView = ({ shopId }: Props) => {
  const [cameras, setCameras] = useState<Array<{ id: string; device_name: string }>>([]);
  const [selectedCameraId, setSelectedCameraId] = useState("");
  const [latestCapture, setLatestCapture] = useState<any>(null);
  const [detectedPoints, setDetectedPoints] = useState<DetectedPoint[]>([]);
  const [seatResults, setSeatResults] = useState<SeatResult[]>([]);
  const [mappings, setMappings] = useState<Mapping[]>([]);
  const [seats, setSeats] = useState<SeatInfo[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!shopId) return;
    supabase.from("camera_devices_v2").select("id, device_name").eq("shop_id", shopId)
      .then(({ data }) => {
        if (data) {
          setCameras(data);
          if (data.length > 0) setSelectedCameraId(data[0].id);
        }
      });
  }, [shopId]);

  const refresh = async () => {
    if (!selectedCameraId || !shopId) return;
    setLoading(true);

    const [captureRes, mappingRes, seatRes] = await Promise.all([
      supabase.from("camera_captures").select("*").eq("device_id", selectedCameraId)
        .order("captured_at", { ascending: false }).limit(1),
      supabase.from("camera_seat_mappings").select("seat_id, x, y, width, height")
        .eq("camera_id", selectedCameraId).eq("shop_id", shopId),
      supabase.from("seats").select("id, seat_name, current_status, status_source, ai_suggested_status, last_ai_update_at, last_manual_update_at, manual_lock_until")
        .eq("shop_id", shopId).eq("is_active", true),
    ]);

    if (captureRes.data?.[0]) {
      const cap = captureRes.data[0];
      setLatestCapture(cap);
      const json = cap.vision_result_json as any;
      setDetectedPoints(json?.detected_points || []);
      setSeatResults(json?.seat_results || []);
    }

    if (mappingRes.data) {
      const seatNames = Object.fromEntries((seatRes.data || []).map((s: any) => [s.id, s.seat_name]));
      setMappings(mappingRes.data.map((m: any) => ({ ...m, seat_name: seatNames[m.seat_id] || "?" })));
    }

    if (seatRes.data) setSeats(seatRes.data as SeatInfo[]);
    setLoading(false);
  };

  useEffect(() => { if (selectedCameraId) refresh(); }, [selectedCameraId]);

  const runAnalysis = async () => {
    if (!latestCapture || !selectedCameraId) return;
    setAnalyzing(true);
    try {
      const { data, error } = await supabase.functions.invoke("detect-occupancy", {
        body: {
          captureId: latestCapture.id,
          imageUrl: latestCapture.image_url,
          shopId,
          cameraId: selectedCameraId,
        },
      });
      if (error) throw error;
      setDetectedPoints(data.detectedPoints || []);
      setSeatResults(data.seatResults || []);
      await refresh();
    } catch (err: any) {
      console.error("Analysis error:", err);
    } finally {
      setAnalyzing(false);
    }
  };

  const statusColor = (status: string) => {
    if (status === "occupied") return "bg-red-500";
    if (status === "vacant") return "bg-green-500";
    return "bg-yellow-500";
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <Select value={selectedCameraId} onValueChange={setSelectedCameraId}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="カメラを選択" />
          </SelectTrigger>
          <SelectContent>
            {cameras.map(c => (
              <SelectItem key={c.id} value={c.id}>{c.device_name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button size="sm" variant="outline" onClick={refresh} disabled={loading}>
          <RefreshCw className={`w-4 h-4 mr-1 ${loading ? "animate-spin" : ""}`} />更新
        </Button>
        <Button size="sm" onClick={runAnalysis} disabled={analyzing || !latestCapture}>
          {analyzing ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Eye className="w-4 h-4 mr-1" />}
          {analyzing ? "解析中..." : "解析実行"}
        </Button>
      </div>

      {/* Image with overlays */}
      <div className="relative w-full aspect-video bg-black rounded-lg overflow-hidden">
        {latestCapture?.image_url ? (
          <img src={latestCapture.image_url} alt="Latest capture" className="w-full h-full object-contain" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">画像なし</div>
        )}

        {/* Seat mapping rectangles */}
        {mappings.map((m, i) => {
          const result = seatResults.find(r => r.seat_id === m.seat_id);
          const isDetected = result?.detected;
          return (
            <div
              key={i}
              className={`absolute border-2 rounded ${isDetected ? "border-red-500 bg-red-500/20" : "border-green-500 bg-green-500/20"}`}
              style={{ left: `${m.x}%`, top: `${m.y}%`, width: `${m.width}%`, height: `${m.height}%` }}
            >
              <span className={`absolute top-0 left-0 text-[8px] px-1 rounded-br font-bold text-white ${isDetected ? "bg-red-600" : "bg-green-600"}`}>
                {m.seat_name}
              </span>
            </div>
          );
        })}

        {/* Detected person points */}
        {detectedPoints.map((p, i) => (
          <div
            key={`p${i}`}
            className="absolute w-3 h-3 rounded-full bg-yellow-400 border-2 border-yellow-600 -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${p.cx * 100}%`, top: `${p.cy * 100}%` }}
            title={`Person ${i + 1} (${(p.confidence * 100).toFixed(0)}%)`}
          />
        ))}
      </div>

      {/* Capture info */}
      {latestCapture && (
        <div className="text-xs text-muted-foreground space-y-1">
          <p>撮影: {new Date(latestCapture.captured_at).toLocaleString("ja-JP")}</p>
          <p>検出人数: {detectedPoints.length}人 | Vision: {latestCapture.vision_status || "pending"}</p>
        </div>
      )}

      {/* Seat status table */}
      <div className="space-y-2">
        <p className="text-xs font-bold text-foreground">座席ステータス</p>
        <div className="grid gap-1.5">
          {seats.map(seat => {
            const result = seatResults.find(r => r.seat_id === seat.id);
            const isLocked = seat.manual_lock_until && new Date(seat.manual_lock_until) > new Date();
            return (
              <div key={seat.id} className="flex items-center gap-2 p-2 rounded-lg bg-muted/50 text-xs">
                <div className={`w-2.5 h-2.5 rounded-full ${statusColor(seat.current_status)}`} />
                <span className="font-bold w-20 truncate">{seat.seat_name}</span>
                <span className="text-muted-foreground">
                  {seat.current_status} ({seat.status_source})
                </span>
                {seat.ai_suggested_status !== seat.current_status && (
                  <span className="text-primary text-[10px]">AI: {seat.ai_suggested_status}</span>
                )}
                {isLocked && <span className="text-yellow-600 text-[10px] font-bold">🔒 ロック中</span>}
                {seat.last_ai_update_at && (
                  <span className="text-muted-foreground text-[10px] ml-auto">
                    {new Date(seat.last_ai_update_at).toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" })}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default OccupancyDebugView;
