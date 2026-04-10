import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface SeatWithStatus {
  id: string;
  seat_name: string;
  current_status: string;
  status_source: string;
  ai_suggested_status: string | null;
  manual_lock_until: string | null;
  last_ai_update_at: string | null;
}

interface Props {
  shopId: string;
  seats: SeatWithStatus[];
  onUpdate: () => void;
}

const STATUS_OPTIONS = [
  { value: "occupied", label: "使用中", color: "bg-red-500", textColor: "text-red-700" },
  { value: "vacant", label: "空席", color: "bg-green-500", textColor: "text-green-700" },
  { value: "unknown", label: "不明", color: "bg-yellow-500", textColor: "text-yellow-700" },
  { value: "reset", label: "AI復帰", color: "bg-primary", textColor: "text-primary" },
];

const LOCK_DURATION_MINUTES = 10;

const ManualSeatCorrection = ({ shopId, seats, onUpdate }: Props) => {
  const { toast } = useToast();
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [expandedSeatId, setExpandedSeatId] = useState<string | null>(null);

  const updateSeatStatus = useCallback(async (seatId: string, newStatus: string) => {
    setUpdatingId(seatId);
    try {
      if (newStatus === "reset") {
        // Reset to AI: clear manual lock
        const { error } = await supabase.from("seats").update({
          status_source: "ai",
          manual_lock_until: null,
          last_manual_update_at: new Date().toISOString(),
        }).eq("id", seatId);
        if (error) throw error;
        // Also apply current AI suggestion
        const seat = seats.find(s => s.id === seatId);
        if (seat?.ai_suggested_status) {
          await supabase.from("seats").update({
            current_status: seat.ai_suggested_status,
          }).eq("id", seatId);
        }
      } else {
        // Manual override with lock
        const lockUntil = new Date(Date.now() + LOCK_DURATION_MINUTES * 60 * 1000).toISOString();
        const { error } = await supabase.from("seats").update({
          current_status: newStatus,
          status_source: "manual",
          manual_lock_until: lockUntil,
          last_manual_update_at: new Date().toISOString(),
        }).eq("id", seatId);
        if (error) throw error;
      }
      toast({ title: "更新しました" });
      setExpandedSeatId(null);
      onUpdate();
    } catch (err: any) {
      toast({ title: "エラー", description: err.message, variant: "destructive" });
    } finally {
      setUpdatingId(null);
    }
  }, [seats, toast, onUpdate]);

  const statusColor = (status: string) => {
    if (status === "occupied") return "bg-red-200 border-red-400 text-red-800";
    if (status === "vacant") return "bg-green-200 border-green-400 text-green-800";
    return "bg-yellow-200 border-yellow-400 text-yellow-800";
  };

  return (
    <div className="space-y-2">
      <p className="text-xs font-bold text-foreground">手動ステータス補正</p>
      <p className="text-[10px] text-muted-foreground">タップして座席の状態を手動変更（10分間AIによる上書きを防止）</p>
      <div className="grid grid-cols-2 gap-2">
        {seats.map(seat => {
          const isLocked = seat.manual_lock_until && new Date(seat.manual_lock_until) > new Date();
          const isExpanded = expandedSeatId === seat.id;

          return (
            <div key={seat.id} className="space-y-1">
              <button
                onClick={() => setExpandedSeatId(isExpanded ? null : seat.id)}
                className={`w-full p-2.5 rounded-lg border-2 text-left transition-all ${statusColor(seat.current_status)} ${isExpanded ? "ring-2 ring-primary" : ""}`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">{seat.seat_name}</span>
                  {isLocked && <span className="text-[9px]">🔒</span>}
                </div>
                <div className="text-[10px] mt-0.5">
                  {seat.current_status === "occupied" ? "使用中" : seat.current_status === "vacant" ? "空席" : "不明"}
                  <span className="opacity-60 ml-1">({seat.status_source})</span>
                </div>
              </button>
              {isExpanded && (
                <div className="flex gap-1">
                  {STATUS_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => updateSeatStatus(seat.id, opt.value)}
                      disabled={updatingId === seat.id}
                      className={`flex-1 py-1.5 rounded text-[9px] font-bold ${opt.textColor} bg-muted hover:bg-muted/80 border border-border transition-all disabled:opacity-50`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ManualSeatCorrection;
