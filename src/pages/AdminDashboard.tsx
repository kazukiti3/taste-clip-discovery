import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription
} from "@/components/ui/dialog";
import {
  Loader2, LogOut, RefreshCw, Store, Clock, Users,
  CheckCircle, XCircle, AlertTriangle, X, UserPlus, Unlock, Radio, Camera, Smartphone,
  ChevronRight, ChevronLeft, Lightbulb, FileText, GripVertical, CalendarDays, Settings
} from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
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

const dateToStr = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const dateLabel = (d: Date) =>
  `${d.getMonth() + 1}/${d.getDate()} (${DAY_NAMES[d.getDay()]})`;

const addDays = (d: Date, n: number) => {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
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

const SEAT_TYPE_LABELS: Record<string, string> = {
  counter: "カウンター",
  table: "テーブル",
  private: "個室",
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
  // Multi-seat selection
  const [selectedSeatIds, setSelectedSeatIds] = useState<Set<string>>(new Set());
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [walkInSize, setWalkInSize] = useState(1);
  const [isInserting, setIsInserting] = useState(false);
  const [liveMinutes, setLiveMinutes] = useState(getJSTMinutes);
  const [activeTab, setActiveTab] = useState<"seats" | "capture" | "submissions" | "hours" | "history">("seats");
  const [cameraSubTab, setCameraSubTab] = useState<"camera" | "devices" | "gallery">("camera");
  const [lastSynced, setLastSynced] = useState<string>(nowTimeString());
  const [statusFilter, setStatusFilter] = useState<Set<SeatDisplayStatus>>(new Set(["available", "reserved", "occupied", "unavailable"]));
  const [showLayoutEditor, setShowLayoutEditor] = useState(false);
  const [accessDenied, setAccessDenied] = useState(false);
  const [viewMode, setViewMode] = useState<"layout" | "timetable">("layout");
  const [shopOpenTime, setShopOpenTime] = useState<string | undefined>();
  const [shopCloseTime, setShopCloseTime] = useState<string | undefined>();

  // Date switching
  const [selectedDate, setSelectedDate] = useState<Date>(() => getJSTDate());
  const selectedDateStr = dateToStr(selectedDate);
  const isToday = selectedDateStr === dateToStr(getJSTDate());

  // Business hours modal
  const [showHoursModal, setShowHoursModal] = useState(false);
  const [editOpenTime, setEditOpenTime] = useState("");
  const [editCloseTime, setEditCloseTime] = useState("");
  const [savingHours, setSavingHours] = useState(false);

  // Timetable reservation edit modal
  const [editingReservation, setEditingReservation] = useState<Reservation | null>(null);
  const [editResName, setEditResName] = useState("");
  const [editResStart, setEditResStart] = useState("");
  const [editResEnd, setEditResEnd] = useState("");
  const [editResPartySize, setEditResPartySize] = useState(1);
  const [savingRes, setSavingRes] = useState(false);

  // Timetable active category tab
  const [timetableActiveType, setTimetableActiveType] = useState<string>("");
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [showClockTimePopover, setShowClockTimePopover] = useState(false);

  // Walk-in duration selector (in minutes)
  const [walkInDuration, setWalkInDuration] = useState<number>(120);
  const [floorMapActiveType, setFloorMapActiveType] = useState<string>("");
  const [historyTab, setHistoryTab] = useState<"timetable" | "layout">("timetable");
  const [historyDate, setHistoryDate] = useState<Date>(() => getJSTDate());
  const [historyReservations, setHistoryReservations] = useState<Reservation[]>([]);
  const [historyActiveType, setHistoryActiveType] = useState<string>("__all__");

  const laterSlots = useMemo(() => generateLaterSlots(shopOpenTime, shopCloseTime), [shopOpenTime, shopCloseTime]);
  const positions = useMemo(() => mapPositions(seats), [seats]);

  const openMinutes = shopOpenTime ? timeToMinutes(shopOpenTime) : null;
  const closeMinutes = shopCloseTime ? timeToMinutes(shopCloseTime) : null;

  // Derive primary selected seat for detail view (first in set)
  const selectedSeatId = selectedSeatIds.size > 0 ? Array.from(selectedSeatIds)[0] : null;

  // Live clock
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

    const { data: adminData } = await supabase
      .from("shop_admins").select("shop_id").eq("user_id", user.id).maybeSingle();

    if (!adminData?.shop_id) {
      setAccessDenied(true);
      setLoading(false);
      return;
    }

    const resolvedShopId = adminData.shop_id;
    setShopId(resolvedShopId);

    const [shopRes, seatsRes] = await Promise.all([
      supabase.from("shops").select("name, open_time, close_time").eq("id", resolvedShopId).single(),
      supabase.from("seats").select("*").eq("shop_id", resolvedShopId).eq("is_active", true).order("display_order"),
    ]);

    if (shopRes.data) {
      setShopName(shopRes.data.name);
      setShopOpenTime(shopRes.data.open_time || undefined);
      setShopCloseTime(shopRes.data.close_time || undefined);
    }
    if (seatsRes.data) setSeats(seatsRes.data as DbSeat[]);
    setLoading(false);
  }, [navigate]);

  useEffect(() => { init(); }, [init]);

  // Fetch reservations for selected date
  const refreshReservations = useCallback(async () => {
    if (!shopId) return;
    const { data } = await supabase.from("reservations").select("*")
      .eq("shop_id", shopId).eq("reservation_date", selectedDateStr).order("start_time");
    if (data) setReservations(data as Reservation[]);
    setLiveMinutes(getJSTMinutes());
    setLastSynced(nowTimeString());
  }, [shopId, selectedDateStr]);

  useEffect(() => { if (shopId) refreshReservations(); }, [shopId, selectedDateStr, refreshReservations]);

  // Auto-refresh in NOW mode every 60s
  const refreshRef = useRef(refreshReservations);
  refreshRef.current = refreshReservations;
  useEffect(() => {
    if (!isNowMode || !shopId || !isToday) return;
    const iv = setInterval(() => refreshRef.current(), 60000);
    return () => clearInterval(iv);
  }, [isNowMode, shopId, isToday]);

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

  /* ── check if time is within open hours ────── */
  const isWithinOpenHours = useCallback((startMin: number, endMin: number): boolean => {
    if (openMinutes === null || closeMinutes === null) return true;
    return startMin >= openMinutes && endMin <= closeMinutes;
  }, [openMinutes, closeMinutes]);

  /* ── seat status at selected time / now ────── */
  const getSeatStatus = useCallback((seatId: string): { status: SeatDisplayStatus; reservation?: Reservation } => {
    const activeStart = isNowMode && isToday ? liveMinutes : selectedTime;
    const activeEnd = isNowMode && isToday ? liveMinutes + 1 : selectedTime + 120;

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
  }, [reservations, selectedTime, isNowMode, liveMinutes, isToday]);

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

  /* ── walk-in (supports multi-seat) ─────────── */
  const handleWalkIn = async () => {
    if (!shopId || selectedSeatIds.size === 0) return;

    // Determine start/end based on mode
    let start: string, end: string;
    if (isNowMode && isToday) {
      start = nowTimeString();
      const startMin = timeToMinutes(start);
      end = formatTime(startMin + walkInDuration);
    } else {
      start = formatTime(selectedTime);
      end = formatTime(selectedTime + walkInDuration);
    }

    const startMin = timeToMinutes(start);
    const endMin = timeToMinutes(end);

    // Enforce open hours
    if (!isWithinOpenHours(startMin, endMin)) {
      toast({ title: "営業時間外です", description: `営業時間: ${shopOpenTime || "未設定"} 〜 ${shopCloseTime || "未設定"}`, variant: "destructive" });
      return;
    }

    if (endMin <= startMin) {
      toast({ title: "終了時間は開始時間より後にしてください", variant: "destructive" });
      return;
    }

    setIsInserting(true);

    const seatIdArray = Array.from(selectedSeatIds);

    for (const seatId of seatIdArray) {
      const seat = seats.find(s => s.id === seatId);
      const payload = {
        shop_id: shopId,
        seat_id: seatId,
        reservation_date: selectedDateStr,
        start_time: start,
        end_time: end,
        party_size: seat ? Math.min(walkInSize, seat.capacity) : walkInSize,
        animal_icon: "🚶",
        passphrase: "ウォークイン",
        reservation_name: "ウォークイン",
        status: isToday && isNowMode ? "checked_in" : "confirmed",
        source: "walk_in" as string,
      };

      const { error } = await supabase.from("reservations").insert(payload);
      if (error) {
        toast({ title: `${seat?.seat_name || seatId} の登録に失敗しました`, description: error.message, variant: "destructive" });
      }
    }

    toast({ title: `${seatIdArray.length}席を登録しました` });
    setWalkInSize(1);
    setWalkInDuration(120);
    setSelectedSeatIds(new Set());
    await refreshReservations();
    setIsInserting(false);
  };

  /* ── check if reservation can be released (start_time must be past for online reservations) ── */
  const canReleaseReservation = useCallback((reservation: Reservation): boolean => {
    // Walk-ins and admin-created can always be released
    if (reservation.source === "walk_in") return true;
    // For online reservations, start time must be past (on the same date)
    if (!isToday) return true; // future/past dates: allow
    const startMin = timeToMinutes(reservation.start_time);
    return liveMinutes >= startMin;
  }, [isToday, liveMinutes]);

  /* ── release seat (supports multi-seat) ──────── */
  const releaseSeat = async (reservationId: string) => {
    // Find the reservation and check release eligibility
    const res = reservations.find(r => r.id === reservationId);
    if (res && !canReleaseReservation(res)) {
      toast({ title: "予約開始時間前は解放できません", description: `開始時間: ${res.start_time?.slice(0, 5)}`, variant: "destructive" });
      return;
    }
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

  const releaseMultipleSeats = async () => {
    if (selectedSeatIds.size === 0) return;
    const reservationIds: string[] = [];
    let blockedCount = 0;
    for (const seatId of selectedSeatIds) {
      const { reservation } = getSeatStatus(seatId);
      if (reservation && (reservation.status === "checked_in" || reservation.status === "confirmed")) {
        if (canReleaseReservation(reservation)) {
          reservationIds.push(reservation.id);
        } else {
          blockedCount++;
        }
      }
    }
    if (blockedCount > 0 && reservationIds.length === 0) {
      toast({ title: "予約開始時間前の席は解放できません", variant: "destructive" });
      return;
    }
    if (reservationIds.length === 0) return;
    setUpdatingId("multi-release");
    let hasError = false;
    for (const rid of reservationIds) {
      const { error } = await supabase.from("reservations").update({ status: "completed" }).eq("id", rid);
      if (error) hasError = true;
    }
    if (hasError) {
      toast({ title: "一部の解放に失敗しました", variant: "destructive" });
    } else {
      toast({ title: `${reservationIds.length}席を解放しました${blockedCount > 0 ? `（${blockedCount}席は開始時間前のためスキップ）` : ""}` });
    }
    await refreshReservations();
    setSelectedSeatIds(new Set());
    setUpdatingId(null);
  };

  /* ── save business hours ───────────────────── */
  const saveBusinessHours = async () => {
    if (!shopId) return;
    setSavingHours(true);
    const { error } = await supabase.from("shops").update({
      open_time: editOpenTime || null,
      close_time: editCloseTime || null,
    }).eq("id", shopId);
    if (error) {
      toast({ title: "保存に失敗しました", description: error.message, variant: "destructive" });
    } else {
      setShopOpenTime(editOpenTime || undefined);
      setShopCloseTime(editCloseTime || undefined);
      toast({ title: "営業時間を更新しました" });
      setShowHoursModal(false);
    }
    setSavingHours(false);
  };

  /* ── save reservation edit ─────────────────── */
  const saveReservationEdit = async () => {
    if (!editingReservation) return;

    const startMin = timeToMinutes(editResStart);
    const endMin = timeToMinutes(editResEnd);

    if (endMin <= startMin) {
      toast({ title: "終了時間は開始時間より後にしてください", variant: "destructive" });
      return;
    }
    if (!isWithinOpenHours(startMin, endMin)) {
      toast({ title: "営業時間外です", description: `営業時間: ${shopOpenTime || "未設定"} 〜 ${shopCloseTime || "未設定"}`, variant: "destructive" });
      return;
    }

    setSavingRes(true);
    const { error } = await supabase.from("reservations").update({
      reservation_name: editResName || null,
      start_time: editResStart,
      end_time: editResEnd,
      party_size: editResPartySize,
    }).eq("id", editingReservation.id);

    if (error) {
      toast({ title: "更新に失敗しました", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "予約を更新しました" });
      setEditingReservation(null);
      await refreshReservations();
    }
    setSavingRes(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/admin/login");
  };

  // Multi-seat toggle
  const toggleSeatSelection = (seatId: string, seatStatus: SeatDisplayStatus, seatCapacity: number) => {
    setSelectedSeatIds(prev => {
      const next = new Set(prev);
      if (next.has(seatId)) {
        next.delete(seatId);
      } else {
        next.add(seatId);
      }
      // Update walkInSize to total capacity
      if (next.size > 0) {
        const totalCap = Array.from(next).reduce((sum, id) => {
          const s = seats.find(st => st.id === id);
          return sum + (s ? s.capacity : 0);
        }, 0);
        setWalkInSize(Math.min(totalCap, 20));
      }
      return next;
    });

    // Reset duration when first seat selected
    if (!selectedSeatIds.has(seatId) && selectedSeatIds.size === 0) {
      setWalkInDuration(120);
    }
  };

  const selectedSeatInfo = selectedSeatId ? getSeatStatus(selectedSeatId) : null;
  const selectedSeat = seats.find(s => s.id === selectedSeatId);

  // Total capacity of all selected seats
  const totalSelectedCapacity = useMemo(() => {
    return Array.from(selectedSeatIds).reduce((sum, id) => {
      const s = seats.find(st => st.id === id);
      return sum + (s ? s.capacity : 0);
    }, 0);
  }, [selectedSeatIds, seats]);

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

  const toggleFilter = (status: SeatDisplayStatus) => {
    setStatusFilter(prev => {
      const next = new Set(prev);
      if (next.has(status)) next.delete(status); else next.add(status);
      return next;
    });
  };

  const filteredSeats = useMemo(() => {
    return seats.filter(s => {
      const { status } = getSeatStatus(s.id);
      return statusFilter.has(status);
    });
  }, [seats, getSeatStatus, statusFilter]);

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

  const upcomingReservations = useMemo(() => {
    const now = isToday ? liveMinutes : 0;
    return reservations
      .filter(r => {
        const rStart = timeToMinutes(r.start_time);
        return r.status === "confirmed" && rStart >= now;
      })
      .sort((a, b) => timeToMinutes(a.start_time) - timeToMinutes(b.start_time))
      .slice(0, 10);
  }, [reservations, liveMinutes, isToday]);

  // Group seats by type for timetable
  const seatsByType = useMemo(() => {
    const groups: Record<string, DbSeat[]> = {};
    seats.forEach(s => {
      const type = s.seat_type || "table";
      if (!groups[type]) groups[type] = [];
      groups[type].push(s);
    });
    return groups;
  }, [seats]);

  // Auto-select first type for timetable tab
  useEffect(() => {
    const types = Object.keys(seatsByType);
    if (types.length > 0 && !timetableActiveType) setTimetableActiveType(types[0]);
    if (types.length > 0 && !floorMapActiveType) setFloorMapActiveType("__all__");
  }, [seatsByType, timetableActiveType, floorMapActiveType]);

  // Fetch history reservations
  const historyDateStr = dateToStr(historyDate);
  const refreshHistory = useCallback(async () => {
    if (!shopId) return;
    const { data } = await supabase.from("reservations").select("*")
      .eq("shop_id", shopId).eq("reservation_date", historyDateStr).order("start_time");
    if (data) setHistoryReservations(data as Reservation[]);
  }, [shopId, historyDateStr]);

  useEffect(() => {
    if (activeTab === "history" && shopId) refreshHistory();
  }, [activeTab, shopId, historyDateStr, refreshHistory]);

  // Duration options for walk-in (in minutes)
  const DURATION_OPTIONS = [60, 90, 120, 150, 180, 210, 240];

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

  /* ── Seat Detail Panel ── */
  const renderSeatDetail = () => {
    if (selectedSeatIds.size === 0 || !selectedSeat || !selectedSeatInfo) {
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
        <div className="flex items-center justify-between">
          <h3 className="text-base font-black text-foreground">
            {selectedSeatIds.size > 1
              ? `${selectedSeatIds.size}席選択中`
              : selectedSeat.seat_name}
          </h3>
          <button onClick={() => setSelectedSeatIds(new Set())} className="p-2 rounded-lg hover:bg-muted">
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>

        {selectedSeatIds.size > 1 && (
          <div className="flex flex-wrap gap-1">
            {Array.from(selectedSeatIds).map(id => {
              const s = seats.find(st => st.id === id);
              return s ? (
                <span key={id} className="px-2 py-1 rounded-lg bg-primary/10 text-primary text-[10px] font-bold">
                  {s.seat_name} ({s.capacity}名)
                </span>
              ) : null;
            })}
          </div>
        )}

        <div className="flex items-center gap-2 flex-wrap">
          <span className={`px-3 py-1.5 rounded-lg text-xs font-bold ${seatStatusColor[selectedSeatInfo.status]}`}>
            {seatStatusLabel[selectedSeatInfo.status]}
          </span>
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <Users className="w-3 h-3" />{totalSelectedCapacity}名
          </span>
          <span className="text-xs text-muted-foreground">
            {isNowMode && isToday ? `現在 ${formatTime(liveMinutes)}` : `${formatTime(selectedTime)}`}
          </span>
        </div>

        {selectedSeatInfo.reservation ? (
          <div className="space-y-4">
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
          !isMobile && (
            <div className="space-y-4">
              <div className="bg-green-50 rounded-xl p-4 text-center border border-green-200">
                <p className="text-sm font-bold text-green-700">空席です</p>
                <p className="text-[10px] text-green-600 mt-1">
                  {isNowMode && isToday ? `現在 ${formatTime(liveMinutes)}` : `${formatTime(selectedTime)} 〜 ${formatTime(selectedTime + 120)}`}
                </p>
              </div>

              <div className="space-y-3">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">ウォークイン登録</p>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-foreground">人数:</span>
                  <div className="flex gap-1.5">
                    {Array.from({ length: Math.min(totalSelectedCapacity, 6) }, (_, i) => i + 1).map(n => (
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
                {suggestedSeats.length > 0 && selectedSeatIds.size <= 1 && (
                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-3">
                    <div className="flex items-center gap-1.5 mb-2">
                      <Lightbulb className="w-3.5 h-3.5 text-blue-600" />
                      <span className="text-[10px] font-bold text-blue-700">おすすめ座席</span>
                    </div>
                    <div className="flex gap-1.5 flex-wrap">
                      {suggestedSeats.map(s => (
                        <button
                          key={s.id}
                          onClick={() => setSelectedSeatIds(new Set([s.id]))}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                            selectedSeatIds.has(s.id)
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
                  onClick={() => handleWalkIn()}
                  disabled={isInserting}
                  className="w-full flex items-center justify-center gap-2 px-4 py-4 rounded-xl bg-primary text-primary-foreground text-sm font-black transition-all hover:opacity-90 disabled:opacity-50 shadow-md active:scale-95"
                >
                  {isInserting ? <Loader2 className="w-5 h-5 animate-spin" /> : <UserPlus className="w-5 h-5" />}
                  {selectedSeatIds.size > 1 ? `${selectedSeatIds.size}席に案内する` : "この座席に案内する"}
                </button>
              </div>
            </div>
          )
        )}
      </div>
    );
  };

  /* ── Action buttons ──────────────── */
  const renderActions = () => {
    if (!selectedSeatId || !selectedSeatInfo) return null;

    // Multi-seat release: show bulk release button when multiple occupied/reserved seats selected
    const multiReleaseCount = selectedSeatIds.size > 1
      ? Array.from(selectedSeatIds).filter(id => {
          const { status, reservation } = getSeatStatus(id);
          return reservation && (status === "occupied" || status === "reserved");
        }).length
      : 0;

    if (selectedSeatInfo.reservation) {
      return (
        <div className="space-y-2">
          {selectedSeatIds.size > 1 && multiReleaseCount > 1 ? (
            <button
              onClick={() => releaseMultipleSeats()}
              disabled={updatingId === "multi-release"}
              className="w-full flex items-center gap-3 px-4 py-4 rounded-xl border-2 text-sm font-bold transition-colors disabled:opacity-50 text-blue-600 border-blue-200 bg-blue-50 active:bg-blue-100"
            >
              {updatingId === "multi-release" ? <Loader2 className="w-5 h-5 animate-spin" /> : <Unlock className="w-5 h-5" />}
              {multiReleaseCount}席をまとめて解放する
            </button>
          ) : (selectedSeatInfo.status === "occupied" || selectedSeatInfo.status === "reserved") && (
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
          <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
            {isToday ? "本日の予約" : `${dateLabel(selectedDate)}の予約`}
          </span>
          <span className="ml-auto text-xs text-muted-foreground">{upcomingReservations.length}件</span>
        </div>
        <div className="space-y-2">
          {upcomingReservations.map(r => {
            const seatForRes = seats.find(s => s.id === r.seat_id);
            return (
              <button
                key={r.id}
                onClick={() => { if (r.seat_id) setSelectedSeatIds(new Set([r.seat_id])); }}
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

  /* ── Timetable with tab-based categories ──── */
  const renderTimetable = () => {
    const types = Object.keys(seatsByType);
    const activeType = timetableActiveType || "__all__";
    const activeSeats = activeType === "__all__" ? seats : (seatsByType[activeType] || []);

    return (
      <div className="bg-card rounded-xl border border-border overflow-hidden" onClick={(e) => { if ((e.target as HTMLElement).closest('button, td[class*="cursor-pointer"]')) return; setSelectedSeatIds(new Set()); }}>
        {/* Tab header */}
        <div className="flex border-b border-border">
          {/* 全体表示 tab */}
          <button
            onClick={() => setTimetableActiveType("__all__")}
            className={`flex-1 px-3 py-2.5 text-xs font-bold transition-all border-b-2 ${
              activeType === "__all__"
                ? "text-primary border-primary bg-primary/5"
                : "text-muted-foreground border-transparent hover:bg-muted/50"
            }`}
          >
            全体表示 ({seats.length})
          </button>
          {types.map(type => {
            const label = SEAT_TYPE_LABELS[type] || type;
            const isActive = activeType === type;
            return (
              <button
                key={type}
                onClick={() => setTimetableActiveType(type)}
                className={`flex-1 px-3 py-2.5 text-xs font-bold transition-all border-b-2 ${
                  isActive
                    ? "text-primary border-primary bg-primary/5"
                    : "text-muted-foreground border-transparent hover:bg-muted/50"
                }`}
              >
                {label} ({seatsByType[type].length})
              </button>
            );
          })}
        </div>

        {/* Table for active tab */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse" style={{ minWidth: `${80 + laterSlots.length * 44}px` }}>
            <thead>
              <tr>
                <th className="sticky left-0 z-20 bg-card px-2 py-2 text-left text-[10px] font-bold text-muted-foreground border-b border-r border-border" style={{ minWidth: "72px" }}>
                  座席
                </th>
                {laterSlots.map(slot => {
                  const isNow = isToday && liveMinutes >= slot && liveMinutes < slot + 30;
                  const isHourStart = slot % 60 === 0;
                  return (
                    <th
                      key={slot}
                      className={`px-0 py-2 text-center text-[9px] font-bold border-b border-border ${
                        isNow ? "bg-red-50 text-red-600" : isHourStart ? "text-foreground" : "text-muted-foreground/60"
                      }`}
                      style={{ minWidth: "40px", borderLeft: isHourStart ? "2px solid hsl(var(--border))" : "1px solid hsl(var(--border) / 0.4)" }}
                    >
                      {isHourStart ? formatTime(slot) : ":30"}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {activeSeats.map((seat, seatIdx) => {
                const slotCells: React.ReactNode[] = [];
                let skipUntil = -1;

                laterSlots.forEach((slot, slotIdx) => {
                  if (slotIdx < skipUntil) return;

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
                            onClick={() => {
                              setEditingReservation(matchingRes);
                              setEditResName(matchingRes.reservation_name || "");
                              setEditResStart(matchingRes.start_time?.slice(0, 5) || "");
                              setEditResEnd(matchingRes.end_time?.slice(0, 5) || "");
                              setEditResPartySize(matchingRes.party_size);
                            }}
                            className="w-full rounded-md px-1 py-1 text-left transition-opacity hover:opacity-80"
                            style={{ background: bgColor, border: `1px solid ${borderColor}` }}
                          >
                            <div className="text-[9px] font-bold truncate" style={{ color: textColor }}>
                              {matchingRes.animal_icon} {matchingRes.reservation_name || "名前なし"}
                            </div>
                            <div className="text-[8px] font-medium" style={{ color: textColor, opacity: 0.7 }}>
                              {matchingRes.party_size}名
                            </div>
                          </button>
                        </td>
                      );
                    }
                    return;
                  }

                  slotCells.push(
                    <td
                      key={slot}
                      className="py-0.5 px-0.5 text-center border-b border-border hover:bg-green-50/80 cursor-pointer transition-colors"
                      style={{ borderLeft: isHourStart ? "2px solid hsl(var(--border))" : "1px solid hsl(var(--border) / 0.4)" }}
                      onClick={() => { setSelectedSeatIds(new Set([seat.id])); setSelectedTime(slot); setIsNowMode(false); }}
                    >
                      <span className="text-[9px] text-green-500 font-bold">◯</span>
                    </td>
                  );
                });

                return (
                  <tr key={seat.id} className={seatIdx % 2 === 0 ? "" : "bg-muted/20"}>
                    <td className="sticky left-0 z-10 bg-card px-2 py-1.5 border-r border-b border-border whitespace-nowrap">
                      <div className="text-[10px] font-bold text-foreground">{seat.seat_name}</div>
                      <div className="text-[8px] text-muted-foreground">{seat.capacity}名</div>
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
            <span className="text-[9px] text-green-500 font-bold">◯</span>
            <span className="text-[10px] text-muted-foreground">空席</span>
          </div>
        </div>
      </div>
    );
  };

  /* ── Business Hours Tab ─────────────────────── */
  const renderBusinessHoursTab = () => (
    <div className="max-w-6xl mx-auto w-full flex-1 px-4 py-4 pb-20">
      <h2 className="text-lg font-black text-foreground mb-4">営業時間設定</h2>
      <div className="bg-card rounded-xl border border-border p-5 space-y-5">
        <div className="space-y-3">
          <label className="text-sm font-bold text-foreground">開店時間</label>
          <input
            type="time"
            value={editOpenTime}
            onChange={e => setEditOpenTime(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground text-sm"
          />
        </div>
        <div className="space-y-3">
          <label className="text-sm font-bold text-foreground">閉店時間</label>
          <input
            type="time"
            value={editCloseTime}
            onChange={e => setEditCloseTime(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground text-sm"
          />
        </div>
        <div className="bg-muted/50 rounded-xl p-4">
          <p className="text-xs text-muted-foreground">
            現在の営業時間: {shopOpenTime || "未設定"} 〜 {shopCloseTime || "未設定"}
          </p>
          <p className="text-[10px] text-muted-foreground mt-1">
            ※ この設定は座席管理のタイムテーブルと予約可能時間に反映されます
          </p>
        </div>
        <Button
          onClick={saveBusinessHours}
          disabled={savingHours}
          className="w-full font-bold"
        >
          {savingHours ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
          保存する
        </Button>
      </div>
    </div>
  );

  /* ── History Tab ────────────────────────────── */
  const renderHistoryTab = () => {
    const historyLaterSlots = generateLaterSlots(shopOpenTime, shopCloseTime);
    const types = Object.keys(seatsByType);
    const historySeats = historyActiveType === "__all__" ? seats : (seatsByType[historyActiveType] || []);

    return (
      <div className="max-w-6xl mx-auto w-full flex-1 px-4 py-4 pb-20 space-y-4">
        <h2 className="text-lg font-black text-foreground">予約履歴</h2>

        {/* Date picker */}
        <div className="flex items-center gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-card border border-border hover:bg-muted transition-colors">
                <CalendarDays className="w-4 h-4 text-primary" />
                <span className="text-sm font-black text-foreground">{dateLabel(historyDate)}</span>
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 z-[70]" align="start">
              <Calendar
                mode="single"
                selected={historyDate}
                onSelect={(date) => { if (date) setHistoryDate(date); }}
                className={cn("p-3 pointer-events-auto")}
              />
            </PopoverContent>
          </Popover>
          <span className="text-xs text-muted-foreground">{historyReservations.length}件の予約</span>
        </div>

        {/* Tab: Timetable / Layout */}
        <div className="flex gap-2">
          <button
            onClick={() => setHistoryTab("timetable")}
            className={`flex-1 px-4 py-2.5 rounded-xl text-sm font-black transition-all ${
              historyTab === "timetable" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
            }`}
          >
            タイムテーブル
          </button>
          <button
            onClick={() => setHistoryTab("layout")}
            className={`flex-1 px-4 py-2.5 rounded-xl text-sm font-black transition-all ${
              historyTab === "layout" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
            }`}
          >
            レイアウト
          </button>
        </div>

        {/* Seat category tabs */}
        <div className="flex border-b border-border">
          <button
            onClick={() => setHistoryActiveType("__all__")}
            className={`flex-1 px-3 py-2.5 text-xs font-bold transition-all border-b-2 ${
              historyActiveType === "__all__"
                ? "text-primary border-primary bg-primary/5"
                : "text-muted-foreground border-transparent hover:bg-muted/50"
            }`}
          >
            全体表示 ({seats.length})
          </button>
          {types.map(type => {
            const label = SEAT_TYPE_LABELS[type] || type;
            return (
              <button
                key={type}
                onClick={() => setHistoryActiveType(type)}
                className={`flex-1 px-3 py-2.5 text-xs font-bold transition-all border-b-2 ${
                  historyActiveType === type
                    ? "text-primary border-primary bg-primary/5"
                    : "text-muted-foreground border-transparent hover:bg-muted/50"
                }`}
              >
                {label} ({(seatsByType[type] || []).length})
              </button>
            );
          })}
        </div>

        {historyTab === "timetable" ? (
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse" style={{ minWidth: `${80 + historyLaterSlots.length * 44}px` }}>
                <thead>
                  <tr>
                    <th className="sticky left-0 z-20 bg-card px-2 py-2 text-left text-[10px] font-bold text-muted-foreground border-b border-r border-border" style={{ minWidth: "72px" }}>座席</th>
                    {historyLaterSlots.map(slot => {
                      const isHourStart = slot % 60 === 0;
                      return (
                        <th key={slot} className={`px-0 py-2 text-center text-[9px] font-bold border-b border-border ${isHourStart ? "text-foreground" : "text-muted-foreground/60"}`}
                          style={{ minWidth: "40px", borderLeft: isHourStart ? "2px solid hsl(var(--border))" : "1px solid hsl(var(--border) / 0.4)" }}>
                          {isHourStart ? formatTime(slot) : ":30"}
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {historySeats.map((seat, seatIdx) => {
                    const slotCells: React.ReactNode[] = [];
                    let skipUntil = -1;
                    historyLaterSlots.forEach((slot, slotIdx) => {
                      if (slotIdx < skipUntil) return;
                      const matchingRes = historyReservations.find(r => {
                        if (r.seat_id !== seat.id || r.status === "cancelled") return false;
                        const rStart = timeToMinutes(r.start_time);
                        const rEnd = timeToMinutes(r.end_time);
                        return rStart <= slot && rEnd > slot;
                      });
                      const isHourStart = slot % 60 === 0;
                      if (matchingRes) {
                        const rStart = timeToMinutes(matchingRes.start_time);
                        const rEnd = timeToMinutes(matchingRes.end_time);
                        const firstCoveredIdx = historyLaterSlots.findIndex(s => s >= rStart && s < rEnd);
                        if (slotIdx === firstCoveredIdx || (slotIdx === 0 && rStart < historyLaterSlots[0])) {
                          const endSlotIdx = historyLaterSlots.findIndex(s => s >= rEnd);
                          const span = (endSlotIdx === -1 ? historyLaterSlots.length : endSlotIdx) - slotIdx;
                          skipUntil = slotIdx + span;
                          const isCompleted = matchingRes.status === "completed";
                          const isOccupied = matchingRes.status === "checked_in" || matchingRes.status === "occupied";
                          const bgColor = isCompleted ? "hsl(0, 0%, 92%)" : isOccupied ? "hsl(0, 72%, 92%)" : "hsl(45, 85%, 88%)";
                          const textColor = isCompleted ? "hsl(0, 0%, 40%)" : isOccupied ? "hsl(0, 60%, 35%)" : "hsl(35, 60%, 28%)";
                          const borderColor = isCompleted ? "hsl(0, 0%, 75%)" : isOccupied ? "hsl(0, 60%, 75%)" : "hsl(40, 60%, 70%)";
                          slotCells.push(
                            <td key={slot} colSpan={span} className="py-0.5 px-0.5 border-b border-border"
                              style={{ borderLeft: isHourStart ? "2px solid hsl(var(--border))" : "1px solid hsl(var(--border) / 0.4)" }}>
                              <div className="w-full rounded-md px-1 py-1 text-left" style={{ background: bgColor, border: `1px solid ${borderColor}` }}>
                                <div className="text-[9px] font-bold truncate" style={{ color: textColor }}>
                                  {matchingRes.animal_icon} {matchingRes.reservation_name || "名前なし"}
                                </div>
                                <div className="text-[8px] font-medium" style={{ color: textColor, opacity: 0.7 }}>
                                  {matchingRes.party_size}名 ・ {matchingRes.status}
                                </div>
                              </div>
                            </td>
                          );
                        }
                        return;
                      }
                      slotCells.push(
                        <td key={slot} className="py-0.5 px-0.5 text-center border-b border-border"
                          style={{ borderLeft: isHourStart ? "2px solid hsl(var(--border))" : "1px solid hsl(var(--border) / 0.4)" }}>
                        </td>
                      );
                    });
                    return (
                      <tr key={seat.id} className={seatIdx % 2 === 0 ? "" : "bg-muted/20"}>
                        <td className="sticky left-0 z-10 bg-card px-2 py-1.5 border-r border-b border-border whitespace-nowrap">
                          <div className="text-[10px] font-bold text-foreground">{seat.seat_name}</div>
                          <div className="text-[8px] text-muted-foreground">{seat.capacity}名</div>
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
                <span className="w-3 h-3 rounded-sm" style={{ background: "hsl(0, 0%, 92%)", border: "1px solid hsl(0, 0%, 75%)" }} />
                <span className="text-[10px] text-muted-foreground">完了</span>
              </div>
            </div>
          </div>
        ) : (
          /* Layout history view */
          <div className="bg-card rounded-xl border border-border p-4">
            {historyActiveType !== "__all__" ? (
              /* Sideways list for filtered seats */
              <div className="flex flex-col gap-2">
                {historySeats.map(seat => {
                  const activeRes = historyReservations.filter(r => r.seat_id === seat.id && r.status !== "cancelled");
                  const totalBookings = activeRes.length;
                  const hasOccupied = activeRes.some(r => r.status === "checked_in" || r.status === "occupied");
                  const hasReserved = activeRes.some(r => r.status === "confirmed");
                  const hasCompleted = activeRes.some(r => r.status === "completed");

                  let statusClass = "bg-green-100 border-green-400 text-green-800";
                  if (hasOccupied) statusClass = "bg-red-200 border-red-500 text-red-900";
                  else if (hasReserved) statusClass = "bg-yellow-100 border-yellow-400 text-yellow-800";
                  else if (hasCompleted) statusClass = "bg-muted border-border text-muted-foreground";

                  return (
                    <div key={seat.id} className={`flex items-center justify-between rounded-xl border-2 p-3 ${statusClass}`}>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-black">{seat.seat_name}</span>
                        <span className="text-xs font-bold opacity-70">{seat.capacity}名</span>
                      </div>
                      <span className="text-xs font-bold">{totalBookings}件</span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="relative w-full" style={{ minHeight: "320px", paddingBottom: "75%" }}>
                {historySeats.map(seat => {
                  const pos = positions[seat.id];
                  if (!pos) return null;
                  const activeRes = historyReservations.filter(r => r.seat_id === seat.id && r.status !== "cancelled");
                  const totalBookings = activeRes.length;
                  const hasCompleted = activeRes.some(r => r.status === "completed");
                  const hasOccupied = activeRes.some(r => r.status === "checked_in" || r.status === "occupied");
                  const hasReserved = activeRes.some(r => r.status === "confirmed");

                  let statusClass = "bg-green-100 border-green-400 text-green-800";
                  if (hasOccupied) statusClass = "bg-red-200 border-red-500 text-red-900";
                  else if (hasReserved) statusClass = "bg-yellow-100 border-yellow-400 text-yellow-800";
                  else if (hasCompleted) statusClass = "bg-muted border-border text-muted-foreground";

                  return (
                    <div
                      key={seat.id}
                      className={`absolute rounded-xl border-2 flex flex-col items-center justify-center gap-0.5 ${statusClass}`}
                      style={{
                        left: `${pos.x}%`, top: `${pos.y}%`, width: `${Math.max(pos.w, 14)}%`, height: `${Math.max(pos.h, 12)}%`,
                        minWidth: "48px", minHeight: "44px",
                      }}
                    >
                      <span className="text-[10px] font-black leading-tight truncate w-full px-1 text-center">{seat.seat_name}</span>
                      <span className="text-[9px] font-bold opacity-70">{totalBookings}件</span>
                    </div>
                  );
                })}
              </div>
            )}
            {/* Reservation list below */}
            <div className="mt-4 space-y-2 max-h-60 overflow-y-auto">
              {historyReservations.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-4">この日の予約履歴はありません</p>
              ) : (
                historyReservations
                  .filter(r => historyActiveType === "__all__" || (() => {
                    const seat = seats.find(s => s.id === r.seat_id);
                    return seat && seat.seat_type === historyActiveType;
                  })())
                  .map(r => {
                    const seat = seats.find(s => s.id === r.seat_id);
                    return (
                      <div key={r.id} className="flex items-center gap-3 p-3 rounded-xl border border-border bg-background">
                        <span className="text-2xl">{r.animal_icon}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-foreground truncate">{r.reservation_name || "名前なし"}</p>
                          <p className="text-[10px] text-muted-foreground">
                            {r.start_time?.slice(0, 5)} 〜 {r.end_time?.slice(0, 5)} ・ {r.party_size}名
                            {seat && ` ・ ${seat.seat_name}`}
                          </p>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                          r.status === "completed" ? "bg-muted text-muted-foreground"
                            : r.status === "cancelled" ? "bg-red-100 text-red-700"
                            : r.status === "checked_in" ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}>{r.status}</span>
                      </div>
                    );
                  })
              )}
            </div>
          </div>
        )}
      </div>
    );
  };
                    {historyLaterSlots.map(slot => {
                      const isHourStart = slot % 60 === 0;
                      return (
                        <th key={slot} className={`px-0 py-2 text-center text-[9px] font-bold border-b border-border ${isHourStart ? "text-foreground" : "text-muted-foreground/60"}`}
                          style={{ minWidth: "40px", borderLeft: isHourStart ? "2px solid hsl(var(--border))" : "1px solid hsl(var(--border) / 0.4)" }}>
                          {isHourStart ? formatTime(slot) : ":30"}
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {seats.map((seat, seatIdx) => {
                    const slotCells: React.ReactNode[] = [];
                    let skipUntil = -1;
                    historyLaterSlots.forEach((slot, slotIdx) => {
                      if (slotIdx < skipUntil) return;
                      const matchingRes = historyReservations.find(r => {
                        if (r.seat_id !== seat.id || r.status === "cancelled") return false;
                        const rStart = timeToMinutes(r.start_time);
                        const rEnd = timeToMinutes(r.end_time);
                        return rStart <= slot && rEnd > slot;
                      });
                      const isHourStart = slot % 60 === 0;
                      if (matchingRes) {
                        const rStart = timeToMinutes(matchingRes.start_time);
                        const rEnd = timeToMinutes(matchingRes.end_time);
                        const firstCoveredIdx = historyLaterSlots.findIndex(s => s >= rStart && s < rEnd);
                        if (slotIdx === firstCoveredIdx || (slotIdx === 0 && rStart < historyLaterSlots[0])) {
                          const endSlotIdx = historyLaterSlots.findIndex(s => s >= rEnd);
                          const span = (endSlotIdx === -1 ? historyLaterSlots.length : endSlotIdx) - slotIdx;
                          skipUntil = slotIdx + span;
                          const isCompleted = matchingRes.status === "completed";
                          const isOccupied = matchingRes.status === "checked_in" || matchingRes.status === "occupied";
                          const bgColor = isCompleted ? "hsl(0, 0%, 92%)" : isOccupied ? "hsl(0, 72%, 92%)" : "hsl(45, 85%, 88%)";
                          const textColor = isCompleted ? "hsl(0, 0%, 40%)" : isOccupied ? "hsl(0, 60%, 35%)" : "hsl(35, 60%, 28%)";
                          const borderColor = isCompleted ? "hsl(0, 0%, 75%)" : isOccupied ? "hsl(0, 60%, 75%)" : "hsl(40, 60%, 70%)";
                          slotCells.push(
                            <td key={slot} colSpan={span} className="py-0.5 px-0.5 border-b border-border"
                              style={{ borderLeft: isHourStart ? "2px solid hsl(var(--border))" : "1px solid hsl(var(--border) / 0.4)" }}>
                              <div className="w-full rounded-md px-1 py-1 text-left" style={{ background: bgColor, border: `1px solid ${borderColor}` }}>
                                <div className="text-[9px] font-bold truncate" style={{ color: textColor }}>
                                  {matchingRes.animal_icon} {matchingRes.reservation_name || "名前なし"}
                                </div>
                                <div className="text-[8px] font-medium" style={{ color: textColor, opacity: 0.7 }}>
                                  {matchingRes.party_size}名 ・ {matchingRes.status}
                                </div>
                              </div>
                            </td>
                          );
                        }
                        return;
                      }
                      slotCells.push(
                        <td key={slot} className="py-0.5 px-0.5 text-center border-b border-border"
                          style={{ borderLeft: isHourStart ? "2px solid hsl(var(--border))" : "1px solid hsl(var(--border) / 0.4)" }}>
                        </td>
                      );
                    });
                    return (
                      <tr key={seat.id} className={seatIdx % 2 === 0 ? "" : "bg-muted/20"}>
                        <td className="sticky left-0 z-10 bg-card px-2 py-1.5 border-r border-b border-border whitespace-nowrap">
                          <div className="text-[10px] font-bold text-foreground">{seat.seat_name}</div>
                          <div className="text-[8px] text-muted-foreground">{seat.capacity}名</div>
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
                <span className="w-3 h-3 rounded-sm" style={{ background: "hsl(0, 0%, 92%)", border: "1px solid hsl(0, 0%, 75%)" }} />
                <span className="text-[10px] text-muted-foreground">完了</span>
              </div>
            </div>
          </div>
        ) : (
          /* Layout history view */
          <div className="bg-card rounded-xl border border-border p-4">
            <div className="relative w-full" style={{ minHeight: "320px", paddingBottom: "75%" }}>
              {seats.map(seat => {
                const pos = positions[seat.id];
                if (!pos) return null;
                // Find any reservation active at any time
                const activeRes = historyReservations.filter(r => r.seat_id === seat.id && r.status !== "cancelled");
                const totalBookings = activeRes.length;
                const hasCompleted = activeRes.some(r => r.status === "completed");
                const hasOccupied = activeRes.some(r => r.status === "checked_in" || r.status === "occupied");
                const hasReserved = activeRes.some(r => r.status === "confirmed");

                let statusClass = "bg-green-100 border-green-400 text-green-800";
                if (hasOccupied) statusClass = "bg-red-200 border-red-500 text-red-900";
                else if (hasReserved) statusClass = "bg-yellow-100 border-yellow-400 text-yellow-800";
                else if (hasCompleted) statusClass = "bg-muted border-border text-muted-foreground";

                return (
                  <div
                    key={seat.id}
                    className={`absolute rounded-xl border-2 flex flex-col items-center justify-center gap-0.5 ${statusClass}`}
                    style={{
                      left: `${pos.x}%`, top: `${pos.y}%`, width: `${Math.max(pos.w, 14)}%`, height: `${Math.max(pos.h, 12)}%`,
                      minWidth: "48px", minHeight: "44px",
                    }}
                  >
                    <span className="text-[10px] font-black leading-tight truncate w-full px-1 text-center">{seat.seat_name}</span>
                    <span className="text-[9px] font-bold opacity-70">{totalBookings}件</span>
                  </div>
                );
              })}
            </div>
            {/* Reservation list below */}
            <div className="mt-4 space-y-2 max-h-60 overflow-y-auto">
              {historyReservations.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-4">この日の予約履歴はありません</p>
              ) : (
                historyReservations.map(r => {
                  const seat = seats.find(s => s.id === r.seat_id);
                  return (
                    <div key={r.id} className="flex items-center gap-3 p-3 rounded-xl border border-border bg-background">
                      <span className="text-2xl">{r.animal_icon}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-foreground truncate">{r.reservation_name || "名前なし"}</p>
                        <p className="text-[10px] text-muted-foreground">
                          {r.start_time?.slice(0, 5)} 〜 {r.end_time?.slice(0, 5)} ・ {r.party_size}名
                          {seat && ` ・ ${seat.seat_name}`}
                        </p>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                        r.status === "completed" ? "bg-muted text-muted-foreground"
                          : r.status === "cancelled" ? "bg-red-100 text-red-700"
                          : r.status === "checked_in" ? "bg-green-100 text-green-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}>{r.status}</span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  // Current booking time display
  const currentStartTime = isNowMode && isToday ? formatTime(liveMinutes) : formatTime(selectedTime);
  const currentStartMin = isNowMode && isToday ? liveMinutes : selectedTime;
  const currentEndTime = formatTime(currentStartMin + walkInDuration);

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
                <p className="text-[10px] text-muted-foreground">📅 {dateLabel(selectedDate)}</p>
                <span className="text-[9px] text-muted-foreground/70">Last synced: {lastSynced}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {isNowMode && isToday && (
              <span className="flex items-center gap-1 px-2 md:px-3 py-1.5 rounded-full bg-red-100 border border-red-300 text-red-700 text-[10px] md:text-xs font-bold animate-pulse">
                <Radio className="w-3 h-3" />
                LIVE {formatTime(liveMinutes)}
              </span>
            )}
            <Button variant="ghost" size="sm" onClick={refreshReservations} className="gap-1 text-xs px-2">
              <RefreshCw className="w-3.5 h-3.5" />
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-1 text-xs text-muted-foreground px-2">
              <LogOut className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Fixed Bottom Tab Navigation - ALWAYS visible */}
      <nav className="fixed bottom-0 left-0 right-0 z-[60] bg-card border-t border-border shadow-[0_-2px_10px_rgba(0,0,0,0.08)]">
        <div className="max-w-6xl mx-auto flex items-center justify-around h-14">
          {([
            { id: "seats" as const, label: "座席管理", icon: Store },
            { id: "capture" as const, label: "Camera", icon: Camera },
            { id: "submissions" as const, label: "投稿審査", icon: FileText },
            { id: "history" as const, label: "履歴", icon: Clock },
            { id: "hours" as const, label: "営業時間", icon: Settings },
          ]).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => {
                setActiveTab(id);
                if (id === "hours") {
                  setEditOpenTime(shopOpenTime || "");
                  setEditCloseTime(shopCloseTime || "");
                }
              }}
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

      {/* Reservation Edit Modal */}
      <Dialog open={!!editingReservation} onOpenChange={(open) => { if (!open) setEditingReservation(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-base font-black">予約を編集</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">予約情報を変更できます</DialogDescription>
          </DialogHeader>
          {editingReservation && (
            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="text-2xl">{editingReservation.animal_icon}</span>
                <span className="text-xs">合言葉: {editingReservation.passphrase}</span>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-foreground">予約名</label>
                <input
                  value={editResName}
                  onChange={e => setEditResName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-foreground">開始時間</label>
                  <input
                    type="time"
                    value={editResStart}
                    onChange={e => setEditResStart(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-foreground">終了時間</label>
                  <input
                    type="time"
                    value={editResEnd}
                    onChange={e => setEditResEnd(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-foreground">人数</label>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5, 6].map(n => (
                    <button
                      key={n}
                      onClick={() => setEditResPartySize(n)}
                      className={`flex-1 h-10 rounded-lg text-sm font-bold transition-all ${
                        editResPartySize === n
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-foreground"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <Button variant="outline" onClick={() => setEditingReservation(null)} className="flex-1">
                  キャンセル
                </Button>
                <Button onClick={saveReservationEdit} disabled={savingRes} className="flex-1 font-bold">
                  {savingRes && <Loader2 className="w-4 h-4 animate-spin mr-1" />}
                  保存
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {activeTab === "capture" ? (
        <div className="max-w-6xl mx-auto w-full flex-1 px-4 py-4 pb-20">
          {/* Sub-tabs for Camera/Devices/Gallery */}
          <div className="flex border-b border-border mb-4">
            {([
              { id: "camera" as const, label: "Camera", icon: Camera },
              { id: "devices" as const, label: "Devices", icon: Smartphone },
              { id: "gallery" as const, label: "Gallery", icon: FileText },
            ]).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setCameraSubTab(id)}
                className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold transition-all border-b-2 ${
                  cameraSubTab === id
                    ? "text-primary border-primary"
                    : "text-muted-foreground border-transparent hover:bg-muted/50"
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>
          {cameraSubTab === "camera" && (
            <CameraCapturePage shopId={shopId || ""} shopName={shopName || "Shop"} />
          )}
          {cameraSubTab === "devices" && (
            <CameraDeviceManager shopId={shopId || ""} />
          )}
          {cameraSubTab === "gallery" && (
            <CaptureGallery shopId={shopId || ""} />
          )}
        </div>
      ) : activeTab === "submissions" ? (
        <div className="max-w-6xl mx-auto w-full flex-1 px-4 py-4 pb-20">
          <h2 className="text-lg font-black text-foreground mb-4">コントリビューター投稿審査</h2>
          <AdminSubmissionReview adminUserId={adminUserId || ""} />
        </div>
      ) : activeTab === "hours" ? (
        renderBusinessHoursTab()
      ) : activeTab === "history" ? (
        renderHistoryTab()
      ) : (
      <div className={`max-w-6xl mx-auto w-full flex-1 flex flex-col px-4 py-4 gap-3 pb-20 ${selectedSeatIds.size > 0 && isMobile ? "pb-60" : ""}`}>

        {/* Sticky top action buttons + date */}
        <div className="sticky top-[57px] z-40 bg-background -mx-4 px-4 pb-2 pt-1 space-y-2 border-b border-border">
          {/* Full-width date */}
          <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
            <PopoverTrigger asChild>
              <button className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-muted/60 border border-border hover:bg-muted transition-colors">
                <CalendarDays className="w-4 h-4 text-primary" />
                <span className="text-sm font-black text-foreground">{dateLabel(selectedDate)}</span>
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 z-[70]" align="center">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => { if (date) { setSelectedDate(date); setCalendarOpen(false); } }}
                className={cn("p-3 pointer-events-auto")}
              />
            </PopoverContent>
          </Popover>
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
              <GripVertical className="w-4 h-4" /> 座席レイアウト編集
            </Button>
          </div>
        </div>


        {/* ── TIME SELECTOR: LATER / NOW ──────────── */}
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
              onClick={() => { setIsNowMode(true); setLiveMinutes(getJSTMinutes()); setSelectedDate(getJSTDate()); }}
              className={`
                relative flex-1 px-5 py-3 rounded-xl text-sm font-black transition-all
                ${isNowMode && isToday
                  ? "bg-red-500 text-white shadow-lg shadow-red-500/30 ring-2 ring-red-300"
                  : "bg-muted/50 text-foreground hover:bg-red-50 hover:text-red-600"
                }
              `}
            >
              <span className="flex items-center justify-center gap-1.5">
                <Radio className="w-3.5 h-3.5" />
                NOW
              </span>
              {isNowMode && isToday && (
                <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-white border-2 border-red-500 animate-pulse" />
              )}
            </button>
          </div>

          {/* LATER time slots */}
          {!isNowMode && (
            <div className="flex gap-1.5 overflow-x-auto pb-1 mt-3 scrollbar-none">
              {laterSlots.map(slot => {
                const isCurrentSlot = isToday && liveMinutes >= slot && liveMinutes < slot + 30;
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

        {/* ── STATUS FILTER BOXES (half-width, 2x2 grid) ─── */}
        <div className="grid grid-cols-4 gap-1.5">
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
                className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg border transition-all active:scale-95 ${
                  isActive ? s.activeBg : "bg-muted/30 border-border opacity-40"
                }`}
              >
                <div className={`w-2.5 h-2.5 rounded-full ${s.dot} shrink-0`} />
                <span className={`text-sm font-black ${s.text}`}>{s.count}</span>
                <span className={`text-[9px] font-bold ${s.text}`}>{s.label}</span>
              </button>
            );
          })}
        </div>

        {/* ── TIMETABLE or LAYOUT VIEW ──────────── */}
        {viewMode === "timetable" ? renderTimetable() : (
        isMobile ? (
          <div className="flex flex-col gap-3">
            <div className={`rounded-xl border-2 p-3 relative transition-colors ${
              isNowMode && isToday ? "bg-card border-red-200" : "bg-card border-border"
            }`}>
              {/* Floor map header with mini clock */}
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">フロアマップ</span>
                  {isNowMode && isToday && (
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-bold">
                      <Radio className="w-2.5 h-2.5" /> LIVE
                    </span>
                  )}
                </div>
                <Popover open={showClockTimePopover} onOpenChange={setShowClockTimePopover}>
                  <PopoverTrigger asChild>
                    <button className="flex items-center gap-1 px-2 py-1 rounded-lg bg-muted/60 border border-border hover:bg-muted transition-colors">
                      <Clock className="w-3 h-3 text-primary" />
                      <span className="text-[10px] font-bold text-foreground">
                        {currentStartTime}〜{currentEndTime}
                      </span>
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-64 p-3 z-[70]" align="end">
                    <p className="text-xs font-bold text-foreground mb-2">時間を変更</p>
                    <div className="flex gap-1.5 flex-wrap max-h-40 overflow-y-auto">
                      {laterSlots.map(slot => (
                        <button
                          key={slot}
                          onClick={() => { setSelectedTime(slot); setIsNowMode(false); setShowClockTimePopover(false); }}
                          className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold transition-all ${
                            selectedTime === slot && !isNowMode
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-foreground hover:bg-muted/80"
                          }`}
                        >
                          {formatTime(slot)}
                        </button>
                      ))}
                    </div>
                  </PopoverContent>
                </Popover>
              </div>

              {/* Seat type tabs for floor map */}
              <div className="flex border-b border-border mb-2">
                <button
                  onClick={() => setFloorMapActiveType("__all__")}
                  className={`flex-1 px-2 py-1.5 text-[10px] font-bold transition-all border-b-2 ${
                    floorMapActiveType === "__all__"
                      ? "text-primary border-primary"
                      : "text-muted-foreground border-transparent hover:bg-muted/50"
                  }`}
                >
                  全体 ({seats.length})
                </button>
                {Object.keys(seatsByType).map(type => {
                  const label = SEAT_TYPE_LABELS[type] || type;
                  const isActive = floorMapActiveType === type;
                  return (
                    <button
                      key={type}
                      onClick={() => setFloorMapActiveType(type)}
                      className={`flex-1 px-2 py-1.5 text-[10px] font-bold transition-all border-b-2 ${
                        isActive
                          ? "text-primary border-primary"
                          : "text-muted-foreground border-transparent hover:bg-muted/50"
                      }`}
                    >
                      {label} ({seatsByType[type].length})
                    </button>
                  );
                })}
              </div>



              <div className="overflow-x-auto" onClick={(e) => {
                if (e.target === e.currentTarget) setSelectedSeatIds(new Set());
              }}>
                <div className="relative w-full" style={{ minHeight: "320px", paddingBottom: "75%" }} onClick={(e) => {
                  if (e.target === e.currentTarget) setSelectedSeatIds(new Set());
                }}>
                  {(() => {
                    const floorSeats = floorMapActiveType === "__all__" || !floorMapActiveType
                      ? filteredSeats
                      : filteredSeats.filter(s => s.seat_type === floorMapActiveType);
                    const floorPositions = mapPositions(floorSeats as DbSeat[]);
                    return floorSeats.map(seat => {
                      const pos = floorPositions[seat.id];
                      if (!pos) return null;
                      const { status, reservation } = getSeatStatus(seat.id);
                      const isSelected = selectedSeatIds.has(seat.id);
                      const isOccupied = status === "occupied";
                      const remaining = reservation && isOccupied ? getRemainingMinutes(reservation) : null;

                      return (
                        <button
                          key={seat.id}
                          onClick={() => {
                            toggleSeatSelection(seat.id, status, seat.capacity);
                          }}
                          className={`
                            absolute rounded-xl border-2 transition-all duration-200 flex flex-col items-center justify-center gap-0.5
                            ${seatStatusColor[status]}
                            ${isOccupied && isNowMode && isToday ? "animate-pulse" : ""}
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
                          {isOccupied && remaining !== null && isNowMode && isToday ? (
                            <span className="text-[9px] font-black">{remaining <= 0 ? "超過" : `${remaining}分`}</span>
                          ) : (
                            <span className="text-[9px] font-bold opacity-60 flex items-center gap-0.5">
                              <Users className="w-2.5 h-2.5" />{seat.capacity}
                            </span>
                          )}
                          {reservation && <span className="text-xs leading-none">{reservation.animal_icon}</span>}
                        </button>
                      );
                    });
                  })()}
                </div>
              </div>
            </div>

            {selectedSeatIds.size > 0 && selectedSeat && selectedSeatInfo && (
              <div className="space-y-3">
                {renderSeatDetail()}
                {selectedSeatInfo.reservation && renderActions()}
              </div>
            )}

            {selectedSeatIds.size > 0 && selectedSeatInfo && !selectedSeatInfo.reservation && (
              <div className="bg-card rounded-xl border border-border p-4 space-y-3">
                <div className="bg-green-50 rounded-xl p-3 text-center border border-green-200">
                  <p className="text-sm font-bold text-green-700">
                    {selectedSeatIds.size > 1 ? `${selectedSeatIds.size}席空席` : "空席です"}
                  </p>
                </div>
                {suggestedSeats.length > 1 && selectedSeatIds.size <= 1 && (
                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-3">
                    <div className="flex items-center gap-1.5 mb-2">
                      <Lightbulb className="w-3.5 h-3.5 text-blue-600" />
                      <span className="text-[10px] font-bold text-blue-700">{walkInSize}名様のおすすめ座席</span>
                    </div>
                    <div className="flex gap-1.5 flex-wrap">
                      {suggestedSeats.map(s => (
                        <button
                          key={s.id}
                          onClick={() => setSelectedSeatIds(new Set([s.id]))}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                            selectedSeatIds.has(s.id)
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

            {renderUpcomingReservations()}
          </div>
        ) : (
          <div className="flex-1 flex gap-4 min-h-0">
            <div className={`flex-1 rounded-xl border-2 p-4 relative overflow-hidden transition-colors ${
              isNowMode && isToday ? "bg-card border-red-200" : "bg-card border-border"
            }`}>
              <div className="absolute top-3 left-4 right-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">フロアマップ</span>
                  {isNowMode && isToday && (
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-bold">
                      <Radio className="w-2.5 h-2.5" /> LIVE {formatTime(liveMinutes)}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-muted/60 border border-border">
                  <Clock className="w-3 h-3 text-primary" />
                  <span className="text-[10px] font-bold text-foreground">
                    {currentStartTime}〜{currentEndTime}
                  </span>
                </div>
              </div>

              <div className="relative w-full mt-7" style={{ paddingBottom: "68%" }} onClick={(e) => {
                if (e.target === e.currentTarget) setSelectedSeatIds(new Set());
              }}>
                {filteredSeats.map(seat => {
                  const pos = positions[seat.id];
                  if (!pos) return null;
                  const { status, reservation } = getSeatStatus(seat.id);
                  const isSelected = selectedSeatIds.has(seat.id);
                  const isOccupied = status === "occupied";
                  const remaining = reservation && isOccupied ? getRemainingMinutes(reservation) : null;

                  return (
                    <button
                      key={seat.id}
                      onClick={() => {
                        toggleSeatSelection(seat.id, status, seat.capacity);
                      }}
                      className={`
                        absolute rounded-xl border-2 transition-all duration-200 flex flex-col items-center justify-center gap-0.5
                        ${seatStatusColor[status]}
                        ${isOccupied && isNowMode && isToday ? "animate-pulse" : ""}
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
                      {isOccupied && remaining !== null && isNowMode && isToday ? (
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

      {/* ── MOBILE STICKY BOTTOM ACTION BAR ────── */}
      {isMobile && activeTab === "seats" && selectedSeatIds.size > 0 && selectedSeatInfo && (
        <div className="fixed bottom-14 left-0 right-0 z-[55] bg-card border-t-2 border-border px-4 py-3 shadow-[0_-4px_20px_rgba(0,0,0,0.1)]">
          {selectedSeatInfo.status === "available" ? (
            <div className="space-y-2">
              {/* Selected seats summary */}
              {selectedSeatIds.size > 1 && (
                <div className="flex items-center gap-1 flex-wrap">
                  <span className="text-[10px] font-bold text-muted-foreground">選択中:</span>
                  {Array.from(selectedSeatIds).map(id => {
                    const s = seats.find(st => st.id === id);
                    return s ? (
                      <span key={id} className="px-1.5 py-0.5 rounded bg-primary/10 text-primary text-[9px] font-bold">
                        {s.seat_name}
                      </span>
                    ) : null;
                  })}
                </div>
              )}

              {/* Party size */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-foreground">人数:</span>
                <div className="flex gap-1 flex-1">
                  {(() => {
                    const maxQuickButtons = Math.min(totalSelectedCapacity, 5);
                    const showPlusButton = totalSelectedCapacity > maxQuickButtons;
                    return (
                      <>
                        {Array.from({ length: maxQuickButtons }, (_, i) => i + 1).map(n => (
                          <button
                            key={n}
                            onClick={() => setWalkInSize(n)}
                            className={`flex-1 h-9 rounded-lg text-xs font-bold transition-all ${
                              walkInSize === n
                                ? "bg-primary text-primary-foreground shadow-md"
                                : "bg-muted text-foreground"
                            }`}
                          >
                            {n}
                          </button>
                        ))}
                        {showPlusButton && (
                          <Popover>
                            <PopoverTrigger asChild>
                              <button
                                className={`flex-1 h-9 rounded-lg text-xs font-bold transition-all ${
                                  walkInSize > maxQuickButtons
                                    ? "bg-primary text-primary-foreground shadow-md"
                                    : "bg-muted text-foreground"
                                }`}
                              >
                                {walkInSize > maxQuickButtons ? walkInSize : `${maxQuickButtons + 1}+`}
                              </button>
                            </PopoverTrigger>
                            <PopoverContent className="w-56 p-3 z-[70]" align="end">
                              <p className="text-xs font-bold text-foreground mb-2">人数を選択</p>
                              <div className="grid grid-cols-4 gap-1.5">
                                {Array.from({ length: totalSelectedCapacity - maxQuickButtons }, (_, i) => i + maxQuickButtons + 1).map(n => (
                                  <button
                                    key={n}
                                    onClick={() => setWalkInSize(n)}
                                    className={`h-9 rounded-lg text-xs font-bold transition-all ${
                                      walkInSize === n
                                        ? "bg-primary text-primary-foreground"
                                        : "bg-muted text-foreground hover:bg-muted/80"
                                    }`}
                                  >
                                    {n}
                                  </button>
                                ))}
                              </div>
                            </PopoverContent>
                          </Popover>
                        )}
                      </>
                    );
                  })()}
                </div>
              </div>

              {/* Duration selector */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-foreground shrink-0">時間:</span>
                <div className="flex gap-1 overflow-x-auto flex-1 scrollbar-none">
                  {DURATION_OPTIONS.map(dur => (
                    <button
                      key={dur}
                      onClick={() => setWalkInDuration(dur)}
                      className={`flex-shrink-0 px-2.5 py-1.5 rounded-lg text-[10px] font-bold transition-all ${
                        walkInDuration === dur
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-foreground"
                      }`}
                    >
                      {dur >= 60 ? `${Math.floor(dur / 60)}h${dur % 60 > 0 ? (dur % 60) + 'm' : ''}` : `${dur}m`}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => handleWalkIn()}
                disabled={isInserting}
                className={`w-full flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl text-sm font-black transition-all disabled:opacity-50 shadow-md active:scale-95 ${
                  !isNowMode
                    ? "bg-yellow-400 text-yellow-900"
                    : "bg-primary text-primary-foreground"
                }`}
              >
                {isInserting ? <Loader2 className="w-5 h-5 animate-spin" /> : <UserPlus className="w-5 h-5" />}
                {!isNowMode
                  ? (selectedSeatIds.size > 1 ? `${selectedSeatIds.size}席を確保する` : "この座席を確保する")
                  : (selectedSeatIds.size > 1 ? `${selectedSeatIds.size}席に案内する` : "この座席に案内する")
                }
              </button>
            </div>
          ) : (selectedSeatInfo.status === "reserved" || selectedSeatInfo.status === "occupied") && selectedSeatInfo.reservation ? (
            (() => {
              const mobileMultiReleaseCount = selectedSeatIds.size > 1
                ? Array.from(selectedSeatIds).filter(id => {
                    const { status, reservation } = getSeatStatus(id);
                    return reservation && (status === "occupied" || status === "reserved");
                  }).length
                : 0;
              return (
                <div className="space-y-2">
                  {selectedSeatIds.size > 1 && mobileMultiReleaseCount > 1 ? (
                    <button
                      onClick={() => releaseMultipleSeats()}
                      disabled={updatingId === "multi-release"}
                      className="w-full flex items-center justify-center gap-2 px-4 py-4 rounded-xl bg-blue-500 text-white text-base font-black disabled:opacity-50 active:scale-95"
                    >
                      {updatingId === "multi-release" ? <Loader2 className="w-5 h-5 animate-spin" /> : <Unlock className="w-5 h-5" />}
                      {mobileMultiReleaseCount}席をまとめて解放
                    </button>
                  ) : (
                    <div className="flex gap-2">
                      {selectedSeatInfo.status === "reserved" && (
                        <button
                          onClick={() => updateStatus(selectedSeatInfo.reservation!.id, "checked_in")}
                          disabled={updatingId === selectedSeatInfo.reservation!.id}
                          className="flex-1 flex items-center justify-center gap-2 px-3 py-4 rounded-xl bg-green-500 text-white text-sm font-black disabled:opacity-50 active:scale-95"
                        >
                          {updatingId === selectedSeatInfo.reservation!.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle className="w-5 h-5" />}
                          来店済
                        </button>
                      )}
                      <button
                        onClick={() => releaseSeat(selectedSeatInfo.reservation!.id)}
                        disabled={updatingId === selectedSeatInfo.reservation!.id}
                        className="flex-1 flex items-center justify-center gap-2 px-3 py-4 rounded-xl bg-blue-500 text-white text-sm font-black disabled:opacity-50 active:scale-95"
                      >
                        <Unlock className="w-5 h-5" />
                        解放
                      </button>
                    </div>
                  )}
                </div>
              );
            })()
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
