import { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Trash2, Save, Grid3X3, Maximize, Minimize, Undo2, RotateCcw, GripVertical } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { usePinchZoom } from "@/hooks/usePinchZoom";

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

const MAX_SEATS = 20;
const PIN_SIZE = 40; // px
const DEFAULT_RECT_SIZE = 8; // % - used for the underlying mapping rect

const PIN_COLORS = [
  "#facc15", "#22d3ee", "#a78bfa", "#fb923c", "#34d399",
  "#f472b6", "#60a5fa", "#e879f9", "#fbbf24", "#2dd4bf",
  "#c084fc", "#f87171", "#4ade80", "#38bdf8", "#fb7185",
  "#a3e635", "#818cf8", "#fdba74", "#86efac", "#7dd3fc",
];

const SeatMappingEditor = ({ shopId }: Props) => {
  const { toast } = useToast();
  const canvasRef = useRef<HTMLDivElement>(null);
  const zoomContainerRef = useRef<HTMLDivElement>(null);

  const [cameras, setCameras] = useState<CameraDevice[]>([]);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState("");
  const [mappings, setMappings] = useState<SeatMapping[]>([]);
  const [latestImage, setLatestImage] = useState("");
  const [saving, setSaving] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLandscape, setIsLandscape] = useState(false);
  const [undoStack, setUndoStack] = useState<SeatMapping[][]>([]);

  // Bottom sheet state
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetSeatIndex, setSheetSeatIndex] = useState<number | null>(null);

  // Long-press drag state
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressTriggered = useRef(false);
  const tapPrevented = useRef(false);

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

  // Load mappings and latest image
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

  // Detect landscape
  useEffect(() => {
    if (!latestImage) return;
    const img = new Image();
    img.onload = () => setIsLandscape(img.naturalWidth > img.naturalHeight);
    img.src = latestImage;
  }, [latestImage]);

  const assignedSeatIds = new Set(mappings.map(m => m.seat_id));
  const availableSeats = seats.filter(s => !assignedSeatIds.has(s.id));
  const nextAvailableSeat = availableSeats.length > 0 ? availableSeats[0] : null;
  const canAddMore = mappings.length < MAX_SEATS && availableSeats.length > 0;

  const pushUndo = useCallback(() => {
    setUndoStack(prev => [...prev.slice(-19), mappings.map(m => ({ ...m }))]);
  }, [mappings]);

  const handleUndo = useCallback(() => {
    setUndoStack(prev => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setMappings(last);
      return prev.slice(0, -1);
    });
  }, []);

  const getRelativePos = useCallback((clientX: number, clientY: number) => {
    if (!canvasRef.current) return { x: 0, y: 0 };
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * 100,
      y: ((clientY - rect.top) / rect.height) * 100,
    };
  }, []);

  // Find if a pin is at position (within tap radius)
  const findPinAtPos = useCallback((px: number, py: number): number | null => {
    if (!canvasRef.current) return null;
    const rect = canvasRef.current.getBoundingClientRect();
    const tapRadiusPct = (PIN_SIZE / 2 / rect.width) * 100;
    const tapRadiusPctY = (PIN_SIZE / 2 / rect.height) * 100;

    for (let i = mappings.length - 1; i >= 0; i--) {
      const m = mappings[i];
      const cx = m.x + m.width / 2;
      const cy = m.y + m.height / 2;
      if (Math.abs(px - cx) < tapRadiusPct && Math.abs(py - cy) < tapRadiusPctY) {
        return i;
      }
    }
    return null;
  }, [mappings]);

  // Tap on image → create new pin or open sheet for existing pin
  const handleCanvasTap = useCallback((clientX: number, clientY: number) => {
    if (zoom.isZoomed || tapPrevented.current) {
      tapPrevented.current = false;
      return;
    }

    const pos = getRelativePos(clientX, clientY);
    const existingIdx = findPinAtPos(pos.x, pos.y);

    if (existingIdx !== null) {
      // Tap on existing pin → open bottom sheet
      setSheetSeatIndex(existingIdx);
      setSheetOpen(true);
      return;
    }

    // Tap on empty area → create new pin
    if (!canAddMore || !nextAvailableSeat) {
      if (!canAddMore) {
        toast({ title: "上限に達しました", description: `最大${MAX_SEATS}席まで`, variant: "destructive" });
      }
      return;
    }

    pushUndo();
    const halfW = DEFAULT_RECT_SIZE / 2;
    const halfH = DEFAULT_RECT_SIZE / 2;
    setMappings(prev => [...prev, {
      camera_id: selectedCameraId,
      seat_id: nextAvailableSeat.id,
      shop_id: shopId,
      x: Math.max(0, Math.min(100 - DEFAULT_RECT_SIZE, pos.x - halfW)),
      y: Math.max(0, Math.min(100 - DEFAULT_RECT_SIZE, pos.y - halfH)),
      width: DEFAULT_RECT_SIZE,
      height: DEFAULT_RECT_SIZE,
    }]);
  }, [zoom.isZoomed, getRelativePos, findPinAtPos, canAddMore, nextAvailableSeat, pushUndo, selectedCameraId, shopId, toast]);

  // Long press handlers for dragging pins
  const startLongPress = useCallback((index: number) => {
    longPressTriggered.current = false;
    longPressTimer.current = setTimeout(() => {
      longPressTriggered.current = true;
      tapPrevented.current = true;
      pushUndo();
      setDraggingIndex(index);
      // Haptic feedback if available
      if (navigator.vibrate) navigator.vibrate(30);
    }, 400);
  }, [pushUndo]);

  const cancelLongPress = useCallback(() => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  }, []);

  // Handle drag move
  const handleDragMove = useCallback((clientX: number, clientY: number) => {
    if (draggingIndex === null) return;
    const pos = getRelativePos(clientX, clientY);
    setMappings(prev => {
      const updated = [...prev];
      const m = { ...updated[draggingIndex] };
      m.x = Math.max(0, Math.min(100 - m.width, pos.x - m.width / 2));
      m.y = Math.max(0, Math.min(100 - m.height, pos.y - m.height / 2));
      updated[draggingIndex] = m;
      return updated;
    });
  }, [draggingIndex, getRelativePos]);

  const handleDragEnd = useCallback(() => {
    setDraggingIndex(null);
    cancelLongPress();
  }, [cancelLongPress]);

  const deleteMapping = (index: number) => {
    pushUndo();
    setMappings(prev => prev.filter((_, i) => i !== index));
    setSheetOpen(false);
    setSheetSeatIndex(null);
  };

  const resizeMapping = (index: number, delta: number) => {
    pushUndo();
    setMappings(prev => {
      const updated = [...prev];
      const m = { ...updated[index] };
      m.width = Math.max(3, Math.min(30, m.width + delta));
      m.height = Math.max(3, Math.min(30, m.height + delta));
      updated[index] = m;
      return updated;
    });
  };

  const changeSeatType = (index: number, newSeatId: string) => {
    pushUndo();
    setMappings(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], seat_id: newSeatId };
      return updated;
    });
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
  const getSeatType = (seatId: string) => seats.find(s => s.id === seatId)?.seat_type || "table";

  const toggleFullscreen = () => {
    setIsFullscreen(f => !f);
    zoom.resetZoom();
  };

  const sheetSeat = sheetSeatIndex !== null ? mappings[sheetSeatIndex] : null;

  // Available seats for swapping (current seat + unassigned)
  const swapOptions = sheetSeat
    ? seats.filter(s => s.id === sheetSeat.seat_id || !assignedSeatIds.has(s.id))
    : [];

  const wrapperClass = isFullscreen
    ? "fixed inset-0 z-[100] bg-black flex flex-col"
    : "flex flex-col h-full";

  return (
    <div className={wrapperClass}>
      {/* Top bar */}
      <div className={`flex items-center gap-2 px-2 py-1.5 shrink-0 ${isFullscreen ? "bg-black/80" : ""}`}>
        {!isFullscreen && (
          <Select value={selectedCameraId} onValueChange={setSelectedCameraId}>
            <SelectTrigger className="w-32 h-7 text-xs">
              <SelectValue placeholder="カメラ" />
            </SelectTrigger>
            <SelectContent>
              {cameras.map(c => (
                <SelectItem key={c.id} value={c.id}>{c.device_name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
          mappings.length >= MAX_SEATS
            ? "bg-destructive/20 text-destructive"
            : "bg-muted text-muted-foreground"
        }`}>
          {mappings.length} / {MAX_SEATS}
        </span>

        <span className="text-[10px] text-muted-foreground ml-auto">
          {Math.round(zoom.scale * 100)}%
        </span>

        {zoom.isZoomed && (
          <button onClick={zoom.resetZoom} className="p-1 rounded bg-muted">
            <RotateCcw className="w-3.5 h-3.5 text-muted-foreground" />
          </button>
        )}

        <button onClick={toggleFullscreen} className="p-1.5 rounded bg-muted">
          {isFullscreen
            ? <Minimize className="w-4 h-4 text-muted-foreground" />
            : <Maximize className="w-4 h-4 text-muted-foreground" />
          }
        </button>
      </div>

      {/* Tap hint */}
      {mappings.length === 0 && canAddMore && (
        <div className="text-center text-xs text-muted-foreground py-1 bg-muted/30">
          画像をタップして席を配置 📍
        </div>
      )}

      {/* Main image area */}
      <div
        ref={zoomContainerRef}
        className="flex-1 overflow-auto relative touch-none"
        onTouchStart={zoom.isZoomed && draggingIndex === null ? zoom.onTouchStart : undefined}
        onTouchMove={zoom.isZoomed && draggingIndex === null ? zoom.onTouchMove : undefined}
        onTouchEnd={zoom.isZoomed && draggingIndex === null ? zoom.onTouchEnd : undefined}
        onWheel={zoom.onWheel}
      >
        <div style={zoom.transformStyle} className={isLandscape ? "min-w-full" : "w-full h-full"}>
          <div
            ref={canvasRef}
            className="relative select-none bg-black w-full"
            style={isLandscape ? {} : { aspectRatio: "9/16" }}
            onClick={(e) => {
              if (draggingIndex !== null) return;
              handleCanvasTap(e.clientX, e.clientY);
            }}
            onTouchStart={(e) => {
              if (e.touches.length === 2) {
                zoom.onTouchStart(e);
                cancelLongPress();
                return;
              }
              if (e.touches.length === 1) {
                if (zoom.checkDoubleTap(e)) {
                  e.preventDefault();
                  cancelLongPress();
                  return;
                }
                // Check if touching a pin for long-press
                const pos = getRelativePos(e.touches[0].clientX, e.touches[0].clientY);
                const pinIdx = findPinAtPos(pos.x, pos.y);
                if (pinIdx !== null) {
                  startLongPress(pinIdx);
                }
                if (zoom.isZoomed && draggingIndex === null) {
                  zoom.onTouchStart(e);
                }
              }
            }}
            onTouchMove={(e) => {
              if (e.touches.length >= 2) {
                zoom.onTouchMove(e);
                cancelLongPress();
                return;
              }
              if (draggingIndex !== null && e.touches.length === 1) {
                e.preventDefault();
                cancelLongPress();
                handleDragMove(e.touches[0].clientX, e.touches[0].clientY);
                return;
              }
              // Cancel long press on any significant movement
              cancelLongPress();
              if (zoom.isZoomed) {
                zoom.onTouchMove(e);
              }
            }}
            onTouchEnd={(e) => {
              cancelLongPress();
              if (draggingIndex !== null) {
                handleDragEnd();
                tapPrevented.current = true;
                return;
              }
              if (!longPressTriggered.current && e.changedTouches.length === 1) {
                // It was a simple tap
                handleCanvasTap(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
              }
              zoom.onTouchEnd();
              longPressTriggered.current = false;
            }}
          >
            {latestImage ? (
              <img
                src={latestImage}
                alt="Camera view"
                className="w-full h-full object-contain pointer-events-none"
                draggable={false}
                style={isLandscape ? { width: "100%", height: "auto" } : undefined}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm min-h-[200px]">
                カメラ画像がありません
              </div>
            )}

            {/* Grid overlay */}
            {showGrid && (
              <div className="absolute inset-0 pointer-events-none">
                {[...Array(9)].map((_, i) => (
                  <div key={`v${i}`} className="absolute top-0 bottom-0 border-l border-white/15"
                    style={{ left: `${(i + 1) * 10}%` }} />
                ))}
                {[...Array(9)].map((_, i) => (
                  <div key={`h${i}`} className="absolute left-0 right-0 border-t border-white/15"
                    style={{ top: `${(i + 1) * 10}%` }} />
                ))}
              </div>
            )}

            {/* Pin markers */}
            {mappings.map((m, i) => {
              const color = PIN_COLORS[i % PIN_COLORS.length];
              const cx = m.x + m.width / 2;
              const cy = m.y + m.height / 2;
              const isDragTarget = draggingIndex === i;

              return (
                <div
                  key={i}
                  className="absolute pointer-events-none"
                  style={{
                    left: `${cx}%`,
                    top: `${cy}%`,
                    transform: "translate(-50%, -50%)",
                    zIndex: isDragTarget ? 50 : 10,
                  }}
                >
                  {/* Circle pin */}
                  <div
                    className={`flex items-center justify-center rounded-full border-[3px] shadow-lg transition-transform ${
                      isDragTarget ? "scale-125" : ""
                    }`}
                    style={{
                      width: PIN_SIZE,
                      height: PIN_SIZE,
                      borderColor: color,
                      background: `${color}33`,
                      backdropFilter: "blur(2px)",
                      boxShadow: isDragTarget
                        ? `0 0 20px ${color}, 0 4px 12px rgba(0,0,0,0.4)`
                        : `0 2px 8px rgba(0,0,0,0.3)`,
                    }}
                  >
                    <span className="text-white text-xs font-bold drop-shadow-md" style={{ textShadow: "0 1px 3px rgba(0,0,0,0.8)" }}>
                      {i + 1}
                    </span>
                  </div>
                  {/* Drag indicator pulse */}
                  {isDragTarget && (
                    <div
                      className="absolute inset-0 rounded-full animate-ping opacity-30"
                      style={{ border: `2px solid ${color}` }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Floating bottom toolbar */}
      <div className={`shrink-0 ${isFullscreen ? "absolute bottom-0 left-0 right-0" : "sticky bottom-0 left-0 right-0"} bg-background/90 backdrop-blur-md border-t border-border px-3 py-2 flex items-center gap-2 z-10`}>
        <button
          onClick={() => setShowGrid(!showGrid)}
          className={`p-2 rounded-lg transition-colors ${showGrid ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
        >
          <Grid3X3 className="w-4 h-4" />
        </button>

        <button
          onClick={handleUndo}
          disabled={undoStack.length === 0}
          className={`p-2 rounded-lg transition-colors ${undoStack.length > 0 ? "bg-muted text-foreground" : "bg-muted/50 text-muted-foreground/40"}`}
        >
          <Undo2 className="w-4 h-4" />
        </button>

        <span className="text-[10px] text-muted-foreground">
          タップで配置 / 長押しで移動
        </span>

        <Button size="sm" onClick={saveMappings} disabled={saving} className="h-8 ml-auto">
          <Save className="w-3.5 h-3.5 mr-1" />
          {saving ? "..." : "保存"}
        </Button>
      </div>

      {/* Bottom sheet for seat options */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="bottom" className="rounded-t-2xl max-h-[50vh]">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              {sheetSeatIndex !== null && (
                <>
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center border-2 text-white text-sm font-bold"
                    style={{
                      borderColor: PIN_COLORS[sheetSeatIndex % PIN_COLORS.length],
                      background: `${PIN_COLORS[sheetSeatIndex % PIN_COLORS.length]}55`,
                    }}
                  >
                    {sheetSeatIndex + 1}
                  </div>
                  <span>{sheetSeat ? getSeatName(sheetSeat.seat_id) : ""}</span>
                  <span className="text-xs text-muted-foreground ml-1">
                    ({sheetSeat ? getSeatType(sheetSeat.seat_id) : ""})
                  </span>
                </>
              )}
            </SheetTitle>
          </SheetHeader>

          <div className="space-y-4 mt-4">
            {/* Resize controls */}
            <div>
              <p className="text-xs text-muted-foreground mb-2">検出エリアサイズ</p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => sheetSeatIndex !== null && resizeMapping(sheetSeatIndex, -2)}
                >
                  小さく
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => sheetSeatIndex !== null && resizeMapping(sheetSeatIndex, 2)}
                >
                  大きく
                </Button>
              </div>
            </div>

            {/* Change seat assignment */}
            {swapOptions.length > 1 && sheetSeat && (
              <div>
                <p className="text-xs text-muted-foreground mb-2">席を変更</p>
                <Select
                  value={sheetSeat.seat_id}
                  onValueChange={(val) => {
                    if (sheetSeatIndex !== null) changeSeatType(sheetSeatIndex, val);
                  }}
                >
                  <SelectTrigger className="w-full h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {swapOptions.map(s => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.seat_name} ({s.seat_type})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Delete */}
            <Button
              variant="destructive"
              className="w-full"
              onClick={() => sheetSeatIndex !== null && deleteMapping(sheetSeatIndex)}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              この席を削除
            </Button>

            {/* Tip */}
            <p className="text-[10px] text-muted-foreground text-center">
              💡 長押しで席をドラッグ移動できます
            </p>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default SeatMappingEditor;
