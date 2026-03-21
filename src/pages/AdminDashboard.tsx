import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import {
  Loader2, LogOut, RefreshCw, Store, Clock, Users,
  CheckCircle, XCircle, AlertTriangle, X
} from "lucide-react";

/* ── helpers ─────────────────────────────────────── */

const DAY_NAMES = ["日", "月", "火", "水", "木", "金", "土"];

const timeToMinutes = (t: string) => {
  const [h, m] = t.slice(0, 5).split(":").map(Number);
  return h * 60 + m;
};

const formatTime = (mins: number) => {
  const h = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
};

interface DbSeat {
  id: string;
  seat_name: string;
  seat_type: string;
  capacity: number;
  x: number;
  y: number;
  width: number;
  height: number;
  is_active: boolean;
}

interface Reservation {
  id: string;
  seat_id: string;
  start_time: string;
  end_time: string;
  party_size: number;
  animal_icon: string;
  reservation_name: string | null;
  passphrase: string;
  status: string;
  reservation_date: string;
}

type SeatDisplayStatus = "available" | "reserved" | "occupied" | "unavailable";

const STATUS_ACTIONS = [
  { value: "checked_in", label: "来店済", icon: CheckCircle, color: "text-green-600 border-green-200 bg-green-50" },
  { value: "cancelled", label: "キャンセル", icon: XCircle, color: "text-red-500 border-red-200 bg-red-50" },
  { value: "no_show", label: "不来店", icon: AlertTriangle, color: "text-amber-600 border-amber-200 bg-amber-50" },
];

const seatStatusColor: Record<SeatDisplayStatus, string> = {
  available: "bg-green-100 border-green-400 text-green-800",
  reserved: "bg-yellow-100 border-yellow-400 text-yellow-800",
  occupied: "bg-red-100 border-red-400 text-red-800",
  unavailable: "bg-muted border-border text-muted-foreground",
};

const seatStatusLabel: Record<SeatDisplayStatus, string> = {
  available: "空席",
  reserved: "予約済",
  occupied: "使用中",
  unavailable: "利用不可",
};

/* ── generate time slots ──────────────────────── */
const generateTimeSlots = () => {
  const slots: number[] = [];
  for (let m = 17 * 60; m <= 23 * 60; m += 30) slots.push(m);
  return slots;
};

/* ── map positions ────────────────────────────── */
const mapPositions = (seats: DbSeat[]) => {
  if (seats.length === 0) return {};
  const minX = Math.min(...seats.map(s => s.x));
  const maxX = Math.max(...seats.map(s => s.x + s.width));
  const minY = Math.min(...seats.map(s => s.y));
  const maxY = Math.max(...seats.map(s => s.y + s.height));
  const rangeX = maxX - minX || 1;
  const rangeY = maxY - minY || 1;
  const pad = 4;
  const usable = 100 - pad * 2;

  const result: Record<string, { x: number; y: number; w: number; h: number }> = {};
  seats.forEach(s => {
    result[s.id] = {
      x: pad + ((s.x - minX) / rangeX) * usable,
      y: pad + ((s.y - minY) / rangeY) * usable,
      w: Math.max(14, (s.width / rangeX) * usable),
      h: Math.max(10, (s.height / rangeY) * usable),
    };
  });
  return result;
};

/* ── component ────────────────────────────────── */

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [shopName, setShopName] = useState("");
  const [shopId, setShopId] = useState<string | null>(null);
  const [seats, setSeats] = useState<DbSeat[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [selectedTime, setSelectedTime] = useState<number>(() => {
    const now = new Date();
    const cur = now.getHours() * 60 + now.getMinutes();
    // snap to nearest 30-min slot within operating hours
    const snapped = Math.round(cur / 30) * 30;
    return Math.max(17 * 60, Math.min(23 * 60, snapped));
  });
  const [selectedSeatId, setSelectedSeatId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const todayLabel = `${today.getMonth() + 1}/${today.getDate()} (${DAY_NAMES[today.getDay()]})`;

  const timeSlots = useMemo(() => generateTimeSlots(), []);
  const positions = useMemo(() => mapPositions(seats), [seats]);

  const nowMinutes = useMemo(() => {
    const n = new Date();
    return n.getHours() * 60 + n.getMinutes();
  }, []);

  /* ── init ──────────────────────────────────── */
  const init = useCallback(async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { navigate("/admin/login"); return; }

    const { data: adminData } = await supabase
      .from("shop_admins").select("shop_id").eq("user_id", user.id).maybeSingle();

    if (!adminData?.shop_id) {
      toast({ title: "店舗が見つかりません", variant: "destructive" });
      setLoading(false);
      return;
    }
    setShopId(adminData.shop_id);

    const [shopRes, seatsRes, resRes] = await Promise.all([
      supabase.from("shops").select("name").eq("id", adminData.shop_id).single(),
      supabase.from("seats").select("*").eq("shop_id", adminData.shop_id).order("display_order"),
      supabase.from("reservations").select("*").eq("shop_id", adminData.shop_id).eq("reservation_date", todayStr).order("start_time"),
    ]);

    if (shopRes.data) setShopName(shopRes.data.name);
    if (seatsRes.data) setSeats(seatsRes.data as DbSeat[]);
    if (resRes.data) setReservations(resRes.data as Reservation[]);
    setLoading(false);
  }, [todayStr, navigate, toast]);

  useEffect(() => { init(); }, [init]);

  const refreshReservations = async () => {
    if (!shopId) return;
    const { data } = await supabase.from("reservations").select("*")
      .eq("shop_id", shopId).eq("reservation_date", todayStr).order("start_time");
    if (data) setReservations(data as Reservation[]);
  };

  /* ── seat status at selected time ──────────── */
  const getSeatStatus = useCallback((seatId: string): { status: SeatDisplayStatus; reservation?: Reservation } => {
    const slotStart = selectedTime;
    const slotEnd = selectedTime + 120; // 2h window

    const matching = reservations.filter(r =>
      r.seat_id === seatId &&
      r.status !== "cancelled"
    );

    for (const r of matching) {
      const rStart = timeToMinutes(r.start_time);
      const rEnd = timeToMinutes(r.end_time);
      if (rStart < slotEnd && rEnd > slotStart) {
        if (r.status === "checked_in") return { status: "occupied", reservation: r };
        if (r.status === "no_show") return { status: "unavailable", reservation: r };
        return { status: "reserved", reservation: r };
      }
    }
    return { status: "available" };
  }, [reservations, selectedTime]);

  /* ── update status ─────────────────────────── */
  const updateStatus = async (reservationId: string, newStatus: string) => {
    setUpdatingId(reservationId);
    const { error } = await supabase.from("reservations").update({ status: newStatus }).eq("id", reservationId);
    if (error) {
      toast({ title: "更新に失敗しました", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "ステータスを更新しました" });
      await refreshReservations();
    }
    setUpdatingId(null);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/admin/login");
  };

  const selectedSeatInfo = selectedSeatId ? getSeatStatus(selectedSeatId) : null;
  const selectedSeat = seats.find(s => s.id === selectedSeatId);

  /* ── stats ──────────────────────────────────── */
  const stats = useMemo(() => {
    let available = 0, reserved = 0, occupied = 0, unavailable = 0;
    seats.forEach(s => {
      const { status } = getSeatStatus(s.id);
      if (status === "available") available++;
      else if (status === "reserved") reserved++;
      else if (status === "occupied") occupied++;
      else unavailable++;
    });
    return { available, reserved, occupied, unavailable, total: seats.length };
  }, [seats, getSeatStatus]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card border-b border-border px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <Store className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-base font-black text-foreground">{shopName || "管理画面"}</h1>
              <p className="text-[10px] text-muted-foreground">📅 {todayLabel}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => { refreshReservations(); }} className="gap-1.5 text-xs">
              <RefreshCw className="w-3.5 h-3.5" /> 更新
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-1.5 text-xs text-muted-foreground">
              <LogOut className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto w-full flex-1 flex flex-col px-4 py-4 gap-4">
        {/* Stats bar */}
        <div className="flex gap-3 flex-wrap">
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-green-50 border border-green-200">
            <div className="w-3 h-3 rounded-full bg-green-400" />
            <span className="text-xs font-bold text-green-700">空席 {stats.available}</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-yellow-50 border border-yellow-200">
            <div className="w-3 h-3 rounded-full bg-yellow-400" />
            <span className="text-xs font-bold text-yellow-700">予約 {stats.reserved}</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-red-50 border border-red-200">
            <div className="w-3 h-3 rounded-full bg-red-400" />
            <span className="text-xs font-bold text-red-700">使用中 {stats.occupied}</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-muted border border-border">
            <div className="w-3 h-3 rounded-full bg-muted-foreground/40" />
            <span className="text-xs font-bold text-muted-foreground">不可 {stats.unavailable}</span>
          </div>
        </div>

        {/* Time selector */}
        <div className="bg-card rounded-xl border border-border p-3">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs font-bold text-muted-foreground">時間帯を選択</span>
            <span className="text-[10px] text-muted-foreground ml-auto">
              現在 {formatTime(nowMinutes)}
            </span>
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {timeSlots.map(slot => {
              const isNow = nowMinutes >= slot && nowMinutes < slot + 30;
              const isSelected = selectedTime === slot;
              return (
                <button
                  key={slot}
                  onClick={() => setSelectedTime(slot)}
                  className={`
                    relative flex-shrink-0 px-4 py-2.5 rounded-lg text-sm font-bold transition-all
                    ${isSelected
                      ? "bg-primary text-primary-foreground shadow-md"
                      : "bg-muted/50 text-foreground hover:bg-muted"
                    }
                  `}
                >
                  {formatTime(slot)}
                  {isNow && (
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-accent border-2 border-card animate-pulse" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main area: seat map + detail panel */}
        <div className="flex-1 flex gap-4 min-h-0">
          {/* Seat map */}
          <div className="flex-1 bg-card rounded-xl border border-border p-4 relative overflow-hidden">
            <div className="absolute top-3 left-4 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
              フロアマップ — {formatTime(selectedTime)}〜{formatTime(selectedTime + 120)}
            </div>
            <div className="relative w-full mt-6" style={{ paddingBottom: "65%" }}>
              {seats.map(seat => {
                const pos = positions[seat.id];
                if (!pos) return null;
                const { status, reservation } = getSeatStatus(seat.id);
                const isSelected = selectedSeatId === seat.id;

                return (
                  <button
                    key={seat.id}
                    onClick={() => setSelectedSeatId(seat.id === selectedSeatId ? null : seat.id)}
                    className={`
                      absolute rounded-xl border-2 transition-all duration-200 flex flex-col items-center justify-center
                      ${seatStatusColor[status]}
                      ${isSelected ? "ring-4 ring-primary/50 scale-105 z-10 shadow-lg" : "hover:scale-102 hover:shadow-md"}
                    `}
                    style={{
                      left: `${pos.x}%`,
                      top: `${pos.y}%`,
                      width: `${pos.w}%`,
                      height: `${pos.h}%`,
                    }}
                  >
                    <span className="text-xs font-black leading-tight">{seat.seat_name}</span>
                    <span className="text-[9px] font-bold opacity-70 flex items-center gap-0.5">
                      <Users className="w-2.5 h-2.5" />{seat.capacity}
                    </span>
                    {reservation && (
                      <span className="text-sm mt-0.5">{reservation.animal_icon}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Detail panel */}
          <div className="w-72 flex-shrink-0">
            {selectedSeatId && selectedSeat && selectedSeatInfo ? (
              <div className="bg-card rounded-xl border border-border p-4 space-y-4 sticky top-20">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-foreground">{selectedSeat.seat_name}</h3>
                  <button onClick={() => setSelectedSeatId(null)} className="p-1 rounded-lg hover:bg-muted">
                    <X className="w-4 h-4 text-muted-foreground" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${seatStatusColor[selectedSeatInfo.status]}`}>
                    {seatStatusLabel[selectedSeatInfo.status]}
                  </span>
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Users className="w-3 h-3" />{selectedSeat.capacity}名
                  </span>
                </div>

                {selectedSeatInfo.reservation ? (
                  <div className="space-y-3">
                    <div className="bg-muted/50 rounded-lg p-3 space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{selectedSeatInfo.reservation.animal_icon}</span>
                        <div>
                          <p className="text-sm font-black text-foreground">
                            {selectedSeatInfo.reservation.reservation_name || "名前なし"}
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            合言葉: {selectedSeatInfo.reservation.passphrase}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        {selectedSeatInfo.reservation.start_time?.slice(0, 5)} 〜 {selectedSeatInfo.reservation.end_time?.slice(0, 5)}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Users className="w-3 h-3" />
                        {selectedSeatInfo.reservation.party_size}名
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="space-y-2">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">ステータス変更</p>
                      {STATUS_ACTIONS.filter(a => a.value !== selectedSeatInfo.reservation!.status).map(action => {
                        const Icon = action.icon;
                        return (
                          <button
                            key={action.value}
                            onClick={() => updateStatus(selectedSeatInfo.reservation!.id, action.value)}
                            disabled={updatingId === selectedSeatInfo.reservation!.id}
                            className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg border text-xs font-bold transition-colors disabled:opacity-50 ${action.color}`}
                          >
                            {updatingId === selectedSeatInfo.reservation!.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Icon className="w-3.5 h-3.5" />
                            )}
                            {action.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="bg-green-50 rounded-lg p-4 text-center">
                    <p className="text-xs font-bold text-green-700">この時間帯は空いています</p>
                    <p className="text-[10px] text-green-600 mt-1">
                      {formatTime(selectedTime)} 〜 {formatTime(selectedTime + 120)}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-card rounded-xl border border-border p-6 text-center">
                <div className="text-3xl mb-2">🪑</div>
                <p className="text-xs font-bold text-muted-foreground">座席をタップして</p>
                <p className="text-xs font-bold text-muted-foreground">詳細を表示</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
