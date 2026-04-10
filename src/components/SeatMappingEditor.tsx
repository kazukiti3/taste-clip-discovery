import { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trash2, Save, Plus, Grid3X3, ZoomIn, ZoomOut, RotateCcw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { usePinchZoom } from "@/hooks/usePinchZoom";
import { Switch } from "@/components/ui/switch";

interface SeatMapping {
  id?: string;
  camera_id: string;
  seat_id: string;
  shop_id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Seat {
  id: string;
  seat_name: string;
  seat_type: string;
  capacity: number;
}

interface CameraDevice {
  id: string;
  device_name: string;
}

interface Props {
  shopId: string;
}

const SeatMappingEditor = ({ shopId }: Props) => {
  const { toast } = useToast();
  const canvasRef = useRef<HTMLDivElement>(null);
  const zoomContainerRef = useRef<HTMLDivElement>(null);
  const [cameras, setCameras] = useState<CameraDevice[]>([]);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState("");
  const [mappings, setMappings] = useState<SeatMapping[]>([]);
  const [latestImage, setLatestImage] = useState("");
  const [selectedMapping, setSelectedMapping] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [saving, setSaving] = useState(false);
  const [continuousDraw, setContinuousDraw] = useState(false);
  const [drawStart, setDrawStart] = useState<{ x: number; y: number } | null>(null);
  const [drawCurrent, setDrawCurrent] = useState<{ x: number; y: number } | null>(null);
  const [showGrid, setShowGrid] = useState(false);
  const [dimOverlay, setDimOverlay] = useState(false);

  const zoom = usePinchZoom({ minScale: 1, maxScale: 5, containerRef: zoomContainerRef });

  // Load cameras and seats
  useEffect(() => {
    if (!shopId) return;
    const load = async () => {
      const [camRes, seatRes] = await Promise.all([
        supabase.from("camera_devices_v2").select("id, device_name").eq("shop_id", shopId),
        supabase.from("seats").select("id, seat_name, seat_type, capacity").eq("shop_id", shopId).eq("is_active", true).order("display_order"),
      ]);
      if (camRes.data) setCameras(camRes.data);
      if (seatRes.data) setSeats(seatRes.data);
      if (camRes.data && camRes.data.length > 0) setSelectedCameraId(camRes.data[0].id);
    };
    load();
  }, [shopId]);

  // Load mappings and latest image when camera changes
  useEffect(() => {
    if (!selectedCameraId || !shopId) return;
    const load = async () => {
      const [mapRes, captureRes] = await Promise.all([
        supabase.from("camera_seat_mappings").select("*").eq("camera_id", selectedCameraId).eq("shop_id", shopId),
        supabase.from("camera_captures").select("image_url").eq("device_id", selectedCameraId).order("captured_at", { ascending: false }).limit(1),
      ]);
      if (mapRes.data) setMappings(mapRes.data as SeatMapping[]);
      if (captureRes.data && captureRes.data.length > 0) setLatestImage(captureRes.data[0].image_url);
    };
    load();
  }, [selectedCameraId, shopId]);

  const assignedSeatIds = new Set(mappings.map(m => m.seat_id));
  const availableSeats = seats.filter(s => !assignedSeatIds.has(s.id));
  const nextAvailableSeat = availableSeats.length > 0 ? availableSeats[0] : null;

  const getRelativePos = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!canvasRef.current) return { x: 0, y: 0 };
    const rect = canvasRef.current.getBoundingClientRect();
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * 100,
      y: ((clientY - rect.top) / rect.height) * 100,
    };
  }, []);

  const handlePointerDown = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    // If zoomed, let zoom handle panning
    if (zoom.isZoomed) return;
    // If pinching, skip
    if ("touches" in e && e.touches.length >= 2) return;

    const pos = getRelativePos(e);

    // Continuous draw mode: auto-assign next available seat
    if (continuousDraw && nextAvailableSeat) {
      setDrawStart(pos);
      setDrawCurrent(pos);
      setDimOverlay(true);
      return;
    }

    // Check if clicking on a mapping
    for (let i = mappings.length - 1; i >= 0; i--) {
      const m = mappings[i];
      if (pos.x >= m.x && pos.x <= m.x + m.width && pos.y >= m.y && pos.y <= m.y + m.height) {
        setSelectedMapping(i);
        const cornerX = m.x + m.width;
        const cornerY = m.y + m.height;
        if (Math.abs(pos.x - cornerX) < 5 && Math.abs(pos.y - cornerY) < 5) {
          setIsResizing(true);
        } else {
          setIsDragging(true);
        }
        setDragStart(pos);
        return;
      }
    }
    setSelectedMapping(null);
  }, [mappings, getRelativePos, continuousDraw, nextAvailableSeat, zoom.isZoomed]);

  const handlePointerMove = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (zoom.isZoomed) return;
    if ("touches" in e && e.touches.length >= 2) return;

    const pos = getRelativePos(e);

    if (drawStart && continuousDraw) {
      setDrawCurrent(pos);
      return;
    }

    if (selectedMapping === null) return;
    const dx = pos.x - dragStart.x;
    const dy = pos.y - dragStart.y;

    setMappings(prev => {
      const updated = [...prev];
      const m = { ...updated[selectedMapping] };
      if (isResizing) {
        m.width = Math.max(3, m.width + dx);
        m.height = Math.max(3, m.height + dy);
      } else if (isDragging) {
        m.x = Math.max(0, Math.min(100 - m.width, m.x + dx));
        m.y = Math.max(0, Math.min(100 - m.height, m.y + dy));
      }
      updated[selectedMapping] = m;
      return updated;
    });
    setDragStart(pos);
  }, [selectedMapping, isDragging, isResizing, dragStart, getRelativePos, drawStart, continuousDraw, zoom.isZoomed]);

  const handlePointerUp = useCallback(() => {
    if (drawStart && drawCurrent && continuousDraw && nextAvailableSeat) {
      const x = Math.min(drawStart.x, drawCurrent.x);
      const y = Math.min(drawStart.y, drawCurrent.y);
      const w = Math.abs(drawCurrent.x - drawStart.x);
      const h = Math.abs(drawCurrent.y - drawStart.y);
      if (w > 2 && h > 2) {
        setMappings(prev => [...prev, {
          camera_id: selectedCameraId,
          seat_id: nextAvailableSeat.id,
          shop_id: shopId,
          x, y, width: w, height: h,
        }]);
      }
      setDrawStart(null);
      setDrawCurrent(null);
      setDimOverlay(false);
      // Stay in continuous draw mode - don't reset
      return;
    }
    setIsDragging(false);
    setIsResizing(false);
  }, [drawStart, drawCurrent, continuousDraw, nextAvailableSeat, selectedCameraId, shopId]);

  const deleteMapping = (index: number) => {
    setMappings(prev => prev.filter((_, i) => i !== index));
    setSelectedMapping(null);
  };

  const saveMappings = async () => {
    setSaving(true);
    try {
      await supabase.from("camera_seat_mappings").delete().eq("camera_id", selectedCameraId).eq("shop_id", shopId);
      if (mappings.length > 0) {
        const { error } = await supabase.from("camera_seat_mappings").insert(
          mappings.map(m => ({
            camera_id: m.camera_id, seat_id: m.seat_id,
            shop_id: m.shop_id, x: m.x, y: m.y, width: m.width, height: m.height,
          }))
        );
        if (error) throw error;
      }
      toast({ title: "保存しました", description: `${mappings.length}件のマッピングを保存` });
    } catch (err: any) {
      toast({ title: "エラー", description: err.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const getSeatName = (seatId: string) => seats.find(s => s.id === seatId)?.seat_name || "?";
  const getMappingIndex = (seatId: string) => {
    const idx = mappings.findIndex(m => m.seat_id === seatId);
    return idx >= 0 ? idx + 1 : 0;
  };

  // Color palette for seat boxes
  const COLORS = [
    { border: "#facc15", bg: "rgba(250,204,21,0.2)" },
    { border: "#22d3ee", bg: "rgba(34,211,238,0.2)" },
    { border: "#a78bfa", bg: "rgba(167,139,250,0.2)" },
    { border: "#fb923c", bg: "rgba(251,146,60,0.2)" },
    { border: "#34d399", bg: "rgba(52,211,153,0.2)" },
    { border: "#f472b6", bg: "rgba(244,114,182,0.2)" },
    { border: "#60a5fa", bg: "rgba(96,165,250,0.2)" },
    { border: "#e879f9", bg: "rgba(232,121,249,0.2)" },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Top controls - minimal */}
      <div className="flex items-center gap-2 px-2 py-2 flex-wrap">
        <Select value={selectedCameraId} onValueChange={setSelectedCameraId}>
          <SelectTrigger className="w-36 h-8 text-xs">
            <SelectValue placeholder="カメラ" />
          </SelectTrigger>
          <SelectContent>
            {cameras.map(c => (
              <SelectItem key={c.id} value={c.id}>{c.device_name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Zoom controls */}
        <div className="flex items-center gap-1 ml-auto">
          <span className="text-[10px] text-muted-foreground">{Math.round(zoom.scale * 100)}%</span>
          {zoom.isZoomed && (
            <Button size="icon" variant="ghost" className="h-7 w-7" onClick={zoom.resetZoom}>
              <RotateCcw className="w-3.5 h-3.5" />
            </Button>
          )}
        </div>
      </div>

      {/* Image canvas - takes most of the screen */}
      <div
        ref={zoomContainerRef}
        className="flex-1 overflow-hidden relative touch-none"
        onTouchStart={zoom.isZoomed ? zoom.onTouchStart : undefined}
        onTouchMove={zoom.isZoomed ? zoom.onTouchMove : undefined}
        onTouchEnd={zoom.isZoomed ? zoom.onTouchEnd : undefined}
        onWheel={zoom.onWheel}
      >
        <div style={zoom.transformStyle} className="w-full h-full">
          <div
            ref={canvasRef}
            className="relative w-full aspect-video bg-black select-none"
            style={{ cursor: continuousDraw ? "crosshair" : "default" }}
            onMouseDown={handlePointerDown}
            onMouseMove={handlePointerMove}
            onMouseUp={handlePointerUp}
            onMouseLeave={handlePointerUp}
            onTouchStart={(e) => {
              if (!zoom.isZoomed && e.touches.length === 1) {
                handlePointerDown(e);
              } else {
                zoom.onTouchStart(e);
              }
            }}
            onTouchMove={(e) => {
              if (!zoom.isZoomed && e.touches.length === 1 && (drawStart || isDragging || isResizing)) {
                handlePointerMove(e);
              } else {
                zoom.onTouchMove(e);
              }
            }}
            onTouchEnd={(e) => {
              handlePointerUp();
              zoom.onTouchEnd();
            }}
          >
            {latestImage ? (
              <img src={latestImage} alt="Camera view" className="w-full h-full object-contain" draggable={false} />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">
                カメラ画像がありません
              </div>
            )}

            {/* Dim overlay when drawing */}
            {dimOverlay && (
              <div className="absolute inset-0 bg-black/30 pointer-events-none" />
            )}

            {/* Grid overlay */}
            {showGrid && (
              <div className="absolute inset-0 pointer-events-none">
                {[...Array(5)].map((_, i) => (
                  <div key={`v${i}`} className="absolute top-0 bottom-0 border-l border-white/20"
                    style={{ left: `${(i + 1) * (100 / 6)}%` }} />
                ))}
                {[...Array(3)].map((_, i) => (
                  <div key={`h${i}`} className="absolute left-0 right-0 border-t border-white/20"
                    style={{ top: `${(i + 1) * 25}%` }} />
                ))}
              </div>
            )}

            {/* Existing mappings */}
            {mappings.map((m, i) => {
              const color = COLORS[i % COLORS.length];
              const isSelected = selectedMapping === i;
              return (
                <div
                  key={i}
                  className="absolute rounded-sm transition-shadow"
                  style={{
                    left: `${m.x}%`, top: `${m.y}%`,
                    width: `${m.width}%`, height: `${m.height}%`,
                    border: `${isSelected ? 4 : 3}px solid ${color.border}`,
                    background: color.bg,
                    boxShadow: isSelected ? `0 0 12px ${color.border}` : "none",
                  }}
                >
                  {/* Label */}
                  <span
                    className="absolute -top-5 left-0 text-[10px] font-bold px-1 rounded whitespace-nowrap"
                    style={{ background: color.border, color: "#000" }}
                  >
                    {i + 1}. {getSeatName(m.seat_id)}
                  </span>
                  {/* Resize handle - bottom-right */}
                  <div
                    className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full cursor-se-resize"
                    style={{ background: color.border }}
                  />
                  {/* Resize handle - top-left for better control */}
                  <div
                    className="absolute -top-1 -left-1 w-3 h-3 rounded-full opacity-60"
                    style={{ background: color.border }}
                  />
                </div>
              );
            })}

            {/* Drawing preview */}
            {drawStart && drawCurrent && (
              <div
                className="absolute border-[3px] border-dashed rounded-sm"
                style={{
                  left: `${Math.min(drawStart.x, drawCurrent.x)}%`,
                  top: `${Math.min(drawStart.y, drawCurrent.y)}%`,
                  width: `${Math.abs(drawCurrent.x - drawStart.x)}%`,
                  height: `${Math.abs(drawCurrent.y - drawStart.y)}%`,
                  borderColor: COLORS[mappings.length % COLORS.length].border,
                  background: COLORS[mappings.length % COLORS.length].bg,
                }}
              />
            )}
          </div>
        </div>
      </div>

      {/* Mapping list - compact scrollable */}
      {mappings.length > 0 && (
        <div className="px-2 py-1 max-h-24 overflow-y-auto border-t border-border">
          <div className="flex flex-wrap gap-1">
            {mappings.map((m, i) => {
              const color = COLORS[i % COLORS.length];
              return (
                <div
                  key={i}
                  className={`flex items-center gap-1 px-2 py-1 rounded text-[10px] cursor-pointer transition-all ${
                    selectedMapping === i ? "ring-2 ring-offset-1" : ""
                  }`}
                  style={{
                    background: color.bg,
                    borderLeft: `3px solid ${color.border}`,
                    ...(selectedMapping === i ? { boxShadow: `0 0 0 2px ${color.border}` } : {}),
                  }}
                  onClick={() => setSelectedMapping(selectedMapping === i ? null : i)}
                >
                  <span className="font-bold">{i + 1}. {getSeatName(m.seat_id)}</span>
                  <button
                    onClick={(e) => { e.stopPropagation(); deleteMapping(i); }}
                    className="ml-1 text-destructive hover:text-destructive/80"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Floating bottom toolbar */}
      <div className="sticky bottom-0 left-0 right-0 bg-background/95 backdrop-blur border-t border-border px-3 py-2 flex items-center gap-2 z-10">
        {/* Grid toggle */}
        <button
          onClick={() => setShowGrid(!showGrid)}
          className={`p-2 rounded-lg transition-colors ${showGrid ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
        >
          <Grid3X3 className="w-4 h-4" />
        </button>

        {/* Continuous draw toggle */}
        <button
          onClick={() => {
            setContinuousDraw(!continuousDraw);
            setSelectedMapping(null);
          }}
          disabled={availableSeats.length === 0}
          className={`flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
            continuousDraw
              ? "bg-yellow-500 text-black"
              : "bg-muted text-muted-foreground"
          } ${availableSeats.length === 0 ? "opacity-40" : ""}`}
        >
          <Plus className="w-3.5 h-3.5" />
          {continuousDraw
            ? `描画中: ${nextAvailableSeat?.seat_name || "完了"}`
            : `追加 (残${availableSeats.length})`
          }
        </button>

        {continuousDraw && (
          <button
            onClick={() => { setContinuousDraw(false); }}
            className="text-xs text-muted-foreground underline"
          >
            完了
          </button>
        )}

        {/* Zoom info */}
        <div className="flex items-center gap-1 ml-auto">
          {zoom.isZoomed && (
            <button onClick={zoom.resetZoom} className="text-[10px] text-muted-foreground px-2 py-1 bg-muted rounded">
              リセット
            </button>
          )}
        </div>

        {/* Save button */}
        <Button size="sm" onClick={saveMappings} disabled={saving} className="h-8">
          <Save className="w-3.5 h-3.5 mr-1" />
          {saving ? "..." : "保存"}
        </Button>
      </div>
    </div>
  );
};

export default SeatMappingEditor;
