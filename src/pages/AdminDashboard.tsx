import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import {
  Loader2, LogOut, RefreshCw, Store, Clock, Users,
  CheckCircle, XCircle, AlertTriangle, X, UserPlus, Unlock, Radio, Camera, Smartphone, Image,
  ChevronRight, Lightbulb, FileText, GripVertical
} from "lucide-react";
import CameraCapturePage from "@/components/CameraCapturePage";
import CameraDeviceManager from "@/components/CameraDeviceManager";
import CaptureGallery from "@/components/CaptureGallery";
import { useIsMobile } from "@/hooks/use-mobile";
import AdminSubmissionReview from "@/components/AdminSubmissionReview";
import { SeatLayoutEditorWithAuth } from "@/components/SeatLayoutEditor";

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

const generateLaterSlots = (openTime?: string, closeTime?: string) => {
  const startMin = openTime ? timeToMinutes(openTime) : 11 * 60;
  const endMin = closeTime ? timeToMinutes(closeTime) : 23 * 60;
  const slots: number[] = [];
  for (let m = startMin; m <= endMin; m += 30) slots.push(m);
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
  const isMobile = useIsMobile();
  const [loading, setLoading] = useState(true);
  const [shopName, setShopName] = useState("");
  const [shopId, setShopId] = useState<string | null>(null);
  const [adminUserId, setAdminUserId] = useState<string | null>(null);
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
  const [activeTab, setActiveTab] = useState<"seats" | "capture" | "devices" | "gallery" | "submissions">("seats");
  const [availableShops, setAvailableShops] = useState<{ id: string; name: string }[]>([]);
  const [lastSynced, setLastSynced] = useState<string>(nowTimeString());
  const [statusFilter, setStatusFilter] = useState<Set<SeatDisplayStatus>>(new Set(["available", "reserved", "occupied", "unavailable"]));
  const [showLayoutEditor, setShowLayoutEditor] = useState(false);
  const [accessDenied, setAccessDenied] = useState(false);
  const [viewMode, setViewMode] = useState<"layout" | "timetable">("layout");
  const [shopOpenTime, setShopOpenTime] = useState<string | undefined>();
  const [shopCloseTime, setShopCloseTime] = useState<string | undefined>();

  const today = getJSTDate();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const todayLabel = `${today.getMonth() + 1}/${today.getDate()} (${DAY_NAMES[today.getDay()]})`;

  const timeSlots = useMemo(() => generateTimeSlots(), []);
  const laterSlots = useMemo(() => generateLaterSlots(shopOpenTime, shopCloseTime), [shopOpenTime, shopCloseTime]);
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
    setAdminUserId(user.id);

    // Route protection: check shop_admins linkage
    const { data: adminData } = await supabase
      .from("shop_admins").select("shop_id").eq("user_id", user.id).maybeSingle();

    if (!adminData?.shop_id) {
      // User is not a shop admin — deny access
      setAccessDenied(true);
      setLoading(false);
      return;
    }

    const resolvedShopId = adminData.shop_id;
    setShopId(resolvedShopId);

    const [shopRes, seatsRes, resRes] = await Promise.all([
      supabase.from("shops").select("name, open_time, close_time").eq("id", resolvedShopId).single(),
      supabase.from("seats").select("*").eq("shop_id", resolvedShopId).eq("is_active", true).order("display_order"),
      supabase.from("reservations").select("*").eq("shop_id", resolvedShopId).eq("reservation_date", todayStr).order("start_time"),
    ]);

    if (shopRes.data) {
      setShopName(shopRes.data.name);
      setShopOpenTime(shopRes.data.open_time || undefined);
      setShopCloseTime(shopRes.data.close_time || undefined);
    }
    if (seatsRes.data) setSeats(seatsRes.data as DbSeat[]);
    if (resRes.data) setReservations(resRes.data as Reservation[]);
    setLastSynced(nowTimeString());
    setLoading(false);
  }, [todayStr, navigate, toast]);

  useEffect(() => { init(); }, [init]);

  const refreshReservations = useCallback(async () => {
    if (!shopId) return;
    const { data } = await supabase.from("reservations").select("*")
      .eq("shop_id", shopId).eq("reservation_date", todayStr).order("start_time");
    if (data) setReservations(data as Reservation[]);
    setLiveMinutes(getJSTMinutes());
    setLastSynced(nowTimeString());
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

  /* ── toggle status filter ──────────────────── */
  const toggleFilter = (status: SeatDisplayStatus) => {
    setStatusFilter(prev => {
      const next = new Set(prev);
      if (next.has(status)) {
        next.delete(status);
      } else {
        next.add(status);
      }
      return next;
    });
  };

  /* ── filtered seats for map ────────────────── */
  const filteredSeats = useMemo(() => {
    return seats.filter(s => {
      const { status } = getSeatStatus(s.id);
      return statusFilter.has(status);
    });
  }, [seats, getSeatStatus, statusFilter]);

  /* ── smart seat suggestions ────────────────── */
  const suggestedSeats = useMemo(() => {
    if (walkInSize < 1) return [];
    return seats
      .filter(s => {
        const { status } = getSeatStatus(s.id);
        return status === "available" && s.capacity >= walkInSize;
      })
      .sort((a, b) => a.capacity - b.capacity)
      .slice(0, 3);
  }, [seats, getSeatStatus, walkInSize]);

  /* ── upcoming reservations ─────────────────── */
  const upcomingReservations = useMemo(() => {
    const now = liveMinutes;
    return reservations
      .filter(r => {
        const rStart = timeToMinutes(r.start_time);
        return r.status === "confirmed" && rStart >= now;
      })
      .sort((a, b) => timeToMinutes(a.start_time) - timeToMinutes(b.start_time))
      .slice(0, 10);
  }, [reservations, liveMinutes]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (accessDenied) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="text-center space-y-4 max-w-sm">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-destructive/10 flex items-center justify-center">
            <XCircle className="w-8 h-8 text-destructive" />
          </div>
          <h1 className="text-xl font-black text-foreground">アクセス権限がありません</h1>
          <p className="text-sm text-muted-foreground">このアカウントには店舗管理画面へのアクセス権限がありません。</p>
          <div className="flex flex-col gap-2">
            <Button onClick={() => navigate("/")} className="w-full font-bold">ホームに戻る</Button>
            <Button variant="outline" onClick={async () => { await supabase.auth.signOut(); navigate("/admin/login"); }} className="w-full font-bold">
              別のアカウントでログイン
            </Button>
          </div>
        </div>
      </div>
    );
  }

  /* ── Seat Detail Panel (shared between mobile & desktop) ── */
  const renderSeatDetail = () => {
    if (!selectedSeatId || !selectedSeat || !selectedSeatInfo) {
      return (
        <div className="bg-card rounded-xl border border-border p-8 text-center">
          <div className="text-4xl mb-3">🪑</div>
          <p className="text-sm font-bold text-muted-foreground">座席をタップして</p>
          <p className="text-sm font-bold text-muted-foreground">詳細を表示</p>
        </div>
      );
    }

    return (
      <div className="bg-card rounded-xl border border-border p-4 md:p-5 space-y-4">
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
          <span className="text-xs text-muted-foreground">
            {isNowMode ? `現在 ${formatTime(liveMinutes)}` : `${formatTime(selectedTime)}`}
          </span>
        </div>

        {selectedSeatInfo.reservation ? (
          <div className="space-y-4">
            {/* Remaining time */}
            {selectedSeatInfo.status === "occupied" && (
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
          </div>
        ) : (
          /* Available seat — walk-in (inline for desktop, bottom bar for mobile) */
          !isMobile && (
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
                        className={`w-12 h-12 rounded-xl text-base font-bold transition-all ${
                          walkInSize === n
                            ? "bg-primary text-primary-foreground shadow-md"
                            : "bg-muted text-foreground hover:bg-muted/80"
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
                {/* Smart suggestion */}
                {suggestedSeats.length > 0 && (
                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-3">
                    <div className="flex items-center gap-1.5 mb-2">
                      <Lightbulb className="w-3.5 h-3.5 text-blue-600" />
                      <span className="text-[10px] font-bold text-blue-700">おすすめ座席</span>
                    </div>
                    <div className="flex gap-1.5 flex-wrap">
                      {suggestedSeats.map(s => (
                        <button
                          key={s.id}
                          onClick={() => setSelectedSeatId(s.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                            selectedSeatId === s.id
                              ? "bg-blue-600 text-white border-blue-600"
                              : "bg-white text-blue-700 border-blue-300 hover:bg-blue-100"
                          }`}
                        >
                          {s.seat_name} ({s.capacity}名)
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <button
                  onClick={() => handleWalkIn(selectedSeatId)}
                  disabled={isInserting}
                  className="w-full flex items-center justify-center gap-2 px-4 py-4 rounded-xl bg-primary text-primary-foreground text-sm font-black transition-all hover:opacity-90 disabled:opacity-50 shadow-md active:scale-95"
                >
                  {isInserting ? <Loader2 className="w-5 h-5 animate-spin" /> : <UserPlus className="w-5 h-5" />}
                  この座席に案内する
                </button>
              </div>
            </div>
          )
        )}
      </div>
    );
  };

  /* ── Action buttons (shared) ──────────────── */
  const renderActions = () => {
    if (!selectedSeatId || !selectedSeatInfo) return null;

    if (selectedSeatInfo.reservation) {
      return (
        <div className="space-y-2">
          {(selectedSeatInfo.status === "occupied" || selectedSeatInfo.status === "reserved") && (
            <button
              onClick={() => releaseSeat(selectedSeatInfo.reservation!.id)}
              disabled={updatingId === selectedSeatInfo.reservation!.id}
              className="w-full flex items-center gap-3 px-4 py-4 rounded-xl border-2 text-sm font-bold transition-colors disabled:opacity-50 text-blue-600 border-blue-200 bg-blue-50 active:bg-blue-100"
            >
              {updatingId === selectedSeatInfo.reservation!.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <Unlock className="w-5 h-5" />}
              座席を解放する
            </button>
          )}

          {selectedSeatInfo.reservation.status === "confirmed" && (
            <button
              onClick={() => updateStatus(selectedSeatInfo.reservation!.id, "checked_in")}
              disabled={updatingId === selectedSeatInfo.reservation!.id}
              className="w-full flex items-center gap-3 px-4 py-4 rounded-xl border-2 text-sm font-bold transition-colors disabled:opacity-50 text-green-600 border-green-200 bg-green-50 active:bg-green-100"
            >
              {updatingId === selectedSeatInfo.reservation!.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle className="w-5 h-5" />}
              来店済にする
            </button>
          )}

          {selectedSeatInfo.reservation.status !== "cancelled" && selectedSeatInfo.reservation.status !== "completed" && (
            <button
              onClick={() => updateStatus(selectedSeatInfo.reservation!.id, "cancelled")}
              disabled={updatingId === selectedSeatInfo.reservation!.id}
              className="w-full flex items-center gap-3 px-4 py-4 rounded-xl border-2 text-sm font-bold transition-colors disabled:opacity-50 text-red-500 border-red-200 bg-red-50 active:bg-red-100"
            >
              {updatingId === selectedSeatInfo.reservation!.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <XCircle className="w-5 h-5" />}
              キャンセル
            </button>
          )}

          {selectedSeatInfo.reservation.status === "confirmed" && (
            <button
              onClick={() => updateStatus(selectedSeatInfo.reservation!.id, "no_show")}
              disabled={updatingId === selectedSeatInfo.reservation!.id}
              className="w-full flex items-center gap-3 px-4 py-4 rounded-xl border-2 text-sm font-bold transition-colors disabled:opacity-50 text-amber-600 border-amber-200 bg-amber-50 active:bg-amber-100"
            >
              {updatingId === selectedSeatInfo.reservation!.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <AlertTriangle className="w-5 h-5" />}
              不来店
            </button>
          )}
        </div>
      );
    }

    return null;
  };

  /* ── Upcoming Reservations List ─────────────── */
  const renderUpcomingReservations = () => {
    if (upcomingReservations.length === 0) return null;
    return (
      <div className="bg-card rounded-xl border border-border p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-muted-foreground" />
          <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">本日の予約</span>
          <span className="ml-auto text-xs text-muted-foreground">{upcomingReservations.length}件</span>
        </div>
        <div className="space-y-2">
          {upcomingReservations.map(r => {
            const seatForRes = seats.find(s => s.id === r.seat_id);
            return (
              <button
                key={r.id}
                onClick={() => {
                  if (r.seat_id) setSelectedSeatId(r.seat_id);
                }}
                className="w-full flex items-center gap-3 p-3 rounded-xl border border-border bg-background hover:bg-accent transition-colors text-left"
              >
                <span className="text-2xl">{r.animal_icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-foreground truncate">
                    {r.reservation_name || "名前なし"}
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    {r.start_time?.slice(0, 5)} 〜 {r.end_time?.slice(0, 5)} ・ {r.party_size}名
                    {seatForRes && ` ・ ${seatForRes.seat_name}`}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              </button>
            );
          })}
        </div>
      </div>
    );
  };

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
              <div className="flex items-center gap-2">
                <p className="text-[10px] text-muted-foreground">📅 {todayLabel}</p>
                <span className="text-[9px] text-muted-foreground/70">Last synced: {lastSynced}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {isNowMode && (
              <span className="flex items-center gap-1 px-2 md:px-3 py-1.5 rounded-full bg-red-100 border border-red-300 text-red-700 text-[10px] md:text-xs font-bold animate-pulse">
                <Radio className="w-3 h-3" />
                LIVE {formatTime(liveMinutes)}
              </span>
            )}
            <Button variant="ghost" size="sm" onClick={refreshReservations} className="gap-1 text-xs px-2">
              <RefreshCw className="w-3.5 h-3.5" />
              {!isMobile && "更新"}
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-1 text-xs text-muted-foreground px-2">
              <LogOut className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Fixed Bottom Tab Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border shadow-[0_-2px_10px_rgba(0,0,0,0.08)]">
        <div className="max-w-6xl mx-auto flex items-center justify-around h-14">
          {([
            { id: "seats" as const, label: "座席管理", icon: Store },
            { id: "capture" as const, label: "Camera", icon: Camera },
            { id: "devices" as const, label: "Devices", icon: Smartphone },
            { id: "gallery" as const, label: "Gallery", icon: Image },
            { id: "submissions" as const, label: "投稿審査", icon: FileText },
          ]).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-lg transition-all ${
                activeTab === id ? "text-primary" : "text-muted-foreground"
              }`}
            >
              <Icon className={`w-5 h-5 ${activeTab === id ? "text-primary" : ""}`} />
              <span className="text-[9px] font-bold">{label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Seat Layout Editor */}
      {shopId && (
        <SeatLayoutEditorWithAuth
          shopId={shopId}
          open={showLayoutEditor}
          onOpenChange={setShowLayoutEditor}
          onSaved={async () => {
            if (!shopId) return;
            const { data } = await supabase.from("seats").select("*").eq("shop_id", shopId).eq("is_active", true).order("display_order");
            if (data) setSeats(data as DbSeat[]);
          }}
        />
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
      ) : activeTab === "submissions" ? (
        <div className="max-w-6xl mx-auto w-full flex-1 px-4 py-4">
          <h2 className="text-lg font-black text-foreground mb-4">コントリビューター投稿審査</h2>
          <AdminSubmissionReview adminUserId={adminUserId || ""} />
        </div>
      ) : (
      <div className={`max-w-6xl mx-auto w-full flex-1 flex flex-col px-4 py-4 gap-3 pb-20 ${selectedSeatId && isMobile ? "pb-64" : ""}`}>

        {/* Top action buttons */}
        <div className="flex items-center justify-between gap-2">
          <Button
            variant="outline"
            onClick={() => setViewMode(viewMode === "layout" ? "timetable" : "layout")}
            className="gap-2 text-xs font-bold"
            size="sm"
          >
            <Clock className="w-4 h-4" />
            {viewMode === "layout" ? "タイムテーブル表示" : "レイアウト表示"}
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowLayoutEditor(true)}
            className="gap-2 text-xs font-bold"
            size="sm"
          >
            <GripVertical className="w-4 h-4" /> 座席レイアウトを編集
          </Button>
        </div>

        {/* ── 2. TIME SELECTOR: LATER / NOW ──────────── */}
        <div className="bg-card rounded-xl border border-border p-3">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs font-bold text-muted-foreground">表示モード</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => { setIsNowMode(false); }}
              className={`
                relative flex-1 px-5 py-3 rounded-xl text-sm font-black transition-all
                ${!isNowMode
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "bg-muted/50 text-foreground hover:bg-primary/10 hover:text-primary"
                }
              `}
            >
              LATER
            </button>

            <button
              onClick={() => { setIsNowMode(true); setLiveMinutes(getJSTMinutes()); }}
              className={`
                relative flex-1 px-5 py-3 rounded-xl text-sm font-black transition-all
                ${isNowMode
                  ? "bg-red-500 text-white shadow-lg shadow-red-500/30 ring-2 ring-red-300"
                  : "bg-muted/50 text-foreground hover:bg-red-50 hover:text-red-600"
                }
              `}
            >
              <span className="flex items-center justify-center gap-1.5">
                <Radio className="w-3.5 h-3.5" />
                NOW
              </span>
              {isNowMode && (
                <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-white border-2 border-red-500 animate-pulse" />
              )}
            </button>
          </div>

          {/* LATER time slots */}
          {!isNowMode && (
            <div className="flex gap-1.5 overflow-x-auto pb-1 mt-3 scrollbar-none">
              {laterSlots.map(slot => {
                const isCurrentSlot = liveMinutes >= slot && liveMinutes < slot + 30;
                const isSelected = selectedTime === slot;
                return (
                  <button
                    key={slot}
                    onClick={() => setSelectedTime(slot)}
                    className={`
                      relative flex-shrink-0 px-3 md:px-4 py-2.5 rounded-xl text-sm font-bold transition-all min-w-[56px]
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
          )}
        </div>

        {/* ── 3. STATUS FILTER BOXES ─────────────────── */}
        <div className="grid grid-cols-4 gap-2">
          {([
            { key: "available" as SeatDisplayStatus, label: "空席", count: stats.available, dot: "bg-green-400", text: "text-green-700", bg: "bg-green-50 border-green-200", activeBg: "bg-green-200 border-green-500" },
            { key: "reserved" as SeatDisplayStatus, label: "予約", count: stats.reserved, dot: "bg-yellow-400", text: "text-yellow-700", bg: "bg-yellow-50 border-yellow-200", activeBg: "bg-yellow-200 border-yellow-500" },
            { key: "occupied" as SeatDisplayStatus, label: "使用中", count: stats.occupied, dot: "bg-red-400", text: "text-red-700", bg: "bg-red-50 border-red-200", activeBg: "bg-red-200 border-red-500" },
            { key: "unavailable" as SeatDisplayStatus, label: "不可", count: stats.unavailable, dot: "bg-gray-400", text: "text-muted-foreground", bg: "bg-muted border-border", activeBg: "bg-muted border-foreground" },
          ]).map(s => {
            const isActive = statusFilter.has(s.key);
            return (
              <button
                key={s.key}
                onClick={() => toggleFilter(s.key)}
                className={`flex flex-col items-center gap-1 px-2 py-3 rounded-xl border-2 transition-all active:scale-95 ${
                  isActive ? s.activeBg : "bg-muted/30 border-border opacity-40"
                }`}
              >
                <div className={`w-3 h-3 rounded-full ${s.dot}`} />
                <span className={`text-lg font-black ${s.text}`}>{s.count}</span>
                <span className={`text-[10px] font-bold ${s.text}`}>{s.label}</span>
              </button>
            );
          })}
        </div>

        {/* ── TIMETABLE VIEW (Tabelog style) ────────── */}
        {viewMode === "timetable" ? (
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <div className="px-3 py-2 border-b border-border bg-muted/30 flex items-center justify-between">
              <span className="text-xs font-bold text-foreground">📅 本日のタイムテーブル</span>
              <span className="text-[10px] text-muted-foreground">{seats.length}席</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse" style={{ minWidth: `${80 + laterSlots.length * 48}px` }}>
                <thead>
                  <tr>
                    <th className="sticky left-0 z-20 bg-card px-3 py-2.5 text-left text-[11px] font-bold text-muted-foreground border-b border-r border-border" style={{ minWidth: "90px" }}>
                      座席名
                    </th>
                    {laterSlots.map((slot, i) => {
                      const isNow = liveMinutes >= slot && liveMinutes < slot + 30;
                      const isHourStart = slot % 60 === 0;
                      return (
                        <th
                          key={slot}
                          className={`px-0 py-2.5 text-center text-[10px] font-bold border-b border-border ${
                            isNow ? "bg-red-50 text-red-600" : isHourStart ? "text-foreground" : "text-muted-foreground/60"
                          }`}
                          style={{ minWidth: "44px", borderLeft: isHourStart ? "2px solid hsl(var(--border))" : "1px solid hsl(var(--border) / 0.4)" }}
                        >
                          {isHourStart ? formatTime(slot) : ":30"}
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {seats.map((seat, seatIdx) => {
                    // Pre-compute which slots are covered by reservations
                    const slotCells: React.ReactNode[] = [];
                    let skipUntil = -1;

                    laterSlots.forEach((slot, slotIdx) => {
                      if (slotIdx < skipUntil) return; // skip cells covered by colspan

                      const matchingRes = reservations.find(r => {
                        if (r.seat_id !== seat.id || r.status === "cancelled" || r.status === "completed") return false;
                        const rStart = timeToMinutes(r.start_time);
                        const rEnd = timeToMinutes(r.end_time);
                        return rStart <= slot && rEnd > slot;
                      });

                      const isHourStart = slot % 60 === 0;

                      if (matchingRes) {
                        const rStart = timeToMinutes(matchingRes.start_time);
                        const rEnd = timeToMinutes(matchingRes.end_time);
                        // Only render at the first slot this reservation covers
                        const firstCoveredIdx = laterSlots.findIndex(s => s >= rStart && s < rEnd);
                        if (slotIdx === firstCoveredIdx || (slotIdx === 0 && rStart < laterSlots[0])) {
                          const endSlotIdx = laterSlots.findIndex(s => s >= rEnd);
                          const span = (endSlotIdx === -1 ? laterSlots.length : endSlotIdx) - slotIdx;
                          skipUntil = slotIdx + span;

                          const isOccupied = matchingRes.status === "checked_in" || matchingRes.status === "occupied";
                          const bgColor = isOccupied ? "hsl(0, 72%, 92%)" : "hsl(45, 85%, 88%)";
                          const textColor = isOccupied ? "hsl(0, 60%, 35%)" : "hsl(35, 60%, 28%)";
                          const borderColor = isOccupied ? "hsl(0, 60%, 75%)" : "hsl(40, 60%, 70%)";

                          slotCells.push(
                            <td
                              key={slot}
                              colSpan={span}
                              className="py-0.5 px-0.5 border-b border-border"
                              style={{ borderLeft: isHourStart ? "2px solid hsl(var(--border))" : "1px solid hsl(var(--border) / 0.4)" }}
                            >
                              <button
                                onClick={() => setSelectedSeatId(seat.id)}
                                className="w-full rounded-md px-1.5 py-1.5 text-left transition-opacity hover:opacity-80"
                                style={{ background: bgColor, border: `1px solid ${borderColor}` }}
                              >
                                <div className="text-[10px] font-bold truncate" style={{ color: textColor }}>
                                  {matchingRes.animal_icon} {matchingRes.reservation_name || "名前なし"}
                                </div>
                                <div className="text-[8px] font-medium" style={{ color: textColor, opacity: 0.7 }}>
                                  {matchingRes.party_size}名 {matchingRes.start_time?.slice(0, 5)}–{matchingRes.end_time?.slice(0, 5)}
                                </div>
                              </button>
                            </td>
                          );
                        }
                        return;
                      }

                      // Empty / available slot
                      slotCells.push(
                        <td
                          key={slot}
                          className="py-0.5 px-0.5 text-center border-b border-border hover:bg-green-50/80 cursor-pointer transition-colors"
                          style={{ borderLeft: isHourStart ? "2px solid hsl(var(--border))" : "1px solid hsl(var(--border) / 0.4)" }}
                          onClick={() => { setSelectedSeatId(seat.id); setSelectedTime(slot); setIsNowMode(false); }}
                        >
                          <span className="text-[10px] text-green-500 font-bold">◯</span>
                        </td>
                      );
                    });

                    return (
                      <tr key={seat.id} className={seatIdx % 2 === 0 ? "" : "bg-muted/20"}>
                        <td className="sticky left-0 z-10 bg-card px-3 py-2 border-r border-b border-border whitespace-nowrap">
                          <div className="text-[11px] font-bold text-foreground">{seat.seat_name}</div>
                          <div className="text-[9px] text-muted-foreground flex items-center gap-0.5">
                            <Users className="w-2.5 h-2.5" />{seat.capacity}名 · {seat.seat_type === "private" ? "個室" : seat.seat_type === "counter" ? "カウンター" : "テーブル"}
                          </div>
                        </td>
                        {slotCells}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="px-3 py-2 border-t border-border bg-muted/20 flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm" style={{ background: "hsl(45, 85%, 88%)", border: "1px solid hsl(40, 60%, 70%)" }} />
                <span className="text-[10px] text-muted-foreground">予約済</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm" style={{ background: "hsl(0, 72%, 92%)", border: "1px solid hsl(0, 60%, 75%)" }} />
                <span className="text-[10px] text-muted-foreground">使用中</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] text-green-500 font-bold">◯</span>
                <span className="text-[10px] text-muted-foreground">空席</span>
              </div>
            </div>
          </div>
        ) : (
        isMobile ? (
          /* ── MOBILE: vertical stack ────────────────── */
          <div className="flex flex-col gap-3">
            {/* 4. FLOOR MAP — full width, scrollable */}
            <div className={`rounded-xl border-2 p-3 relative transition-colors ${
              isNowMode ? "bg-card border-red-200" : "bg-card border-border"
            }`}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">フロアマップ</span>
                {isNowMode ? (
                  <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-bold">
                    <Radio className="w-2.5 h-2.5" /> LIVE
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-muted text-muted-foreground text-[10px] font-bold">
                    {formatTime(selectedTime)}〜{formatTime(selectedTime + 120)}
                  </span>
                )}
              </div>

              <div className="overflow-x-auto">
                <div className="relative w-full" style={{ minHeight: "320px", paddingBottom: "75%" }}>
                  {filteredSeats.map(seat => {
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
                          ${isSelected ? "ring-4 ring-yellow-400 scale-105 z-10 shadow-lg border-yellow-500" : "hover:shadow-md"}
                        `}
                        style={{
                          left: `${pos.x}%`,
                          top: `${pos.y}%`,
                          width: `${Math.max(pos.w, 14)}%`,
                          height: `${Math.max(pos.h, 12)}%`,
                          minWidth: "48px",
                          minHeight: "44px",
                          animationDuration: isOccupied ? "3s" : undefined,
                        }}
                      >
                        <span className="text-[11px] font-black leading-tight truncate w-full px-1">{seat.seat_name}</span>
                        {isOccupied && remaining !== null && isNowMode ? (
                          <span className="text-[9px] font-black">{remaining <= 0 ? "超過" : `${remaining}分`}</span>
                        ) : (
                          <span className="text-[9px] font-bold opacity-60 flex items-center gap-0.5">
                            <Users className="w-2.5 h-2.5" />{seat.capacity}
                          </span>
                        )}
                        {reservation && <span className="text-xs leading-none">{reservation.animal_icon}</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 5. SEAT DETAIL PANEL — below map */}
            {selectedSeatId && selectedSeat && selectedSeatInfo && (
              <div className="space-y-3">
                {renderSeatDetail()}
                {/* Actions inline on mobile */}
                {selectedSeatInfo.reservation && renderActions()}
              </div>
            )}

            {/* Smart seat suggestion for walk-in (mobile) */}
            {selectedSeatId && selectedSeatInfo && !selectedSeatInfo.reservation && (
              <div className="bg-card rounded-xl border border-border p-4 space-y-3">
                <div className="bg-green-50 rounded-xl p-3 text-center border border-green-200">
                  <p className="text-sm font-bold text-green-700">空席です</p>
                </div>
                {suggestedSeats.length > 1 && (
                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-3">
                    <div className="flex items-center gap-1.5 mb-2">
                      <Lightbulb className="w-3.5 h-3.5 text-blue-600" />
                      <span className="text-[10px] font-bold text-blue-700">{walkInSize}名様のおすすめ座席</span>
                    </div>
                    <div className="flex gap-1.5 flex-wrap">
                      {suggestedSeats.map(s => (
                        <button
                          key={s.id}
                          onClick={() => setSelectedSeatId(s.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                            selectedSeatId === s.id
                              ? "bg-blue-600 text-white border-blue-600"
                              : "bg-white text-blue-700 border-blue-300 active:bg-blue-100"
                          }`}
                        >
                          {s.seat_name} ({s.capacity}名)
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 7. RESERVATION LIST */}
            {renderUpcomingReservations()}
          </div>
        ) : (
          /* ── DESKTOP/TABLET: 2-column layout ──────── */
          <div className="flex-1 flex gap-4 min-h-0">
            {/* Seat map */}
            <div className={`flex-1 rounded-xl border-2 p-4 relative overflow-hidden transition-colors ${
              isNowMode ? "bg-card border-red-200" : "bg-card border-border"
            }`}>
              <div className="absolute top-3 left-4 flex items-center gap-2">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">フロアマップ</span>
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
                {filteredSeats.map(seat => {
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
                        <span className="text-[8px] font-black">{remaining <= 0 ? "超過" : `${remaining}分`}</span>
                      ) : (
                        <span className="text-[8px] font-bold opacity-60 flex items-center gap-0.5">
                          <Users className="w-2 h-2" />{seat.capacity}
                        </span>
                      )}
                      {reservation && <span className="text-xs leading-none">{reservation.animal_icon}</span>}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Detail panel — desktop right column */}
            <div className="w-80 flex-shrink-0 space-y-3">
              <div className="sticky top-20 space-y-3">
                {renderSeatDetail()}
                {selectedSeatId && selectedSeatInfo?.reservation && renderActions()}
                {renderUpcomingReservations()}
              </div>
            </div>
          </div>
        )
        )}
      </div>
      )}

      {/* ── 6. MOBILE STICKY BOTTOM ACTION BAR ────── */}
      {isMobile && activeTab === "seats" && selectedSeatId && selectedSeatInfo && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t-2 border-border px-4 py-3 shadow-[0_-4px_20px_rgba(0,0,0,0.1)]">
          {selectedSeatInfo.status === "available" ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-foreground">人数:</span>
                <div className="flex gap-1.5 flex-1">
                  {[1, 2, 3, 4, 5, 6].map(n => (
                    <button
                      key={n}
                      onClick={() => setWalkInSize(n)}
                      className={`flex-1 h-11 rounded-xl text-sm font-bold transition-all ${
                        walkInSize === n
                          ? "bg-primary text-primary-foreground shadow-md"
                          : "bg-muted text-foreground"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
              <button
                onClick={() => handleWalkIn(selectedSeatId)}
                disabled={isInserting}
                className="w-full flex items-center justify-center gap-2 px-4 py-4 rounded-xl bg-primary text-primary-foreground text-base font-black transition-all disabled:opacity-50 shadow-md active:scale-95"
              >
                {isInserting ? <Loader2 className="w-5 h-5 animate-spin" /> : <UserPlus className="w-5 h-5" />}
                この座席に案内する
              </button>
            </div>
          ) : selectedSeatInfo.status === "reserved" && selectedSeatInfo.reservation ? (
            <div className="flex gap-2">
              <button
                onClick={() => updateStatus(selectedSeatInfo.reservation!.id, "checked_in")}
                disabled={updatingId === selectedSeatInfo.reservation!.id}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-4 rounded-xl bg-green-500 text-white text-sm font-black disabled:opacity-50 active:scale-95"
              >
                {updatingId === selectedSeatInfo.reservation!.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle className="w-5 h-5" />}
                来店済
              </button>
              <button
                onClick={() => releaseSeat(selectedSeatInfo.reservation!.id)}
                disabled={updatingId === selectedSeatInfo.reservation!.id}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-4 rounded-xl bg-blue-500 text-white text-sm font-black disabled:opacity-50 active:scale-95"
              >
                <Unlock className="w-5 h-5" />
                解放
              </button>
            </div>
          ) : selectedSeatInfo.status === "occupied" && selectedSeatInfo.reservation ? (
            <button
              onClick={() => releaseSeat(selectedSeatInfo.reservation!.id)}
              disabled={updatingId === selectedSeatInfo.reservation!.id}
              className="w-full flex items-center justify-center gap-2 px-4 py-4 rounded-xl bg-blue-500 text-white text-base font-black disabled:opacity-50 active:scale-95"
            >
              {updatingId === selectedSeatInfo.reservation!.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <Unlock className="w-5 h-5" />}
              座席を解放する
            </button>
          ) : selectedSeatInfo.status === "unavailable" && selectedSeatInfo.reservation ? (
            <button
              onClick={() => releaseSeat(selectedSeatInfo.reservation!.id)}
              disabled={updatingId === selectedSeatInfo.reservation!.id}
              className="w-full flex items-center justify-center gap-2 px-4 py-4 rounded-xl bg-muted text-foreground text-base font-black disabled:opacity-50 active:scale-95"
            >
              <Unlock className="w-5 h-5" />
              座席を有効化
            </button>
          ) : null}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
