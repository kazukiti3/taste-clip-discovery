import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import {
  Loader2, LogOut, RefreshCw, Store, Clock, Users,
  CheckCircle, XCircle, AlertTriangle, X, UserPlus, Unlock, Radio, Camera, Smartphone, Image
} from "lucide-react";
import CameraCapturePage from "@/components/CameraCapturePage";
import CameraDeviceManager from "@/components/CameraDeviceManager";
import CaptureGallery from "@/components/CaptureGallery";

/* ── helpers ─────────────────────────────────────── */

const DAY_NAMES = ["日", "月", "火", "水", "木", "金", "土"];

const getJSTDate = () => {
  const now = new Date();
  return new Date(now.getTime() + (9 * 60 + now.getTimezoneOffset()) * 60000);
};

const getJSTMinutes = () => {
  const jst = getJSTDate();
  return jst.getHours() * 60 + jst.getMinutes();
};

const timeToMinutes = (t: string) => {
  const [h, m] = t.slice(0, 5).split(":").map(Number);
  return h * 60 + m;
};

const formatTime = (mins: number) => {
  const h = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
};

const nowTimeString = () => {
  const n = getJSTDate();
  return `${n.getHours().toString().padStart(2, "0")}:${n.getMinutes().toString().padStart(2, "0")}`;
};

const computeEndTime = (startTime: string): string => {
  const [h, m] = startTime.split(":").map(Number);
  const total = h * 60 + m + 120;
  return `${Math.floor(total / 60).toString().padStart(2, "0")}:${(total % 60).toString().padStart(2, "0")}`;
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
  source?: string;
}

type SeatDisplayStatus = "available" | "reserved" | "occupied" | "unavailable";

const seatStatusColor: Record<SeatDisplayStatus, string> = {
  available: "bg-green-100 border-green-400 text-green-800",
  reserved: "bg-yellow-100 border-yellow-400 text-yellow-800",
  occupied: "bg-red-200 border-red-500 text-red-900",
  unavailable: "bg-muted border-border text-muted-foreground",
};

const seatStatusLabel: Record<SeatDisplayStatus, string> = {
  available: "空席",
  reserved: "予約済",
  occupied: "使用中",
  unavailable: "利用不可",
};

const generateTimeSlots = () => {
  const slots: number[] = [];
  for (let m = 11 * 60; m <= 23 * 60; m += 30) slots.push(m);
  return slots;
};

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
      w: Math.max(12, (s.width / rangeX) * usable),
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
    const cur = getJSTMinutes();
    const snapped = Math.round(cur / 30) * 30;
    return Math.max(11 * 60, Math.min(23 * 60, snapped));
  });
  const [isNowMode, setIsNowMode] = useState(true);
  const [selectedSeatId, setSelectedSeatId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [walkInSize, setWalkInSize] = useState(1);
  const [isInserting, setIsInserting] = useState(false);
  const [liveMinutes, setLiveMinutes] = useState(getJSTMinutes);
  const [activeTab, setActiveTab] = useState<"seats" | "capture" | "devices" | "gallery">("seats");
  const [availableShops, setAvailableShops] = useState<{ id: string; name: string }[]>([]);

  const today = getJSTDate();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const todayLabel = `${today.getMonth() + 1}/${today.getDate()} (${DAY_NAMES[today.getDay()]})`;

  const timeSlots = useMemo(() => generateTimeSlots(), []);
  const positions = useMemo(() => mapPositions(seats), [seats]);

  // Live clock — updates every 15s
  useEffect(() => {
    const iv = setInterval(() => setLiveMinutes(getJSTMinutes()), 15000);
    return () => clearInterval(iv);
  }, []);

  /* ── init ──────────────────────────────────── */
  const init = useCallback(async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { navigate("/admin/login"); return; }

    const { data: adminData } = await supabase
      .from("shop_admins").select("shop_id").eq("user_id", user.id).maybeSingle();

    let resolvedShopId: string | null = null;

    if (adminData?.shop_id) {
      resolvedShopId = adminData.shop_id;
      setShopId(resolvedShopId);
    } else {
      // No linked shop — fetch all shops so admin can select one
      const { data: allShops } = await supabase.from("shops").select("id, name").eq("is_active", true).order("name");
      if (allShops && allShops.length > 0) {
        setAvailableShops(allShops as { id: string; name: string }[]);
        if (allShops.length === 1) {
          resolvedShopId = allShops[0].id;
          setShopId(resolvedShopId);
          console.log("[admin-init] Auto-selected single shop:", allShops[0].name, allShops[0].id);
        } else {
          console.log("[admin-init] Multiple shops available, showing selector");
          setLoading(false);
          return;
        }
      } else {
        toast({ title: "店舗が見つかりません", variant: "destructive" });
        setLoading(false);
        return;
      }
    }

    if (!resolvedShopId) { setLoading(false); return; }

    const [shopRes, seatsRes, resRes] = await Promise.all([
      supabase.from("shops").select("name").eq("id", resolvedShopId).single(),
      supabase.from("seats").select("*").eq("shop_id", resolvedShopId).eq("is_active", true).order("display_order"),
      supabase.from("reservations").select("*").eq("shop_id", resolvedShopId).eq("reservation_date", todayStr).order("start_time"),
    ]);

    if (shopRes.data) setShopName(shopRes.data.name);
    if (seatsRes.data) setSeats(seatsRes.data as DbSeat[]);
    if (resRes.data) setReservations(resRes.data as Reservation[]);
    setLoading(false);
  }, [todayStr, navigate, toast]);

  useEffect(() => { init(); }, [init]);

  const refreshReservations = useCallback(async () => {
    if (!shopId) return;
    const { data } = await supabase.from("reservations").select("*")
      .eq("shop_id", shopId).eq("reservation_date", todayStr).order("start_time");
    if (data) setReservations(data as Reservation[]);
    setLiveMinutes(getJSTMinutes());
  }, [shopId, todayStr]);

  // Auto-refresh in NOW mode every 60s
  const refreshRef = useRef(refreshReservations);
  refreshRef.current = refreshReservations;
  useEffect(() => {
    if (!isNowMode || !shopId) return;
    const iv = setInterval(() => refreshRef.current(), 60000);
    return () => clearInterval(iv);
  }, [isNowMode, shopId]);

  /* ── remaining minutes helper ──────────────── */
  const getRemainingMinutes = useCallback((reservation: Reservation): number => {
    const endMin = timeToMinutes(reservation.end_time);
    return Math.max(0, endMin - liveMinutes);
  }, [liveMinutes]);

  const formatRemaining = (mins: number) => {
    if (mins <= 0) return "終了";
    if (mins < 60) return `残り${mins}分`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m > 0 ? `残り${h}時間${m}分` : `残り${h}時間`;
  };

  /* ── seat status at selected time / now ────── */
  const getSeatStatus = useCallback((seatId: string): { status: SeatDisplayStatus; reservation?: Reservation } => {
    const activeStart = isNowMode ? liveMinutes : selectedTime;
    const activeEnd = isNowMode ? liveMinutes + 1 : selectedTime + 120;

    const matching = reservations.filter(r =>
      r.seat_id === seatId &&
      r.status !== "cancelled" &&
      r.status !== "completed"
    );

    for (const r of matching) {
      const rStart = timeToMinutes(r.start_time);
      const rEnd = timeToMinutes(r.end_time);
      if (rStart < activeEnd && rEnd > activeStart) {
        if (r.status === "checked_in" || r.status === "occupied") return { status: "occupied", reservation: r };
        if (r.status === "no_show") return { status: "unavailable", reservation: r };
        return { status: "reserved", reservation: r };
      }
    }
    return { status: "available" };
  }, [reservations, selectedTime, isNowMode, liveMinutes]);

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

  /* ── walk-in ───────────────────────────────── */
  const handleWalkIn = async (seatId: string) => {
    if (!shopId) return;
    setIsInserting(true);
    const start = nowTimeString();
    const end = computeEndTime(start);

    const payload = {
      shop_id: shopId,
      seat_id: seatId,
      reservation_date: todayStr,
      start_time: start,
      end_time: end,
      party_size: walkInSize,
      animal_icon: "🚶",
      passphrase: "ウォークイン",
      reservation_name: "ウォークイン",
      status: "checked_in",
      source: "walk_in" as string,
    };

    console.log("[walk-in] payload:", payload);
    const { error } = await supabase.from("reservations").insert(payload);
    if (error) {
      toast({ title: "登録に失敗しました", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "ウォークインを登録しました" });
      setWalkInSize(1);
      setIsNowMode(true);
      setLiveMinutes(getJSTMinutes());
      await refreshReservations();
      setSelectedSeatId(seatId);
    }
    setIsInserting(false);
  };

  /* ── release seat ──────────────────────────── */
  const releaseSeat = async (reservationId: string) => {
    setUpdatingId(reservationId);
    const { error } = await supabase.from("reservations").update({ status: "completed" }).eq("id", reservationId);
    if (error) {
      toast({ title: "解放に失敗しました", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "座席を解放しました" });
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
            {isNowMode && (
              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-100 border border-red-300 text-red-700 text-xs font-bold animate-pulse">
                <Radio className="w-3 h-3" />
                LIVE {formatTime(liveMinutes)}
              </span>
            )}
            <Button variant="ghost" size="sm" onClick={refreshReservations} className="gap-1.5 text-xs">
              <RefreshCw className="w-3.5 h-3.5" /> 更新
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-1.5 text-xs text-muted-foreground">
              <LogOut className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Tab switcher */}
      <div className="max-w-6xl mx-auto w-full px-4 pt-3">
        <div className="flex gap-1.5 bg-muted/50 rounded-xl p-1 overflow-x-auto">
          {([
            { id: "seats" as const, label: "座席管理", icon: Store },
            { id: "capture" as const, label: "Camera", icon: Camera },
            { id: "devices" as const, label: "Devices", icon: Smartphone },
            { id: "gallery" as const, label: "Gallery", icon: Image },
          ]).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-sm font-bold transition-all whitespace-nowrap ${
                activeTab === id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="w-4 h-4" /> {label}
            </button>
          ))}
        </div>
      </div>

      {/* Shop selector for unlinked admins */}
      {!shopId && availableShops.length > 1 && (
        <div className="max-w-6xl mx-auto w-full px-4 py-8">
          <div className="bg-card rounded-xl border border-border p-6 space-y-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-yellow-500" />
              <h2 className="text-sm font-black text-foreground">Select Shop</h2>
            </div>
            <p className="text-xs text-muted-foreground">Your account is not linked to a specific shop. Please select one to continue.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {availableShops.map((shop) => (
                <button
                  key={shop.id}
                  onClick={async () => {
                    setShopId(shop.id);
                    console.log("[admin] Selected shop:", shop.name, shop.id);
                    // Re-init with selected shop
                    const [shopRes, seatsRes, resRes] = await Promise.all([
                      supabase.from("shops").select("name").eq("id", shop.id).single(),
                      supabase.from("seats").select("*").eq("shop_id", shop.id).eq("is_active", true).order("display_order"),
                      supabase.from("reservations").select("*").eq("shop_id", shop.id).eq("reservation_date", todayStr).order("start_time"),
                    ]);
                    if (shopRes.data) setShopName(shopRes.data.name);
                    if (seatsRes.data) setSeats(seatsRes.data as DbSeat[]);
                    if (resRes.data) setReservations(resRes.data as Reservation[]);
                  }}
                  className="flex items-center gap-3 p-4 rounded-xl border border-border bg-background hover:bg-accent transition-colors text-left"
                >
                  <Store className="w-5 h-5 text-primary" />
                  <span className="text-sm font-bold text-foreground">{shop.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === "capture" ? (
        <div className="max-w-6xl mx-auto w-full flex-1 px-4 py-4">
          <CameraCapturePage shopId={shopId || ""} shopName={shopName || "Shop"} />
        </div>
      ) : activeTab === "devices" ? (
        <div className="max-w-6xl mx-auto w-full flex-1 px-4 py-4">
          <CameraDeviceManager shopId={shopId || ""} />
        </div>
      ) : activeTab === "gallery" ? (
        <div className="max-w-6xl mx-auto w-full flex-1 px-4 py-4">
          <CaptureGallery shopId={shopId || ""} />
        </div>
      ) : (
      <div className="max-w-6xl mx-auto w-full flex-1 flex flex-col px-4 py-4 gap-3">
        {/* Stats bar */}
        <div className="flex gap-2 flex-wrap">
          {[
            { label: "空席", count: stats.available, dot: "bg-green-400", text: "text-green-700", bg: "bg-green-50 border-green-200" },
            { label: "予約", count: stats.reserved, dot: "bg-yellow-400", text: "text-yellow-700", bg: "bg-yellow-50 border-yellow-200" },
            { label: "使用中", count: stats.occupied, dot: "bg-red-400", text: "text-red-700", bg: "bg-red-50 border-red-200" },
            { label: "不可", count: stats.unavailable, dot: "bg-muted-foreground/40", text: "text-muted-foreground", bg: "bg-muted border-border" },
          ].map(s => (
            <div key={s.label} className={`flex items-center gap-2 px-3 py-2 rounded-xl border ${s.bg}`}>
              <div className={`w-3 h-3 rounded-full ${s.dot}`} />
              <span className={`text-xs font-bold ${s.text}`}>{s.label} {s.count}</span>
            </div>
          ))}
        </div>

        {/* Time selector */}
        <div className="bg-card rounded-xl border border-border p-3">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs font-bold text-muted-foreground">表示モード</span>
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {/* NOW button */}
            <button
              onClick={() => { setIsNowMode(true); setLiveMinutes(getJSTMinutes()); }}
              className={`
                relative flex-shrink-0 px-5 py-3 rounded-xl text-sm font-black transition-all min-w-[90px]
                ${isNowMode
                  ? "bg-red-500 text-white shadow-lg shadow-red-500/30 ring-2 ring-red-300"
                  : "bg-muted/50 text-foreground hover:bg-red-50 hover:text-red-600"
                }
              `}
            >
              <span className="flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5" />
                NOW
              </span>
              {isNowMode && (
                <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-white border-2 border-red-500 animate-pulse" />
              )}
            </button>

            <div className="w-px bg-border mx-1 flex-shrink-0" />

            {timeSlots.map(slot => {
              const isCurrentSlot = liveMinutes >= slot && liveMinutes < slot + 30;
              const isSelected = !isNowMode && selectedTime === slot;
              return (
                <button
                  key={slot}
                  onClick={() => { setSelectedTime(slot); setIsNowMode(false); }}
                  className={`
                    relative flex-shrink-0 px-4 py-3 rounded-xl text-sm font-bold transition-all min-w-[60px]
                    ${isSelected
                      ? "bg-primary text-primary-foreground shadow-md"
                      : "bg-muted/50 text-foreground hover:bg-muted"
                    }
                  `}
                >
                  {formatTime(slot)}
                  {isCurrentSlot && (
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-red-500 border-2 border-card" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main area: seat map + detail panel */}
        <div className="flex-1 flex gap-4 min-h-0">
          {/* Seat map */}
          <div className={`flex-1 rounded-xl border-2 p-4 relative overflow-hidden transition-colors ${
            isNowMode ? "bg-card border-red-200" : "bg-card border-border"
          }`}>
            <div className="absolute top-3 left-4 flex items-center gap-2">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                フロアマップ
              </span>
              {isNowMode ? (
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-bold">
                  <Radio className="w-2.5 h-2.5" /> LIVE {formatTime(liveMinutes)}
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full bg-muted text-muted-foreground text-[10px] font-bold">
                  {formatTime(selectedTime)}〜{formatTime(selectedTime + 120)}
                </span>
              )}
            </div>

            <div className="relative w-full mt-7" style={{ paddingBottom: "68%" }}>
              {seats.map(seat => {
                const pos = positions[seat.id];
                if (!pos) return null;
                const { status, reservation } = getSeatStatus(seat.id);
                const isSelected = selectedSeatId === seat.id;
                const isOccupied = status === "occupied";
                const remaining = reservation && isOccupied ? getRemainingMinutes(reservation) : null;

                return (
                  <button
                    key={seat.id}
                    onClick={() => setSelectedSeatId(seat.id === selectedSeatId ? null : seat.id)}
                    className={`
                      absolute rounded-xl border-2 transition-all duration-200 flex flex-col items-center justify-center gap-0.5
                      ${seatStatusColor[status]}
                      ${isOccupied && isNowMode ? "animate-pulse" : ""}
                      ${isSelected ? "ring-4 ring-primary/50 scale-105 z-10 shadow-lg" : "hover:shadow-md"}
                    `}
                    style={{
                      left: `${pos.x}%`,
                      top: `${pos.y}%`,
                      width: `${pos.w}%`,
                      height: `${pos.h}%`,
                      animationDuration: isOccupied ? "3s" : undefined,
                    }}
                  >
                    <span className="text-[10px] font-black leading-tight truncate w-full px-1">{seat.seat_name}</span>
                    {isOccupied && remaining !== null && isNowMode ? (
                      <span className="text-[8px] font-black">
                        {remaining <= 0 ? "超過" : `${remaining}分`}
                      </span>
                    ) : (
                      <span className="text-[8px] font-bold opacity-60 flex items-center gap-0.5">
                        <Users className="w-2 h-2" />{seat.capacity}
                      </span>
                    )}
                    {reservation && (
                      <span className="text-xs leading-none">{reservation.animal_icon}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Detail panel */}
          <div className="w-80 flex-shrink-0">
            {selectedSeatId && selectedSeat && selectedSeatInfo ? (
              <div className="bg-card rounded-xl border border-border p-5 space-y-4 sticky top-20">
                {/* Header */}
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-black text-foreground">{selectedSeat.seat_name}</h3>
                  <button onClick={() => setSelectedSeatId(null)} className="p-2 rounded-lg hover:bg-muted">
                    <X className="w-4 h-4 text-muted-foreground" />
                  </button>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`px-3 py-1.5 rounded-lg text-xs font-bold ${seatStatusColor[selectedSeatInfo.status]}`}>
                    {seatStatusLabel[selectedSeatInfo.status]}
                  </span>
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Users className="w-3 h-3" />{selectedSeat.capacity}名
                  </span>
                </div>

                {selectedSeatInfo.reservation ? (
                  <div className="space-y-4">
                    {/* Remaining time — prominent */}
                    {(selectedSeatInfo.status === "occupied") && (
                      <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
                        <p className="text-2xl font-black text-red-600">
                          {formatRemaining(getRemainingMinutes(selectedSeatInfo.reservation))}
                        </p>
                        <p className="text-[10px] text-red-500 mt-1">
                          {selectedSeatInfo.reservation.start_time?.slice(0, 5)} 〜 {selectedSeatInfo.reservation.end_time?.slice(0, 5)}
                        </p>
                      </div>
                    )}

                    {/* Reservation details */}
                    <div className="bg-muted/50 rounded-xl p-4 space-y-2">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">{selectedSeatInfo.reservation.animal_icon}</span>
                        <div>
                          <p className="text-sm font-black text-foreground">
                            {selectedSeatInfo.reservation.reservation_name || "名前なし"}
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            合言葉: {selectedSeatInfo.reservation.passphrase}
                          </p>
                        </div>
                      </div>
                      {selectedSeatInfo.status !== "occupied" && (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          {selectedSeatInfo.reservation.start_time?.slice(0, 5)} 〜 {selectedSeatInfo.reservation.end_time?.slice(0, 5)}
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Users className="w-3 h-3" />
                        {selectedSeatInfo.reservation.party_size}名
                      </div>
                      {selectedSeatInfo.reservation.source === "walk_in" && (
                        <span className="inline-block px-2 py-0.5 rounded text-[9px] font-bold bg-blue-100 text-blue-700">
                          ウォークイン
                        </span>
                      )}
                    </div>

                    {/* Actions — large touch targets */}
                    <div className="space-y-2">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">アクション</p>

                      {(selectedSeatInfo.status === "occupied" || selectedSeatInfo.status === "reserved") && (
                        <button
                          onClick={() => releaseSeat(selectedSeatInfo.reservation!.id)}
                          disabled={updatingId === selectedSeatInfo.reservation!.id}
                          className="w-full flex items-center gap-3 px-4 py-4 rounded-xl border-2 text-sm font-bold transition-colors disabled:opacity-50 text-blue-600 border-blue-200 bg-blue-50 active:bg-blue-100"
                        >
                          {updatingId === selectedSeatInfo.reservation!.id ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                          ) : (
                            <Unlock className="w-5 h-5" />
                          )}
                          座席を解放する
                        </button>
                      )}

                      {selectedSeatInfo.reservation.status === "confirmed" && (
                        <button
                          onClick={() => updateStatus(selectedSeatInfo.reservation!.id, "checked_in")}
                          disabled={updatingId === selectedSeatInfo.reservation!.id}
                          className="w-full flex items-center gap-3 px-4 py-4 rounded-xl border-2 text-sm font-bold transition-colors disabled:opacity-50 text-green-600 border-green-200 bg-green-50 active:bg-green-100"
                        >
                          {updatingId === selectedSeatInfo.reservation!.id ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                          ) : (
                            <CheckCircle className="w-5 h-5" />
                          )}
                          来店済にする
                        </button>
                      )}

                      {selectedSeatInfo.reservation.status !== "cancelled" && selectedSeatInfo.reservation.status !== "completed" && (
                        <button
                          onClick={() => updateStatus(selectedSeatInfo.reservation!.id, "cancelled")}
                          disabled={updatingId === selectedSeatInfo.reservation!.id}
                          className="w-full flex items-center gap-3 px-4 py-4 rounded-xl border-2 text-sm font-bold transition-colors disabled:opacity-50 text-red-500 border-red-200 bg-red-50 active:bg-red-100"
                        >
                          {updatingId === selectedSeatInfo.reservation!.id ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                          ) : (
                            <XCircle className="w-5 h-5" />
                          )}
                          キャンセル
                        </button>
                      )}

                      {selectedSeatInfo.reservation.status === "confirmed" && (
                        <button
                          onClick={() => updateStatus(selectedSeatInfo.reservation!.id, "no_show")}
                          disabled={updatingId === selectedSeatInfo.reservation!.id}
                          className="w-full flex items-center gap-3 px-4 py-4 rounded-xl border-2 text-sm font-bold transition-colors disabled:opacity-50 text-amber-600 border-amber-200 bg-amber-50 active:bg-amber-100"
                        >
                          {updatingId === selectedSeatInfo.reservation!.id ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                          ) : (
                            <AlertTriangle className="w-5 h-5" />
                          )}
                          不来店
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  /* Available seat — walk-in */
                  <div className="space-y-4">
                    <div className="bg-green-50 rounded-xl p-4 text-center border border-green-200">
                      <p className="text-sm font-bold text-green-700">空席です</p>
                      <p className="text-[10px] text-green-600 mt-1">
                        {isNowMode ? `現在 ${formatTime(liveMinutes)}` : `${formatTime(selectedTime)} 〜 ${formatTime(selectedTime + 120)}`}
                      </p>
                    </div>

                    <div className="space-y-3">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">ウォークイン登録</p>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-foreground">人数:</span>
                        <div className="flex gap-1.5">
                          {[1, 2, 3, 4].map(n => (
                            <button
                              key={n}
                              onClick={() => setWalkInSize(n)}
                              className={`
                                w-12 h-12 rounded-xl text-base font-bold transition-all
                                ${walkInSize === n
                                  ? "bg-primary text-primary-foreground shadow-md"
                                  : "bg-muted text-foreground hover:bg-muted/80"
                                }
                              `}
                            >
                              {n}
                            </button>
                          ))}
                        </div>
                      </div>
                      <button
                        onClick={() => handleWalkIn(selectedSeatId)}
                        disabled={isInserting}
                        className="w-full flex items-center justify-center gap-2 px-4 py-4 rounded-xl bg-primary text-primary-foreground text-sm font-black transition-all hover:opacity-90 disabled:opacity-50 shadow-md active:scale-95"
                      >
                        {isInserting ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          <UserPlus className="w-5 h-5" />
                        )}
                        この座席に案内する
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-card rounded-xl border border-border p-8 text-center">
                <div className="text-4xl mb-3">🪑</div>
                <p className="text-sm font-bold text-muted-foreground">座席をタップして</p>
                <p className="text-sm font-bold text-muted-foreground">詳細を表示</p>
              </div>
            )}
          </div>
        </div>
      </div>
      )}
    </div>
  );
};

export default AdminDashboard;
