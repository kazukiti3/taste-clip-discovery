import { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trash2, Save, Plus, Move } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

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
  const [cameras, setCameras] = useState<CameraDevice[]>([]);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string>("");
  const [mappings, setMappings] = useState<SeatMapping[]>([]);
  const [latestImage, setLatestImage] = useState<string>("");
  const [selectedMapping, setSelectedMapping] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [saving, setSaving] = useState(false);
  const [drawingNew, setDrawingNew] = useState(false);
  const [newSeatId, setNewSeatId] = useState<string>("");
  const [drawStart, setDrawStart] = useState<{ x: number; y: number } | null>(null);
  const [drawCurrent, setDrawCurrent] = useState<{ x: number; y: number } | null>(null);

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
    const pos = getRelativePos(e);

    if (drawingNew && newSeatId) {
      setDrawStart(pos);
      setDrawCurrent(pos);
      return;
    }

    // Check if clicking on a mapping
    for (let i = mappings.length - 1; i >= 0; i--) {
      const m = mappings[i];
      if (pos.x >= m.x && pos.x <= m.x + m.width && pos.y >= m.y && pos.y <= m.y + m.height) {
        setSelectedMapping(i);
        // Check if near bottom-right corner for resize
        const cornerX = m.x + m.width;
        const cornerY = m.y + m.height;
        if (Math.abs(pos.x - cornerX) < 4 && Math.abs(pos.y - cornerY) < 4) {
          setIsResizing(true);
        } else {
          setIsDragging(true);
        }
        setDragStart(pos);
        return;
      }
    }
    setSelectedMapping(null);
  }, [mappings, getRelativePos, drawingNew, newSeatId]);

  const handlePointerMove = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    const pos = getRelativePos(e);

    if (drawStart && drawingNew) {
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
        m.width = Math.max(5, m.width + dx);
        m.height = Math.max(5, m.height + dy);
      } else if (isDragging) {
        m.x = Math.max(0, Math.min(100 - m.width, m.x + dx));
        m.y = Math.max(0, Math.min(100 - m.height, m.y + dy));
      }
      updated[selectedMapping] = m;
      return updated;
    });
    setDragStart(pos);
  }, [selectedMapping, isDragging, isResizing, dragStart, getRelativePos, drawStart, drawingNew]);

  const handlePointerUp = useCallback(() => {
    if (drawStart && drawCurrent && drawingNew && newSeatId) {
      const x = Math.min(drawStart.x, drawCurrent.x);
      const y = Math.min(drawStart.y, drawCurrent.y);
      const w = Math.abs(drawCurrent.x - drawStart.x);
      const h = Math.abs(drawCurrent.y - drawStart.y);
      if (w > 3 && h > 3) {
        setMappings(prev => [...prev, {
          camera_id: selectedCameraId,
          seat_id: newSeatId,
          shop_id: shopId,
          x, y, width: w, height: h,
        }]);
      }
      setDrawStart(null);
      setDrawCurrent(null);
      setDrawingNew(false);
      setNewSeatId("");
      return;
    }
    setIsDragging(false);
    setIsResizing(false);
  }, [drawStart, drawCurrent, drawingNew, newSeatId, selectedCameraId, shopId]);

  const deleteMapping = (index: number) => {
    setMappings(prev => prev.filter((_, i) => i !== index));
    setSelectedMapping(null);
  };

  const saveMappings = async () => {
    setSaving(true);
    try {
      // Delete existing mappings for this camera
      await supabase.from("camera_seat_mappings").delete().eq("camera_id", selectedCameraId).eq("shop_id", shopId);
      // Insert all current mappings
      if (mappings.length > 0) {
        const { error } = await supabase.from("camera_seat_mappings").insert(
          mappings.map(m => ({
            camera_id: m.camera_id,
            seat_id: m.seat_id,
            shop_id: m.shop_id,
            x: m.x,
            y: m.y,
            width: m.width,
            height: m.height,
          }))
        );
        if (error) throw error;
      }
      toast({ title: "保存しました", description: `${mappings.length}件のマッピングを保存しました` });
    } catch (err: any) {
      toast({ title: "エラー", description: err.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const getSeatName = (seatId: string) => seats.find(s => s.id === seatId)?.seat_name || "?";
  const assignedSeatIds = new Set(mappings.map(m => m.seat_id));
  const availableSeats = seats.filter(s => !assignedSeatIds.has(s.id));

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

        {!drawingNew ? (
          <Button size="sm" variant="outline" onClick={() => setDrawingNew(true)} disabled={availableSeats.length === 0}>
            <Plus className="w-4 h-4 mr-1" />マッピング追加
          </Button>
        ) : (
          <div className="flex items-center gap-2">
            <Select value={newSeatId} onValueChange={setNewSeatId}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="座席を選択" />
              </SelectTrigger>
              <SelectContent>
                {availableSeats.map(s => (
                  <SelectItem key={s.id} value={s.id}>{s.seat_name} ({s.capacity}名)</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span className="text-xs text-muted-foreground">画像上でドラッグして範囲を指定</span>
            <Button size="sm" variant="ghost" onClick={() => { setDrawingNew(false); setNewSeatId(""); }}>キャンセル</Button>
          </div>
        )}

        <Button size="sm" onClick={saveMappings} disabled={saving}>
          <Save className="w-4 h-4 mr-1" />{saving ? "保存中..." : "保存"}
        </Button>
      </div>

      {/* Canvas area */}
      <div
        ref={canvasRef}
        className="relative w-full aspect-video bg-black rounded-lg overflow-hidden cursor-crosshair select-none"
        onMouseDown={handlePointerDown}
        onMouseMove={handlePointerMove}
        onMouseUp={handlePointerUp}
        onMouseLeave={handlePointerUp}
        onTouchStart={handlePointerDown}
        onTouchMove={handlePointerMove}
        onTouchEnd={handlePointerUp}
      >
        {latestImage ? (
          <img src={latestImage} alt="Camera view" className="w-full h-full object-contain" draggable={false} />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">
            カメラ画像がありません
          </div>
        )}

        {/* Existing mappings */}
        {mappings.map((m, i) => (
          <div
            key={i}
            className={`absolute border-2 rounded transition-colors ${
              selectedMapping === i ? "border-yellow-400 bg-yellow-400/20" : "border-primary/70 bg-primary/10"
            }`}
            style={{
              left: `${m.x}%`,
              top: `${m.y}%`,
              width: `${m.width}%`,
              height: `${m.height}%`,
            }}
          >
            <span className="absolute top-0 left-0 bg-primary text-primary-foreground text-[9px] px-1 rounded-br font-bold">
              {getSeatName(m.seat_id)}
            </span>
            {/* Resize handle */}
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-primary rounded-tl cursor-se-resize" />
          </div>
        ))}

        {/* Drawing preview */}
        {drawStart && drawCurrent && (
          <div
            className="absolute border-2 border-dashed border-yellow-400 bg-yellow-400/15"
            style={{
              left: `${Math.min(drawStart.x, drawCurrent.x)}%`,
              top: `${Math.min(drawStart.y, drawCurrent.y)}%`,
              width: `${Math.abs(drawCurrent.x - drawStart.x)}%`,
              height: `${Math.abs(drawCurrent.y - drawStart.y)}%`,
            }}
          />
        )}
      </div>

      {/* Mapping list */}
      {mappings.length > 0 && (
        <div className="space-y-1">
          <p className="text-xs font-bold text-foreground">マッピング一覧</p>
          {mappings.map((m, i) => (
            <div key={i} className={`flex items-center justify-between p-2 rounded-lg text-xs ${
              selectedMapping === i ? "bg-yellow-100 dark:bg-yellow-900/30 border border-yellow-400" : "bg-muted/50"
            }`}
              onClick={() => setSelectedMapping(i)}
            >
              <span className="font-bold">{getSeatName(m.seat_id)}</span>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">
                  ({m.x.toFixed(0)}, {m.y.toFixed(0)}) {m.width.toFixed(0)}×{m.height.toFixed(0)}
                </span>
                <button onClick={(e) => { e.stopPropagation(); deleteMapping(i); }} className="text-destructive hover:text-destructive/80">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SeatMappingEditor;
