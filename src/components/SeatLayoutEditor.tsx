import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription
} from "@/components/ui/dialog";
import {
  Loader2, Plus, Trash2, Save, GripVertical, Lock, X, Minus
} from "lucide-react";

interface Seat {
  id: string;
  shop_id: string;
  seat_name: string;
  seat_type: string;
  capacity: number;
  x: number;
  y: number;
  width: number;
  height: number;
  is_active: boolean;
  display_order: number;
}

interface SeatLayoutEditorProps {
  shopId: string;
  onClose: () => void;
  onSaved?: () => void;
}

const SEAT_TYPES = [
  { value: "table", label: "テーブル" },
  { value: "counter", label: "カウンター" },
  { value: "private", label: "個室" },
  { value: "sofa", label: "ソファ" },
];

const SIZE_PRESETS = [
  { label: "S", width: 80, height: 50 },
  { label: "M", width: 120, height: 70 },
  { label: "L", width: 160, height: 100 },
  { label: "XL", width: 220, height: 130 },
];

const GRID_SIZE = 20; // snap grid in canvas units (600x400)
const snap = (v: number) => Math.round(v / GRID_SIZE) * GRID_SIZE;

const getDefaultSize = (type: string, capacity: number) => {
  if (type === "private") return { width: 180 + capacity * 15, height: 110 + capacity * 10 };
  if (type === "counter") return { width: 70 + capacity * 10, height: 45 };
  if (type === "sofa") return { width: 130 + capacity * 12, height: 80 + capacity * 5 };
  // table
  return { width: 90 + capacity * 20, height: 55 + capacity * 10 };
};

const SeatLayoutEditor = ({ shopId, onClose, onSaved }: SeatLayoutEditorProps) => {
  const { toast } = useToast();
  const [seats, setSeats] = useState<Seat[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedSeatId, setSelectedSeatId] = useState<string | null>(null);
  const [dragState, setDragState] = useState<{ id: string; startX: number; startY: number; origX: number; origY: number } | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [hasChanges, setHasChanges] = useState(false);

  const fetchSeats = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("seats")
      .select("*")
      .eq("shop_id", shopId)
      .order("display_order");
    if (error) {
      toast({ title: "座席の取得に失敗", description: error.message, variant: "destructive" });
    } else {
      setSeats((data || []) as Seat[]);
    }
    setLoading(false);
  }, [shopId, toast]);

  useEffect(() => { fetchSeats(); }, [fetchSeats]);

  const selectedSeat = seats.find(s => s.id === selectedSeatId);

  const updateSeatLocal = (id: string, updates: Partial<Seat>) => {
    setSeats(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
    setHasChanges(true);
  };

  const addSeat = async () => {
    const newName = `席${seats.length + 1}`;
    const defaultSize = getDefaultSize("table", 2);
    const { data, error } = await supabase
      .from("seats")
      .insert({
        shop_id: shopId,
        seat_name: newName,
        seat_type: "table",
        capacity: 2,
        x: 50 + Math.random() * 200,
        y: 50 + Math.random() * 200,
        width: defaultSize.width,
        height: defaultSize.height,
        is_active: true,
        display_order: seats.length,
      })
      .select()
      .single();
    if (error) {
      toast({ title: "追加に失敗", description: error.message, variant: "destructive" });
    } else if (data) {
      setSeats(prev => [...prev, data as Seat]);
      setSelectedSeatId(data.id);
      toast({ title: "座席を追加しました" });
    }
  };

  const deleteSeat = async (id: string) => {
    const { error } = await supabase.from("seats").delete().eq("id", id);
    if (error) {
      toast({ title: "削除に失敗", description: error.message, variant: "destructive" });
    } else {
      setSeats(prev => prev.filter(s => s.id !== id));
      if (selectedSeatId === id) setSelectedSeatId(null);
      toast({ title: "座席を削除しました" });
    }
  };

  const saveAll = async () => {
    setSaving(true);
    let hasError = false;
    for (const seat of seats) {
      const { error } = await supabase
        .from("seats")
        .update({
          seat_name: seat.seat_name,
          seat_type: seat.seat_type,
          capacity: seat.capacity,
          x: seat.x,
          y: seat.y,
          width: seat.width,
          height: seat.height,
          is_active: seat.is_active,
          display_order: seat.display_order,
        })
        .eq("id", seat.id);
      if (error) {
        hasError = true;
        toast({ title: `${seat.seat_name}の保存に失敗`, description: error.message, variant: "destructive" });
      }
    }
    if (!hasError) {
      toast({ title: "レイアウトを保存しました ✅" });
      setHasChanges(false);
      onSaved?.();
    }
    setSaving(false);
  };

  /* Touch/Mouse drag on canvas */
  const handlePointerDown = (e: React.PointerEvent, seatId: string) => {
    e.preventDefault();
    e.stopPropagation();
    const seat = seats.find(s => s.id === seatId);
    if (!seat) return;
    setSelectedSeatId(seatId);
    setDragState({
      id: seatId,
      startX: e.clientX,
      startY: e.clientY,
      origX: seat.x,
      origY: seat.y,
    });
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragState || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = 600 / rect.width;
    const scaleY = 400 / rect.height;
    const dx = (e.clientX - dragState.startX) * scaleX;
    const dy = (e.clientY - dragState.startY) * scaleY;
    const newX = snap(Math.max(0, Math.min(600, dragState.origX + dx)));
    const newY = snap(Math.max(0, Math.min(400, dragState.origY + dy)));
    updateSeatLocal(dragState.id, { x: newX, y: newY });
  };

  const handlePointerUp = () => {
    setDragState(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-card sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <GripVertical className="w-5 h-5 text-muted-foreground" />
          <h2 className="text-base font-black text-foreground">座席レイアウト編集</h2>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={onClose}
            className="text-xs"
          >
            <X className="w-4 h-4 mr-1" /> 閉じる
          </Button>
        </div>
      </div>

      {/* Canvas */}
      <div className="flex-1 overflow-auto px-3 py-3">
        <div
          ref={canvasRef}
          className="relative w-full rounded-xl border-2 border-dashed border-border"
          style={{
            paddingBottom: "66.67%",
            touchAction: "none",
            backgroundImage: `
              linear-gradient(to right, hsl(var(--border) / 0.18) 1px, transparent 1px),
              linear-gradient(to bottom, hsl(var(--border) / 0.18) 1px, transparent 1px)
            `,
            backgroundSize: `${(GRID_SIZE / 600) * 100}% ${(GRID_SIZE / 400) * 100}%`,
            backgroundColor: "hsl(var(--muted) / 0.3)",
          }}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onClick={() => setSelectedSeatId(null)}
        >
          {seats.map(seat => {
            const isSelected = seat.id === selectedSeatId;
            return (
              <button
                key={seat.id}
                onPointerDown={(e) => handlePointerDown(e, seat.id)}
                onClick={(e) => { e.stopPropagation(); setSelectedSeatId(seat.id); }}
                className={`absolute rounded-lg border-2 flex flex-col items-center justify-center transition-shadow cursor-grab active:cursor-grabbing
                  ${seat.is_active
                    ? isSelected
                      ? "bg-primary/20 border-primary ring-2 ring-primary/40 shadow-lg"
                      : "bg-card border-border shadow-sm hover:shadow-md"
                    : "bg-muted/50 border-border/50 opacity-50"
                  }`}
                style={{
                  left: `${(seat.x / 600) * 100}%`,
                  top: `${(seat.y / 400) * 100}%`,
                  width: `${(seat.width / 600) * 100}%`,
                  height: `${(seat.height / 400) * 100}%`,
                  minWidth: "48px",
                  minHeight: "36px",
                  touchAction: "none",
                }}
              >
                <span className="text-[10px] font-black truncate w-full px-1 text-center text-foreground">{seat.seat_name}</span>
                <span className="text-[8px] text-muted-foreground">{seat.capacity}名</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected seat editor */}
      {selectedSeat && (
        <div className="border-t border-border bg-card px-4 py-3 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-black text-foreground">{selectedSeat.seat_name}</span>
            <button
              onClick={() => deleteSeat(selectedSeat.id)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-destructive/10 text-destructive text-xs font-bold hover:bg-destructive/20"
            >
              <Trash2 className="w-3.5 h-3.5" /> 削除
            </button>
          </div>

          {/* Name */}
          <div>
            <label className="text-[10px] font-bold text-muted-foreground mb-1 block">名前</label>
            <input
              type="text"
              value={selectedSeat.seat_name}
              onChange={e => updateSeatLocal(selectedSeat.id, { seat_name: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground"
            />
          </div>

          {/* Type + Capacity */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-bold text-muted-foreground mb-1 block">タイプ</label>
              <select
                value={selectedSeat.seat_type}
                onChange={e => updateSeatLocal(selectedSeat.id, { seat_type: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground"
              >
                {SEAT_TYPES.map(t => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[10px] font-bold text-muted-foreground mb-1 block">定員</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5, 6].map(n => (
                  <button
                    key={n}
                    onClick={() => updateSeatLocal(selectedSeat.id, { capacity: n })}
                    className={`flex-1 h-9 rounded-lg text-sm font-bold transition-all ${
                      selectedSeat.capacity === n
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-foreground"
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Size presets */}
          <div>
            <label className="text-[10px] font-bold text-muted-foreground mb-1 block">サイズプリセット</label>
            <div className="flex gap-1.5">
              {SIZE_PRESETS.map(p => {
                const isMatch = Math.abs(selectedSeat.width - p.width) < 15 && Math.abs(selectedSeat.height - p.height) < 15;
                return (
                  <button
                    key={p.label}
                    onClick={() => updateSeatLocal(selectedSeat.id, { width: snap(p.width), height: snap(p.height) })}
                    className={`flex-1 h-9 rounded-lg text-xs font-bold transition-all ${
                      isMatch ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
              <button
                onClick={() => {
                  const def = getDefaultSize(selectedSeat.seat_type, selectedSeat.capacity);
                  updateSeatLocal(selectedSeat.id, { width: snap(def.width), height: snap(def.height) });
                }}
                className="flex-1 h-9 rounded-lg text-xs font-bold bg-accent text-accent-foreground transition-all"
              >
                自動
              </button>
            </div>
          </div>

          {/* Width / Height fine control */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-bold text-muted-foreground mb-1 block">幅</label>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => updateSeatLocal(selectedSeat.id, { width: snap(Math.max(40, selectedSeat.width - GRID_SIZE)) })}
                  className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center text-foreground active:bg-muted/70"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="flex-1 text-center text-sm font-bold text-foreground">{Math.round(selectedSeat.width)}</span>
                <button
                  onClick={() => updateSeatLocal(selectedSeat.id, { width: snap(Math.min(400, selectedSeat.width + GRID_SIZE)) })}
                  className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center text-foreground active:bg-muted/70"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <div>
              <label className="text-[10px] font-bold text-muted-foreground mb-1 block">高さ</label>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => updateSeatLocal(selectedSeat.id, { height: snap(Math.max(40, selectedSeat.height - GRID_SIZE)) })}
                  className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center text-foreground active:bg-muted/70"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="flex-1 text-center text-sm font-bold text-foreground">{Math.round(selectedSeat.height)}</span>
                <button
                  onClick={() => updateSeatLocal(selectedSeat.id, { height: snap(Math.min(300, selectedSeat.height + GRID_SIZE)) })}
                  className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center text-foreground active:bg-muted/70"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Active toggle */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-foreground">有効</span>
            <button
              onClick={() => updateSeatLocal(selectedSeat.id, { is_active: !selectedSeat.is_active })}
              className={`relative w-12 h-7 rounded-full transition-colors ${
                selectedSeat.is_active ? "bg-primary" : "bg-muted"
              }`}
            >
              <span
                className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow transition-transform ${
                  selectedSeat.is_active ? "translate-x-5" : "translate-x-0.5"
                }`}
              />
            </button>
          </div>
        </div>
      )}

      {/* Bottom action bar */}
      <div className="sticky bottom-0 border-t border-border bg-card px-4 py-3 flex gap-2">
        <Button variant="outline" size="sm" onClick={addSeat} className="flex-1 gap-1 font-bold">
          <Plus className="w-4 h-4" /> 座席追加
        </Button>
        <Button
          size="sm"
          onClick={saveAll}
          disabled={saving || !hasChanges}
          className="flex-1 gap-1 font-bold"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          保存
        </Button>
      </div>
    </div>
  );
};

/* ── Password Gate Wrapper ─────────────────────── */

interface SeatLayoutEditorWithAuthProps {
  shopId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved?: () => void;
}

export const SeatLayoutEditorWithAuth = ({ shopId, open, onOpenChange, onSaved }: SeatLayoutEditorWithAuthProps) => {
  const { toast } = useToast();
  const [step, setStep] = useState<"password" | "editor">("password");
  const [password, setPassword] = useState("");
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    if (!open) {
      setStep("password");
      setPassword("");
    }
  }, [open]);

  const handleVerify = async () => {
    setVerifying(true);
    const { data, error } = await supabase.rpc("verify_editor_password", {
      _shop_id: shopId,
      _password: password,
    });
    setVerifying(false);

    if (error) {
      toast({ title: "認証エラー", description: error.message, variant: "destructive" });
      return;
    }
    if (data === true) {
      setStep("editor");
    } else {
      toast({ title: "パスワードが正しくありません", variant: "destructive" });
      setPassword("");
    }
  };

  if (!open) return null;

  if (step === "editor") {
    return (
      <div className="fixed inset-0 z-[60] bg-background">
        <SeatLayoutEditor shopId={shopId} onClose={() => onOpenChange(false)} onSaved={onSaved} />
      </div>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Lock className="w-5 h-5" /> 座席レイアウト編集
          </DialogTitle>
          <DialogDescription>
            編集パスワードを入力してください
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={e => { e.preventDefault(); handleVerify(); }}
          className="space-y-4"
        >
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="パスワード"
            autoFocus
            className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground text-sm placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30"
          />
          <Button type="submit" disabled={verifying || !password} className="w-full h-11 font-bold">
            {verifying ? <Loader2 className="w-4 h-4 animate-spin" /> : "認証して編集する"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default SeatLayoutEditor;
