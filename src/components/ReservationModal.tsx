import { useState, useMemo, useEffect, useCallback } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Clock, Cat, Dog, Bird, Fish, Rabbit, Squirrel, Turtle, Bug, Loader2, CalendarDays, Users, ChevronLeft, ChevronRight, Radio, AlertCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";
import { useGoroichiSeatStatus } from "@/hooks/useGoroichiSeatStatus";

type SeatStatus = "available" | "reserved" | "occupied" | "blocked";
type SeatDisplayStatus = "available" | "reserved" | "occupied";

interface DbSeat {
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

interface ReservationModalProps {
  restaurantName: string;
  shopId?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  inline?: boolean;
}

const ANIMAL_ICONS = [
  { icon: Cat, name: "ネコ", color: "hsl(25, 80%, 50%)" },
  { icon: Dog, name: "イヌ", color: "hsl(30, 70%, 45%)" },
  { icon: Bird, name: "トリ", color: "hsl(200, 70%, 50%)" },
  { icon: Fish, name: "サカナ", color: "hsl(210, 70%, 50%)" },
  { icon: Rabbit, name: "ウサギ", color: "hsl(340, 60%, 55%)" },
  { icon: Squirrel, name: "リス", color: "hsl(20, 65%, 45%)" },
  { icon: Turtle, name: "カメ", color: "hsl(145, 55%, 40%)" },
  { icon: Bug, name: "ムシ", color: "hsl(60, 60%, 45%)" },
];

const seatStatusColor: Record<SeatDisplayStatus, string> = {
  available: "bg-green-100 border-green-400 text-green-800",
  reserved: "bg-yellow-100 border-yellow-400 text-yellow-800",
  occupied: "bg-red-200 border-red-500 text-red-900",
};

const timeToMinutes = (t: string) => {
  const [h, m] = t.slice(0, 5).split(":").map(Number);
  return h * 60 + m;
};

const mapPosition = (seat: DbSeat, allSeats: DbSeat[]) => {
  const minX = Math.min(...allSeats.map(s => s.x));
  const maxX = Math.max(...allSeats.map(s => s.x + s.width));
  const minY = Math.min(...allSeats.map(s => s.y));
  const maxY = Math.max(...allSeats.map(s => s.y + s.height));
  const rangeX = maxX - minX || 1;
  const rangeY = maxY - minY || 1;
  const padding = 4;
  const usable = 100 - padding * 2;
  return {
    x: padding + ((seat.x - minX) / rangeX) * usable,
    y: padding + ((seat.y - minY) / rangeY) * usable,
    w: Math.max(14, (seat.width / rangeX) * usable),
    h: Math.max(12, (seat.height / rangeY) * usable),
  };
};

// ---- Goroichi (五郎一ホーチミン店) demo layout override ----
// Physical layout has only 5 active seats matching seat_status: C01/C02/C03 + T01(4人) + T02(2人).
// Map them onto the existing DB seats by seat_name so reservations still work.
const GOROICHI_SHOP_ID = "b0a31bcb-9812-41ac-a742-df488811e890";
const GOROICHI_LAYOUT: Record<string, { x: number; y: number; w: number; h: number; displayName: string }> = {
  // Counter (right side, L-shape) — C03 left, C02 mid, C01 right
  "カウンター3": { x: 46, y: 38, w: 14, h: 20, displayName: "C03" },
  "カウンター2": { x: 64, y: 38, w: 14, h: 20, displayName: "C02" },
  "カウンター1": { x: 82, y: 38, w: 14, h: 20, displayName: "C01" },
  // Tables (bottom-left)
  "テーブルA":   { x: 32, y: 72, w: 24, h: 22, displayName: "T01 4人" },
  "テーブルC":   { x: 6,  y: 72, w: 22, h: 22, displayName: "T02 2人" },
};
const goroichiPosition = (seat: DbSeat) => GOROICHI_LAYOUT[seat.seat_name] ?? null;

// Map a Goroichi DbSeat to its sensor seat_id (C01/C02/C03/T01/T02)
const goroichiSensorSeatId = (seat: DbSeat): string | null => {
  const layout = GOROICHI_LAYOUT[seat.seat_name];
  if (!layout) return null;
  return layout.displayName.split(" ")[0];
};

const computeEndTime = (startTime: string, durationMin: number = 120): string => {
  const [h, m] = startTime.split(":").map(Number);
  const totalMin = h * 60 + m + durationMin;
  const endH = Math.floor(totalMin / 60) % 24;
  const endM = totalMin % 60;
  return `${endH.toString().padStart(2, "0")}:${endM.toString().padStart(2, "0")}`;
};

const DAY_NAMES = ["日", "月", "火", "水", "木", "金", "土"];

const formatDateForDb = (date: Date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const formatDateLabel = (date: Date) => {
  return `${date.getMonth() + 1}/${date.getDate()} (${DAY_NAMES[date.getDay()]})`;
};

const generateTimeSlots = (openTime?: string, closeTime?: string) => {
  const startMin = openTime ? timeToMinutes(openTime) : 11 * 60;
  const endMin = closeTime ? timeToMinutes(closeTime) : 23 * 60;
  const slots: string[] = [];
  for (let m = startMin; m < endMin; m += 30) {
    const h = Math.floor(m / 60);
    const min = m % 60;
    slots.push(`${h.toString().padStart(2, "0")}:${min.toString().padStart(2, "0")}`);
  }
  return slots;
};

const ReservationModal = ({ restaurantName, shopId, open, onOpenChange, inline = false }: ReservationModalProps) => {
  const { toast } = useToast();
  const { t } = useLanguage();

  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [selectedTime, setSelectedTime] = useState("19:00");
  const [selectedSeatId, setSelectedSeatId] = useState<string | null>(null);
  const [reservationName, setReservationName] = useState("");
  const [partySize, setPartySize] = useState<number>(1);
  const [step, setStep] = useState<"map" | "confirm" | "naming" | "done">("map");
  const [assignedAnimal, setAssignedAnimal] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showLargePartyModal, setShowLargePartyModal] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [isLiveMode, setIsLiveMode] = useState<boolean | null>(null);

  const [dbSeats, setDbSeats] = useState<DbSeat[]>([]);
  const [reservations, setReservations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [shopOpenTime, setShopOpenTime] = useState<string | undefined>();
  const [shopCloseTime, setShopCloseTime] = useState<string | undefined>();
  const [totalSeats, setTotalSeats] = useState<number>(20);
  const [reservationDuration, setReservationDuration] = useState<number>(120);

  // Real-time sensor data for Goroichi (used in LIVE mode)
  const { data: sensorRows } = useGoroichiSeatStatus();
  const sensorMap = useMemo(() => {
    const m = new Map<string, { is_occupied: boolean | null; updated_at: string | null }>();
    (sensorRows ?? []).forEach((r) => m.set(r.seat_id, { is_occupied: r.is_occupied, updated_at: r.updated_at }));
    return m;
  }, [sensorRows]);

  // Current VN minutes for LIVE mode
  const [liveMinutes, setLiveMinutes] = useState(() => {
    const now = new Date();
    const jst = new Date(now.getTime() + (7 * 60 + now.getTimezoneOffset()) * 60000);
    return jst.getHours() * 60 + jst.getMinutes();
  });

  // Tick live clock
  useEffect(() => {
    if (!isLiveMode) return;
    const iv = setInterval(() => {
      const now = new Date();
      const jst = new Date(now.getTime() + (7 * 60 + now.getTimezoneOffset()) * 60000);
      setLiveMinutes(jst.getHours() * 60 + jst.getMinutes());
    }, 15000);
    return () => clearInterval(iv);
  }, [isLiveMode]);

  const reservationDate = formatDateForDb(selectedDate);
  const timeSlots = useMemo(() => generateTimeSlots(shopOpenTime, shopCloseTime), [shopOpenTime, shopCloseTime]);

  const availableTimeSlots = useMemo(() => {
    const now = new Date();
    const todayStr = formatDateForDb(now);
    if (reservationDate !== todayStr) return timeSlots;
    const currentMin = now.getHours() * 60 + now.getMinutes();
    return timeSlots.filter(t => timeToMinutes(t) > currentMin);
  }, [timeSlots, reservationDate]);

  const fetchData = useCallback(async () => {
    if (!shopId) return;
    setLoading(true);

    const [seatsRes, reservationsRes, shopRes, durationRes] = await Promise.all([
      supabase.from("seats").select("*").eq("is_active", true).eq("shop_id", shopId).order("display_order", { ascending: true }),
      supabase.from("reservations").select("*").eq("reservation_date", reservationDate).eq("shop_id", shopId).in("status", ["confirmed", "checked_in", "occupied"]),
      supabase.from("shops").select("open_time, close_time, total_seats").eq("id", shopId).single(),
      supabase.from("shop_settings").select("setting_value").eq("shop_id", shopId).eq("setting_key", "reservation_duration").maybeSingle(),
    ]);
    if (durationRes.data) setReservationDuration(parseInt(durationRes.data.setting_value) || 120);

    if (seatsRes.data) {
      let seats = seatsRes.data as DbSeat[];
      if (shopId === GOROICHI_SHOP_ID) {
        // Keep only the 5 seats that exist in the real layout
        seats = seats.filter((s) => GOROICHI_LAYOUT[s.seat_name]);
      }
      setDbSeats(seats);
    }
    if (reservationsRes.data) setReservations(reservationsRes.data);
    if (shopRes.data) {
      setShopOpenTime(shopRes.data.open_time || undefined);
      setShopCloseTime(shopRes.data.close_time || undefined);
      setTotalSeats(shopRes.data.total_seats || dbSeats.reduce((sum, s) => sum + s.capacity, 0) || 20);
      // Auto-switch LIVE/LATER based on open hours (only on first load)
      if (isLiveMode === null) {
        const openMin = shopRes.data.open_time ? timeToMinutes(shopRes.data.open_time) : null;
        const closeMin = shopRes.data.close_time ? timeToMinutes(shopRes.data.close_time) : null;
        const now = new Date();
        const jst = new Date(now.getTime() + (7 * 60 + now.getTimezoneOffset()) * 60000);
        const currentMin = jst.getHours() * 60 + jst.getMinutes();
        if (openMin !== null && closeMin !== null && currentMin >= openMin && currentMin < closeMin) {
          setIsLiveMode(true);
        } else {
          setIsLiveMode(false);
        }
      }
    }
    setLoading(false);
  }, [shopId, reservationDate]);

  useEffect(() => {
    if (open && shopId) fetchData();
  }, [open, shopId, fetchData]);

  useEffect(() => {
    if (!open || !shopId) return;
    const channel = supabase
      .channel(`reservations-${shopId}-${reservationDate}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "reservations", filter: `shop_id=eq.${shopId}` }, () => fetchData())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [open, shopId, reservationDate, fetchData]);

  const getSeatStatus = useCallback((seatId: string): { status: SeatDisplayStatus; reservation?: any } => {
    if (isLiveMode) {
      // Goroichi: override with real-time sensor data when available
      if (shopId === GOROICHI_SHOP_ID) {
        const seat = dbSeats.find((s) => s.id === seatId);
        const sensorId = seat ? goroichiSensorSeatId(seat) : null;
        if (sensorId) {
          const sensor = sensorMap.get(sensorId);
          if (sensor && sensor.is_occupied != null) {
            return { status: sensor.is_occupied ? "occupied" : "available" };
          }
        }
      }
      // LIVE mode: check against current time
      const matching = reservations.filter(r =>
        r.seat_id === seatId && r.status !== "cancelled" && r.status !== "completed"
      );
      for (const r of matching) {
        const rStart = timeToMinutes(r.start_time);
        const rEnd = timeToMinutes(r.end_time);
        if (rStart <= liveMinutes && rEnd > liveMinutes) {
          if (r.status === "checked_in" || r.status === "occupied") return { status: "occupied", reservation: r };
          return { status: "occupied", reservation: r }; // confirmed but in range = in use
        }
        if (rStart > liveMinutes) {
          return { status: "reserved", reservation: r }; // future booking
        }
      }
      return { status: "available" };
    }

    // Normal time-based mode
    const selected = timeToMinutes(selectedTime);
    const selectedEnd = selected + reservationDuration;

    const matching = reservations.filter(r =>
      r.seat_id === seatId && r.status !== "cancelled" && r.status !== "completed"
    );

    for (const r of matching) {
      const rStart = timeToMinutes(r.start_time);
      const rEnd = timeToMinutes(r.end_time);
      if (rStart < selectedEnd && rEnd > selected) {
        if (r.status === "checked_in" || r.status === "occupied") return { status: "occupied", reservation: r };
        return { status: "reserved", reservation: r };
      }
    }
    return { status: "available" };
  }, [reservations, selectedTime, isLiveMode, liveMinutes, shopId, dbSeats, sensorMap, reservationDuration]);

  const handleSeatClick = (seat: DbSeat) => {
    const { status } = getSeatStatus(seat.id);
    if (status !== "available") return;
    if (selectedSeatId === seat.id) { setSelectedSeatId(null); return; }
    // Capacity check: block if party size exceeds seat capacity
    if (partySize > seat.capacity) {
      toast({ title: "選択した席の定員を超えています", description: `この席は${seat.capacity}名までです`, variant: "destructive" });
      return;
    }
    setSelectedSeatId(seat.id);
    setAssignedAnimal(Math.floor(Math.random() * ANIMAL_ICONS.length));
  };

  const selectedSeat = dbSeats.find(s => s.id === selectedSeatId);

  const handleReserve = () => {
    if (!selectedSeatId) return;
    const seat = dbSeats.find(s => s.id === selectedSeatId);
    if (seat && partySize > seat.capacity) {
      toast({ title: "選択した席の定員を超えています", description: `この席は${seat.capacity}名までです。人数を減らすか別の席を選んでください。`, variant: "destructive" });
      return;
    }
    setStep("confirm");
  };
  const handleConfirmToNaming = () => { setStep("naming"); };

  const handleFinalConfirm = async () => {
    if (!reservationName.trim()) { toast({ title: "予約名を入力してください", variant: "destructive" }); return; }
    if (!selectedSeatId) { toast({ title: "席が選択されていません", variant: "destructive" }); return; }

    setIsSubmitting(true);
    const animal = ANIMAL_ICONS[assignedAnimal];
    const endTime = computeEndTime(selectedTime, reservationDuration);
    const finalPartySize = partySize || selectedSeat?.capacity || 1;

    try {
      const { data: latestReservations, error: checkError } = await supabase
        .from("reservations").select("*").eq("shop_id", shopId!).eq("seat_id", selectedSeatId)
        .eq("reservation_date", reservationDate).in("status", ["confirmed", "checked_in", "occupied"]);

      if (checkError) { toast({ title: "予約状況の確認に失敗しました", variant: "destructive" }); setIsSubmitting(false); return; }

      const requestStart = timeToMinutes(selectedTime);
      const requestEnd = timeToMinutes(endTime);
      const conflicting = (latestReservations || []).filter((r: any) => {
        const rStart = timeToMinutes(r.start_time);
        const rEnd = timeToMinutes(r.end_time);
        return rStart < requestEnd && rEnd > requestStart;
      });

      if (conflicting.length > 0) {
        toast({ title: "この席はすでに予約されています", description: "別の席または時間をお選びください。", variant: "destructive" });
        await fetchData(); setStep("map"); setSelectedSeatId(null); setIsSubmitting(false); return;
      }

      const { data, error } = await supabase.from("reservations").insert({
        shop_id: shopId || null, seat_id: selectedSeatId, reservation_date: reservationDate,
        start_time: selectedTime, end_time: endTime, party_size: finalPartySize,
        animal_icon: animal.name, passphrase: `${animal.name}・${reservationName}`,
        reservation_name: reservationName, status: "confirmed",
      }).select().single();

      if (error) { toast({ title: "予約に失敗しました", description: error.message, variant: "destructive" }); setIsSubmitting(false); return; }
      toast({ title: "予約が完了しました！" });
      await fetchData(); setStep("done");
    } catch (err) {
      toast({ title: "エラーが発生しました", variant: "destructive" });
    } finally { setIsSubmitting(false); }
  };

  const handleClose = (o: boolean) => {
    if (!o) { setStep("map"); setSelectedSeatId(null); setReservationName(""); setCalendarOpen(false); setIsLiveMode(false); }
    onOpenChange(o);
  };

  const AnimalIcon = ANIMAL_ICONS[assignedAnimal].icon;
  const animalColor = ANIMAL_ICONS[assignedAnimal].color;
  const dateStr = `${formatDateLabel(selectedDate)} ${selectedTime}`;

  // Navigate date
  const goToPrevDay = () => {
    const prev = new Date(selectedDate);
    prev.setDate(prev.getDate() - 1);
    const today = new Date(); today.setHours(0,0,0,0);
    if (prev >= today) setSelectedDate(prev);
  };
  const goToNextDay = () => {
    const next = new Date(selectedDate);
    next.setDate(next.getDate() + 1);
    setSelectedDate(next);
  };

  const content = (
    <>
        {step === "map" && (
          <div className="flex flex-col" style={{ maxHeight: inline ? undefined : "85vh" }}>
            {/* Header */}
            <div className="px-4 pt-4 pb-2">
              <h2 className="text-base font-black text-foreground">{restaurantName}</h2>
              <div className="flex items-center justify-between mt-1">
              <p className="text-xs text-muted-foreground">{t("reservation.seatMap")}</p>
                <div className="flex items-center gap-3">
                  {[
                    { label: t("reservation.vacant"), cls: "bg-green-100 border-green-400" },
                    { label: t("reservation.inUse"), cls: "bg-red-200 border-red-500" },
                    { label: t("reservation.booked"), cls: "bg-yellow-100 border-yellow-400" },
                  ].map(({ label, cls }) => (
                    <div key={label} className="flex items-center gap-1">
                      <span className={`w-2.5 h-2.5 rounded-full border ${cls}`} />
                      <span className="text-[9px] text-muted-foreground">{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="px-4 pb-2 space-y-2 overflow-y-auto flex-1">
              {/* Date row - full width, tappable to open calendar */}
              <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                <PopoverTrigger asChild>
                  <button className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-muted border border-border hover:bg-muted/80 transition-colors">
                    <button onClick={(e) => { e.stopPropagation(); goToPrevDay(); }} className="p-1 rounded-lg hover:bg-background">
                      <ChevronLeft className="w-4 h-4 text-muted-foreground" />
                    </button>
                    <div className="flex items-center gap-2">
                      <CalendarDays className="w-4 h-4 text-primary" />
                      <span className="text-sm font-black text-foreground">{formatDateLabel(selectedDate)}</span>
                    </div>
                    <button onClick={(e) => { e.stopPropagation(); goToNextDay(); }} className="p-1 rounded-lg hover:bg-background">
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </button>
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 z-[70]" align="center">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => { if (date) { setSelectedDate(date); setCalendarOpen(false); } }}
                    disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                    className={cn("p-3 pointer-events-auto")}
                  />
                </PopoverContent>
              </Popover>

              {/* LIVE / LATER toggle - LIVE first when within open hours */}
              <div className="flex gap-2">
                <button
                  onClick={() => { setIsLiveMode(true); setSelectedSeatId(null); }}
                  className={`relative flex-1 px-4 py-2 rounded-xl text-xs font-black transition-all ${
                    isLiveMode
                      ? "bg-red-500 text-white shadow-lg shadow-red-500/30 ring-2 ring-red-300"
                      : "bg-muted text-muted-foreground hover:bg-red-50 hover:text-red-600"
                  }`}
                >
                  <span className="flex items-center justify-center gap-1.5">
                    <Radio className="w-3.5 h-3.5" />
                    LIVE
                  </span>
                </button>
                <button
                  onClick={() => { setIsLiveMode(false); setSelectedSeatId(null); }}
                  className={`relative flex-1 px-4 py-2 rounded-xl text-xs font-black transition-all ${
                    !isLiveMode ? "bg-primary text-primary-foreground shadow-md" : "bg-muted text-muted-foreground hover:bg-primary/10"
                  }`}
                >
                  LATER
                </button>
              </div>

              {/* Time slots - only when not in LIVE mode */}
              {!isLiveMode && (
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-primary shrink-0" />
                  <div className="flex gap-1 flex-wrap">
                    {availableTimeSlots.map(t => (
                      <button
                        key={t}
                        onClick={() => { setSelectedTime(t); setSelectedSeatId(null); }}
                        className={`px-2 py-1 rounded-md text-[10px] font-bold transition-all ${
                          selectedTime === t
                            ? "bg-primary text-primary-foreground"
                            : "bg-primary/10 text-primary hover:bg-primary/20"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-0.5 pl-5">
                {isLiveMode ? (
                  <p className="text-[9px] text-red-500 font-bold flex items-center gap-1">
                    <Radio className="w-3 h-3" /> {t("reservation.liveStatus")}
                  </p>
                ) : (
                  <p className="text-[9px] text-muted-foreground">🕐 {t("reservation.timeRule")}（{selectedTime} 〜 {computeEndTime(selectedTime, reservationDuration)}）</p>
                )}
              </div>

              {/* Floor plan */}
              <div className="w-full">
                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-primary" />
                  </div>
                ) : dbSeats.length === 0 ? (
                  <div className="flex items-center justify-center py-8 text-sm text-muted-foreground">
                    {t("reservation.noSeats")}
                  </div>
                ) : (
                  <div className="relative">
                    {/* Outside business hours overlay for LIVE mode */}
                    {isLiveMode && (() => {
                      const openMin = shopOpenTime ? timeToMinutes(shopOpenTime) : null;
                      const closeMin = shopCloseTime ? timeToMinutes(shopCloseTime) : null;
                      if (openMin !== null && closeMin !== null && (liveMinutes < openMin || liveMinutes >= closeMin)) {
                        return (
                          <div className="absolute inset-0 z-20 rounded-xl bg-background/80 backdrop-blur-sm flex flex-col items-center justify-center gap-2">
                            <AlertCircle className="w-8 h-8 text-muted-foreground" />
                            <p className="text-sm font-black text-foreground">{t("reservation.outsideHours")}</p>
                            <p className="text-[10px] text-muted-foreground text-center px-4">{t("reservation.outsideHoursDesc")}</p>
                          </div>
                        );
                      }
                      return null;
                    })()}
                    <div
                      className={`relative bg-muted/30 rounded-xl border w-full ${isLiveMode ? "border-red-200 border-2" : "border-border"}`}
                      style={{ aspectRatio: "4/3" }}
                      onClick={(e) => { if (e.target === e.currentTarget) setSelectedSeatId(null); }}
                    >
                      {shopId === GOROICHI_SHOP_ID && (
                        <>
                          {/* L-shaped counter (decorative) */}
                          <div
                            className="absolute pointer-events-none"
                            style={{
                              left: "55%", top: "0%", width: "10%", height: "30%",
                              background: "hsla(215, 60%, 45%, 0.55)", borderRadius: 4,
                            }}
                          />
                          <div
                            className="absolute pointer-events-none"
                            style={{
                              left: "40%", top: "22%", width: "60%", height: "10%",
                              background: "hsla(215, 60%, 45%, 0.55)", borderRadius: 4,
                            }}
                          />
                          {/* Entrance */}
                          <div
                            className="absolute pointer-events-none flex items-center justify-center text-white font-bold"
                            style={{
                              right: 4, bottom: 4, width: "20%", height: "12%",
                              background: "hsla(215, 60%, 45%, 0.45)", borderRadius: 4, fontSize: 10,
                            }}
                          >
                            入口
                          </div>
                        </>
                      )}
                      {dbSeats.map(seat => {
                        const goroPos = shopId === GOROICHI_SHOP_ID ? goroichiPosition(seat) : null;
                        const pos = goroPos ?? mapPosition(seat, dbSeats);
                        const displayName = goroPos?.displayName ?? seat.seat_name;
                        const { status, reservation } = getSeatStatus(seat.id);
                        const isSelected = selectedSeatId === seat.id;
                        const isAvailable = status === "available";

                        const animalEntry = reservation ? ANIMAL_ICONS.find(a => a.name === reservation.animal_icon) : null;
                        const AnimalSeatIcon = animalEntry?.icon;
                        const animalSeatColor = animalEntry?.color;

                        return (
                          <button
                            key={seat.id}
                            onClick={() => handleSeatClick(seat)}
                            disabled={!isAvailable && !isSelected}
                            className={`
                              absolute rounded-xl border-2 transition-all duration-200 flex flex-col items-center justify-center gap-0.5
                              ${seatStatusColor[status]}
                              ${isSelected ? "ring-4 ring-yellow-400 scale-105 z-10 shadow-lg border-yellow-500" : "hover:shadow-md"}
                              ${!isAvailable && !isSelected ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}
                            `}
                            style={{
                              left: `${pos.x}%`, top: `${pos.y}%`, width: `${pos.w}%`, height: `${pos.h}%`,
                              minWidth: "48px", minHeight: "44px",
                            }}
                          >
                            <span className="text-[10px] font-black leading-tight truncate w-full px-1">{displayName}</span>
                            {AnimalSeatIcon ? (
                              <AnimalSeatIcon className="w-4 h-4" style={{ color: animalSeatColor }} />
                            ) : reservation ? (
                              <span className="text-xs leading-none">{reservation.animal_icon}</span>
                            ) : (
                              <span className="text-[9px] font-bold opacity-60">{seat.capacity}{t("reservation.pax")}</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Party size selector - below floor map */}
              <div className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-primary shrink-0" />
                <span className="text-xs font-bold text-foreground shrink-0">{t("reservation.partySize")}:</span>
                <div className="flex gap-1 flex-1">
                  {[1, 2, 3, 4].map(n => (
                    <button
                      key={n}
                      onClick={() => setPartySize(n)}
                      className={`flex-1 h-8 rounded-lg text-xs font-bold transition-all ${
                        partySize === n
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-foreground hover:bg-muted/80"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                  <button
                    onClick={() => setShowLargePartyModal(true)}
                    className={`flex-1 h-8 rounded-lg text-xs font-bold transition-all ${
                      partySize >= 5
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-foreground hover:bg-muted/80"
                    }`}
                  >
                    {partySize >= 5 ? `${partySize}` : "5+"}
                  </button>
                </div>
              </div>

              {/* Bottom bar */}
              <div className="pb-2">
                {selectedSeatId && selectedSeat ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">{t("reservation.seatLabel")}: <span className="font-bold text-foreground">{selectedSeat.seat_name}</span></span>
                        <span className="text-xs text-muted-foreground">{t("reservation.time")}: <span className="font-bold text-foreground">{selectedTime}</span></span>
                        <span className="text-xs text-muted-foreground">{t("reservation.partySize")}: <span className="font-bold text-foreground">{partySize}{t("reservation.pax")}</span></span>
                      </div>
                      <Button onClick={handleReserve} className="font-bold rounded-lg h-9 px-6 text-xs shrink-0">
                        {t("reservation.reserve")}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <p className="text-[10px] text-muted-foreground text-center">
                    👆 {t("reservation.tapSeat")}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Large party size modal */}
        <Dialog open={showLargePartyModal} onOpenChange={setShowLargePartyModal}>
          <DialogContent className="max-w-xs rounded-2xl p-4">
            <h3 className="text-sm font-black text-foreground text-center mb-3">{t("reservation.selectPartySize")}</h3>
            <div className="grid grid-cols-4 gap-2">
              {Array.from({ length: Math.max(1, totalSeats - 4) }, (_, i) => i + 5).map(n => (
                <button
                  key={n}
                  onClick={() => { setPartySize(n); setShowLargePartyModal(false); }}
                  className={`h-10 rounded-lg text-sm font-bold transition-all ${
                    partySize === n
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-foreground hover:bg-muted/80"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </DialogContent>
        </Dialog>

        {step === "confirm" && (
          <div className="p-6 space-y-4">
            <button onClick={() => setStep("map")} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-4 h-4" /> {t("generic.back")}
            </button>
            <h2 className="text-lg font-black text-foreground text-center">{t("reservation.confirm")}</h2>
            <div className="bg-muted/50 rounded-xl p-4 space-y-3">
              {[
                { label: t("generic.storeName"), value: restaurantName },
                { label: t("generic.dateTime"), value: dateStr },
                { label: t("reservation.partySize"), value: `${partySize}${t("reservation.pax")}` },
                { label: t("reservation.seatLabel"), value: selectedSeat?.seat_name || "" },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{label}</span>
                  <span className="font-bold text-foreground">{value}</span>
                </div>
              ))}
            </div>
            <Button onClick={handleConfirmToNaming} className="w-full bg-primary text-primary-foreground font-bold rounded-xl h-12">
              {t("reservation.confirmBtn")}
            </Button>
          </div>
        )}

        {step === "naming" && (
          <div className="p-6 space-y-4">
            <button onClick={() => setStep("confirm")} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-4 h-4" /> {t("generic.back")}
            </button>
            <div className="text-center space-y-1">
              <h2 className="text-lg font-black text-foreground">{t("reservation.name")}</h2>
            </div>
            <div className="flex items-center gap-4 bg-muted/30 rounded-xl p-4 border border-border">
              <div className="w-20 h-20 rounded-xl border-2 flex items-center justify-center shrink-0" style={{ borderColor: animalColor, background: `${animalColor}15` }}>
                <AnimalIcon className="w-12 h-12" style={{ color: animalColor }} />
              </div>
              <div className="flex-1 space-y-2">
                <p className="text-sm text-muted-foreground">{t("reservation.enterNamePrompt")}</p>
                <input
                  type="text" value={reservationName} onChange={(e) => setReservationName(e.target.value)}
                  placeholder={t("reservation.name")}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
            </div>
            <div className="bg-muted/50 rounded-xl p-4 grid grid-cols-2 gap-2">
              {[
                { label: t("generic.storeName"), value: restaurantName },
                { label: t("generic.dateTime"), value: dateStr },
                { label: t("reservation.partySize"), value: `${partySize}${t("reservation.pax")}` },
              ].map(({ label, value }) => (
                <div key={label} className="text-sm">
                  <span className="text-muted-foreground text-xs">{label}</span>
                  <p className="font-bold text-foreground truncate">{value}</p>
                </div>
              ))}
            </div>
            <Button onClick={handleFinalConfirm} disabled={!reservationName.trim() || isSubmitting} className="w-full bg-primary text-primary-foreground font-bold rounded-xl h-12">
              {isSubmitting ? t("reservation.booking") : t("reservation.confirmFinal")}
            </Button>
          </div>
        )}

        {step === "done" && (
          <div className="p-6 space-y-4 text-center">
            <div className="text-4xl">✅</div>
            <h2 className="text-lg font-black text-foreground">{t("reservation.done")}</h2>
            <p className="text-sm text-muted-foreground">{t("reservation.showAtStore")}</p>
            <div className="mx-auto w-24 h-24 rounded-2xl flex items-center justify-center" style={{ borderColor: animalColor, background: `${animalColor}15`, borderWidth: 3, borderStyle: "solid" }}>
              <AnimalIcon className="w-14 h-14" style={{ color: animalColor }} />
            </div>
            <p className="text-base font-black text-foreground">「{reservationName}」</p>
            <div className="bg-muted/50 rounded-xl p-4 space-y-2 text-left">
              {[
                { label: t("generic.reservationName"), value: reservationName },
                { label: t("generic.storeName"), value: restaurantName },
                { label: t("generic.dateTime"), value: dateStr },
                { label: t("reservation.seatLabel"), value: selectedSeat?.seat_name || "" },
                { label: t("reservation.partySize"), value: `${partySize}${t("reservation.pax")}` },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{label}</span>
                  <span className="font-bold text-foreground">{value}</span>
                </div>
              ))}
            </div>
            <Button onClick={() => handleClose(false)} className="w-full rounded-xl h-12" variant="outline">{t("reservation.close")}</Button>
          </div>
        )}
    </>
  );

  if (inline) {
    return <div className="rounded-2xl border border-border overflow-hidden bg-background">{content}</div>;
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg p-0 gap-0 rounded-2xl border-none overflow-hidden">
        {content}
      </DialogContent>
    </Dialog>
  );
};

export default ReservationModal;
