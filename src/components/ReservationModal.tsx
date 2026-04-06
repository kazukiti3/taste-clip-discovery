import { useState, useMemo, useEffect, useCallback } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Clock, Cat, Dog, Bird, Fish, Rabbit, Squirrel, Turtle, Bug, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

type SeatStatus = "available" | "reserved";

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

interface TableData {
  id: string;
  dbSeatId: string;
  label: string;
  seats: SeatStatus[];
  capacity: number;
  type: "table" | "counter" | "booth";
  x: number;
  y: number;
  w: number;
  h: number;
}

interface ReservationModalProps {
  restaurantName: string;
  shopId?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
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

const statusColor = (s: SeatStatus) =>
  s === "available" ? "hsl(0, 0%, 95%)" : "hsl(45, 93%, 47%)";

const tableColor = (seats: SeatStatus[]) => {
  const hasAvailable = seats.some(s => s === "available");
  return hasAvailable ? "hsl(0, 0%, 95%)" : "hsl(45, 93%, 47%)";
};

const timeToMinutes = (t: string) => {
  const [h, m] = t.slice(0, 5).split(":").map(Number);
  return h * 60 + m;
};

const mapSeatType = (dbType: string): "table" | "counter" | "booth" => {
  if (dbType === "box") return "booth";
  if (dbType === "counter") return "counter";
  return "table";
};

// Map DB positions (pixel-based) to percentage positions for the floor plan
const mapPosition = (seat: DbSeat, allSeats: DbSeat[]) => {
  // Find bounds
  const minX = Math.min(...allSeats.map(s => s.x));
  const maxX = Math.max(...allSeats.map(s => s.x + s.width));
  const minY = Math.min(...allSeats.map(s => s.y));
  const maxY = Math.max(...allSeats.map(s => s.y + s.height));
  const rangeX = maxX - minX || 1;
  const rangeY = maxY - minY || 1;

  const padding = 8;
  const usable = 100 - padding * 2;

  return {
    x: padding + ((seat.x - minX) / rangeX) * usable,
    y: 18 + ((seat.y - minY) / rangeY) * (usable - 10), // offset for header labels
    w: Math.max(15, (seat.width / rangeX) * usable),
    h: Math.max(8, (seat.height / rangeY) * (usable - 10)),
  };
};

const computeEndTime = (startTime: string): string => {
  const [h, m] = startTime.split(":").map(Number);
  const totalMin = h * 60 + m + 120;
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

interface TimeSlotItem {
  time: string;
  date: Date;
  dateDb: string;
  label: string;
  dayLabel: "today" | "tomorrow";
}

const buildTimeSlots = (): TimeSlotItem[] => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const baseTimes = ["17:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30"];
  const slots: TimeSlotItem[] = [];

  for (const t of baseTimes) {
    const [h, m] = t.split(":").map(Number);
    // Today slots: only if the time is in the future
    const slotDate = new Date(today);
    slotDate.setHours(h, m, 0, 0);
    if (slotDate > now) {
      slots.push({
        time: t,
        date: today,
        dateDb: formatDateForDb(today),
        label: `${formatDateLabel(today)} ${t}`,
        dayLabel: "today",
      });
    }
  }

  for (const t of baseTimes) {
    slots.push({
      time: t,
      date: tomorrow,
      dateDb: formatDateForDb(tomorrow),
      label: `${formatDateLabel(tomorrow)} ${t}`,
      dayLabel: "tomorrow",
    });
  }

  return slots;
};

const ReservationModal = ({ restaurantName, shopId, open, onOpenChange }: ReservationModalProps) => {
  const { toast } = useToast();
  const allTimeSlots = useMemo(() => buildTimeSlots(), []);
  const [selectedSlotIdx, setSelectedSlotIdx] = useState(0);
  const [selectedTable, setSelectedTable] = useState<string | null>(null);
  const [selectedSeatId, setSelectedSeatId] = useState<string | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<Set<number>>(new Set());
  const [reservationName, setReservationName] = useState("");
  const [step, setStep] = useState<"map" | "confirm" | "naming" | "done">("map");
  const [assignedAnimal, setAssignedAnimal] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [dbSeats, setDbSeats] = useState<DbSeat[]>([]);
  const [reservations, setReservations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const selectedSlot = allTimeSlots[selectedSlotIdx] || allTimeSlots[0];
  const selectedTime = selectedSlot?.time || "19:00";
  const reservationDate = selectedSlot?.dateDb || formatDateForDb(new Date());
  const dateStr = selectedSlot?.label || "";
  const todaySlots = allTimeSlots.filter(s => s.dayLabel === "today");
  const tomorrowSlots = allTimeSlots.filter(s => s.dayLabel === "tomorrow");

  const fetchData = useCallback(async () => {
    if (!shopId) return;
    setLoading(true);

    const [seatsRes, reservationsRes] = await Promise.all([
      supabase
        .from("seats")
        .select("*")
        .eq("is_active", true)
        .eq("shop_id", shopId)
        .order("display_order", { ascending: true }),
      supabase
        .from("reservations")
        .select("*")
        .eq("reservation_date", reservationDate)
        .eq("status", "confirmed")
        .eq("shop_id", shopId),
    ]);

    if (seatsRes.data) {
      console.log("ReservationModal: Fetched seats:", seatsRes.data);
      setDbSeats(seatsRes.data as DbSeat[]);
    }
    if (reservationsRes.data) {
      console.log("ReservationModal: Fetched reservations:", reservationsRes.data);
      setReservations(reservationsRes.data);
    }
    setLoading(false);
  }, [shopId, reservationDate]);

  useEffect(() => {
    if (open && shopId) {
      fetchData();
    }
  }, [open, shopId, fetchData]);

  // Real-time subscription for reservation changes (e.g. restaurant-side bookings)
  useEffect(() => {
    if (!open || !shopId) return;
    const channel = supabase
      .channel(`reservations-${shopId}-${reservationDate}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "reservations",
          filter: `shop_id=eq.${shopId}`,
        },
        () => {
          fetchData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [open, shopId, reservationDate, fetchData]);

  // Build layout from DB seats + reservations
  const layout = useMemo((): TableData[] => {
    if (dbSeats.length === 0) return [];
    const result: TableData[] = [];

    for (const seat of dbSeats) {
      const type = mapSeatType(seat.seat_type);
      const pos = mapPosition(seat, dbSeats);

      // Find reservations overlapping selectedTime for this seat
      const seatReservations = reservations.filter((r) => {
        if (r.seat_id !== seat.id) return false;
        const rStart = timeToMinutes(r.start_time);
        const rEnd = timeToMinutes(r.end_time);
        const selected = timeToMinutes(selectedTime);
        return rStart <= selected && rEnd > selected;
      });

      if (type === "counter") {
        // Counter: each position is an individual seat
        const counterWidth = pos.w / seat.capacity;
        for (let i = 0; i < seat.capacity; i++) {
          const positionReserved = i < seatReservations.length;
          const status: SeatStatus = positionReserved ? "reserved" : "available";
          result.push({
            id: `${seat.seat_name}-${i + 1}`,
            dbSeatId: seat.id,
            label: `カウンター${i + 1}`,
            seats: [status],
            capacity: 1,
            type: "counter",
            x: pos.x + i * counterWidth,
            y: pos.y,
            w: counterWidth - 0.5,
            h: pos.h,
          });
        }
      } else {
        const seatStatuses: SeatStatus[] = [];
        const totalReserved = seatReservations.reduce((sum: number, r: any) => sum + r.party_size, 0);
        for (let i = 0; i < seat.capacity; i++) {
          seatStatuses.push(i < totalReserved ? "reserved" : "available");
        }
        result.push({
          id: seat.seat_name,
          dbSeatId: seat.id,
          label: seat.seat_name,
          seats: seatStatuses,
          capacity: seat.capacity,
          type,
          ...pos,
        });
      }
    }
    return result;
  }, [dbSeats, reservations, selectedTime]);

  const isTableAvailable = (table: TableData) => table.seats.some(s => s === "available");

  const selectedTableData = layout.find(t => t.id === selectedTable);

  const handleTableClick = (table: TableData) => {
    if (!isTableAvailable(table)) return;
    if (selectedTable === table.id) {
      setSelectedTable(null);
      setSelectedSeatId(null);
      setSelectedSeats(new Set());
      return;
    }
    setSelectedTable(table.id);
    setSelectedSeatId(table.dbSeatId);
    setSelectedSeats(new Set());
    const animalIdx = Math.floor(Math.random() * ANIMAL_ICONS.length);
    setAssignedAnimal(animalIdx);
    console.log("ReservationModal: Selected seat:", { tableId: table.id, dbSeatId: table.dbSeatId });
  };

  const handleSeatToggle = (e: React.MouseEvent, seatIndex: number) => {
    e.stopPropagation();
    if (!selectedTableData) return;
    if (selectedTableData.seats[seatIndex] !== "available") return;
    setSelectedSeats(prev => {
      const next = new Set(prev);
      if (next.has(seatIndex)) next.delete(seatIndex);
      else next.add(seatIndex);
      return next;
    });
  };

  const handleReserve = () => {
    setStep("confirm");
  };

  const handleConfirmToNaming = () => {
    setStep("naming");
  };

  const handleFinalConfirm = async () => {
    if (!reservationName.trim()) {
      toast({ title: "予約名を入力してください", variant: "destructive" });
      return;
    }
    if (!selectedSeatId) {
      toast({ title: "席が選択されていません", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    const animal = ANIMAL_ICONS[assignedAnimal];
    const endTime = computeEndTime(selectedTime);
    const partySize = selectedSeats.size || 1;

    try {
      // ── Conflict check: re-fetch latest reservations for this seat right before confirming ──
      const { data: latestReservations, error: checkError } = await supabase
        .from("reservations")
        .select("*")
        .eq("shop_id", shopId!)
        .eq("seat_id", selectedSeatId)
        .eq("reservation_date", reservationDate)
        .eq("status", "confirmed");

      if (checkError) {
        console.error("Conflict check error:", checkError);
        toast({ title: "予約状況の確認に失敗しました", description: "もう一度お試しください", variant: "destructive" });
        setIsSubmitting(false);
        return;
      }

      // Check if any existing reservation overlaps with the requested time
      const requestStart = timeToMinutes(selectedTime);
      const requestEnd = timeToMinutes(endTime);
      const conflicting = (latestReservations || []).filter((r: any) => {
        const rStart = timeToMinutes(r.start_time);
        const rEnd = timeToMinutes(r.end_time);
        return rStart < requestEnd && rEnd > requestStart;
      });

      if (conflicting.length > 0) {
        // Seat is already booked — abort
        toast({
          title: "この席はすでに予約されています",
          description: "他のお客様が先に予約を完了しました。別の席または時間をお選びください。",
          variant: "destructive",
        });
        // Refresh the seat map so user sees updated status
        await fetchData();
        setStep("map");
        setSelectedTable(null);
        setSelectedSeatId(null);
        setSelectedSeats(new Set());
        setIsSubmitting(false);
        return;
      }

      // ── No conflict — proceed with insertion ──
      const insertData = {
        shop_id: shopId || null,
        seat_id: selectedSeatId,
        reservation_date: reservationDate,
        start_time: selectedTime,
        end_time: endTime,
        party_size: partySize,
        animal_icon: animal.name,
        passphrase: `${animal.name}・${reservationName}`,
        reservation_name: reservationName,
        status: "confirmed",
      };

      console.log("=== RESERVATION MODAL INSERT ===");
      console.log("Full payload:", JSON.stringify(insertData, null, 2));

      const { data, error } = await supabase
        .from("reservations")
        .insert(insertData)
        .select()
        .single();

      if (error) {
        console.error("Reservation error:", error);
        toast({ title: "予約に失敗しました", description: error.message, variant: "destructive" });
        setIsSubmitting(false);
        return;
      }

      console.log("Reservation created successfully:", data);
      toast({ title: "予約が完了しました！" });

      await fetchData();
      setStep("done");
    } catch (err) {
      console.error("Unexpected error:", err);
      toast({ title: "エラーが発生しました", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = (o: boolean) => {
    if (!o) {
      setStep("map");
      setSelectedTable(null);
      setSelectedSeatId(null);
      setSelectedSeats(new Set());
      setReservationName("");
    }
    onOpenChange(o);
  };

  const AnimalIcon = ANIMAL_ICONS[assignedAnimal].icon;
  const animalColor = ANIMAL_ICONS[assignedAnimal].color;
  const partySize = selectedSeats.size;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg p-0 gap-0 rounded-2xl border-none overflow-hidden">
        {step === "map" && (
          <div className="flex flex-col" style={{ maxHeight: "85vh" }}>
            {/* Header */}
            <div className="px-4 pt-4 pb-2">
              <h2 className="text-base font-black text-foreground">{restaurantName}</h2>
              <div className="flex items-center justify-between mt-1">
                <p className="text-xs text-muted-foreground">席マップ・空き状況</p>
                <div className="flex items-center gap-3">
                  {[
                    { label: "空き", color: "hsl(0, 0%, 95%)", border: true },
                    { label: "予約済", color: "hsl(45, 93%, 47%)", border: false },
                  ].map(({ label, color, border }) => (
                    <div key={label} className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ background: color, border: border ? "1px solid hsl(var(--border))" : "none" }} />
                      <span className="text-[9px] text-muted-foreground">{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Date & Time row */}
            <div className="px-4 pb-2 space-y-1.5">
              {todaySlots.length > 0 && (
                <div>
                  <p className="text-[9px] font-bold text-primary mb-1 pl-5">📅 今日 — {formatDateLabel(todaySlots[0].date)}</p>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-primary shrink-0" />
                    <div className="flex gap-1 flex-wrap">
                      {todaySlots.map((slot, i) => {
                        const globalIdx = allTimeSlots.indexOf(slot);
                        return (
                          <button
                            key={slot.label}
                            onClick={() => setSelectedSlotIdx(globalIdx)}
                            className={`px-2 py-1 rounded-md text-[10px] font-bold transition-all ${
                              selectedSlotIdx === globalIdx
                                ? "bg-primary text-primary-foreground"
                                : "bg-primary/10 text-primary hover:bg-primary/20"
                            }`}
                          >
                            {slot.time}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
              <div>
                <p className="text-[9px] font-bold text-muted-foreground mb-1 pl-5">📅 明日 — {tomorrowSlots.length > 0 ? formatDateLabel(tomorrowSlots[0].date) : ""}</p>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                  <div className="flex gap-1 flex-wrap">
                    {tomorrowSlots.map((slot) => {
                      const globalIdx = allTimeSlots.indexOf(slot);
                      return (
                        <button
                          key={slot.label}
                          onClick={() => setSelectedSlotIdx(globalIdx)}
                          className={`px-2 py-1 rounded-md text-[10px] font-bold transition-all ${
                            selectedSlotIdx === globalIdx
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-muted-foreground hover:bg-muted/80"
                          }`}
                        >
                          {slot.time}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-0.5 pl-5">
                <p className="text-[9px] text-muted-foreground">⏰ 予約は現在時刻から24時間先まで可能です</p>
                <p className="text-[9px] text-muted-foreground">🕐 1回の予約は2時間制です（{dateStr} 〜 {computeEndTime(selectedTime)}）</p>
              </div>
            </div>

            {/* Floor plan */}
            <div className="px-4 flex-1 min-h-0">
              {loading ? (
                <div className="flex items-center justify-center h-full">
                  <Loader2 className="w-6 h-6 animate-spin text-primary" />
                </div>
              ) : layout.length === 0 ? (
                <div className="flex items-center justify-center h-full text-sm text-muted-foreground">
                  席データがありません
                </div>
              ) : (
                <div className="relative bg-muted/30 rounded-xl border border-border w-full h-full" style={{ aspectRatio: "4/3" }}>
                  <div className="absolute top-1 left-1/2 -translate-x-1/2 text-[8px] font-bold text-muted-foreground bg-muted/60 px-2 py-0.5 rounded-full z-10">
                    入口 ↓
                  </div>
                  <div className="absolute left-1/2 -translate-x-1/2 text-[8px] font-bold text-muted-foreground bg-muted/60 px-2 py-0.5 rounded-full z-10" style={{ top: "12%" }}>
                    🍳 厨房
                  </div>

                  {layout.map(table => {
                    const available = isTableAvailable(table);
                    const isSelected = table.id === selectedTable;
                    const bgColor = tableColor(table.seats);

                    return (
                      <button
                        key={table.id}
                        onClick={() => available && handleTableClick(table)}
                        disabled={!available && !isSelected}
                        className={`absolute rounded-lg border-2 flex flex-col items-center justify-center transition-all ${
                          isSelected
                            ? "border-primary ring-2 ring-primary/30 z-20"
                            : !available
                            ? "border-border/50 cursor-not-allowed"
                            : "border-border hover:border-primary hover:shadow-md cursor-pointer"
                        }`}
                        style={{
                          left: `${table.x}%`,
                          top: `${table.y}%`,
                          width: `${table.w}%`,
                          height: `${table.h}%`,
                          background: bgColor,
                          opacity: !available ? 0.7 : 1,
                        }}
                      >
                        {isSelected ? (
                          <div className="flex gap-1 flex-wrap justify-center">
                            {table.seats.map((s, i) => {
                              const isChosen = selectedSeats.has(i);
                              return (
                                <button
                                  key={i}
                                  onClick={(e) => handleSeatToggle(e, i)}
                                  disabled={s !== "available"}
                                  className="w-3.5 h-3.5 rounded-full border transition-all"
                                  style={{
                                    background: isChosen ? "hsl(142, 70%, 45%)" : statusColor(s),
                                    borderColor: isChosen ? "hsl(142, 70%, 30%)" : "rgba(0,0,0,0.2)",
                                    cursor: s === "available" ? "pointer" : "not-allowed",
                                    transform: isChosen ? "scale(1.15)" : "scale(1)",
                                  }}
                                />
                              );
                            })}
                          </div>
                        ) : (
                          <>
                            <span className="text-[8px] text-foreground/70 font-bold">{table.label}</span>
                            <div className="flex gap-0.5 mt-0.5">
                              {table.seats.map((s, i) => (
                                <span
                                  key={i}
                                  className="w-2.5 h-2.5 rounded-full border"
                                  style={{
                                    background: statusColor(s),
                                    borderColor: "rgba(0,0,0,0.15)",
                                  }}
                                />
                              ))}
                            </div>
                            <span className="text-[7px] text-foreground/50">{table.capacity}名</span>
                          </>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Bottom bar */}
            <div className="px-4 py-3">
              {selectedTable && selectedSeats.size > 0 ? (
                <div className="flex items-center gap-3">
                  <div className="flex-1 flex items-center gap-4 text-xs">
                    <span className="text-muted-foreground">店名: <span className="font-bold text-foreground">{restaurantName.length > 8 ? restaurantName.slice(0, 8) + '…' : restaurantName}</span></span>
                    <span className="text-muted-foreground">日時: <span className="font-bold text-foreground">{dateStr}</span></span>
                    <span className="text-muted-foreground">人数: <span className="font-bold text-foreground">{partySize}名</span></span>
                  </div>
                  <Button onClick={handleReserve} className="font-bold rounded-lg h-9 px-6 text-xs shrink-0">
                    予約
                  </Button>
                </div>
              ) : (
                <p className="text-[10px] text-muted-foreground text-center">
                  {selectedTable
                    ? "👆 テーブルの白い丸をクリックして人数を選択"
                    : "👆 予約したい席をクリックすると確保できる"}
                </p>
              )}
            </div>
          </div>
        )}

        {step === "confirm" && (
          <div className="p-6 space-y-4">
            <button onClick={() => { setStep("map"); }} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-4 h-4" /> 戻る
            </button>
            <h2 className="text-lg font-black text-foreground text-center">予約確認</h2>
            <div className="bg-muted/50 rounded-xl p-4 space-y-3">
              {[
                { label: "店名", value: restaurantName },
                { label: "日時", value: dateStr },
                { label: "人数", value: `${partySize}名` },
                { label: "席", value: selectedTableData?.label || selectedTable || "" },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{label}</span>
                  <span className="font-bold text-foreground">{value}</span>
                </div>
              ))}
            </div>
            <Button
              onClick={handleConfirmToNaming}
              className="w-full bg-primary text-primary-foreground font-bold rounded-xl h-12"
            >
              予約を確定する
            </Button>
          </div>
        )}

        {step === "naming" && (
          <div className="p-6 space-y-4">
            <button onClick={() => { setStep("confirm"); }} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-4 h-4" /> 戻る
            </button>
            <div className="text-center space-y-1">
              <h2 className="text-lg font-black text-foreground">予約名を入力</h2>
            </div>

            <div className="flex items-center gap-4 bg-muted/30 rounded-xl p-4 border border-border">
              <div
                className="w-20 h-20 rounded-xl border-2 flex items-center justify-center shrink-0"
                style={{ borderColor: animalColor, background: `${animalColor}15` }}
              >
                <AnimalIcon className="w-12 h-12" style={{ color: animalColor }} />
              </div>
              <div className="flex-1 space-y-2">
                <p className="text-sm text-muted-foreground">あなたの予約名に名前を付けてください</p>
                <input
                  type="text"
                  value={reservationName}
                  onChange={(e) => setReservationName(e.target.value)}
                  placeholder="予約名を入力"
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
            </div>

            <div className="bg-muted/50 rounded-xl p-4 grid grid-cols-2 gap-2">
              {[
                { label: "店名", value: restaurantName },
                { label: "日時", value: dateStr },
                { label: "人数", value: `${partySize}名` },
              ].map(({ label, value }) => (
                <div key={label} className="text-sm">
                  <span className="text-muted-foreground text-xs">{label}</span>
                  <p className="font-bold text-foreground truncate">{value}</p>
                </div>
              ))}
            </div>

            <Button
              onClick={handleFinalConfirm}
              disabled={!reservationName.trim() || isSubmitting}
              className="w-full bg-primary text-primary-foreground font-bold rounded-xl h-12"
            >
              {isSubmitting ? "予約中..." : "予約確定"}
            </Button>
          </div>
        )}

        {step === "done" && (
          <div className="p-6 space-y-4 text-center">
            <div className="text-4xl">✅</div>
            <h2 className="text-lg font-black text-foreground">予約が確定しました！</h2>
            <p className="text-sm text-muted-foreground">
              店頭でこのアイコンと予約名をスタッフにお伝えください
            </p>

            <div
              className="mx-auto w-24 h-24 rounded-2xl flex items-center justify-center"
              style={{ borderColor: animalColor, background: `${animalColor}15`, borderWidth: 3, borderStyle: "solid" }}
            >
              <AnimalIcon className="w-14 h-14" style={{ color: animalColor }} />
            </div>
            <p className="text-base font-black text-foreground">「{reservationName}」</p>

            <div className="bg-muted/50 rounded-xl p-4 space-y-2 text-left">
              {[
                { label: "予約名", value: reservationName },
                { label: "店名", value: restaurantName },
                { label: "日時", value: dateStr },
                { label: "席", value: selectedTableData?.label || selectedTable || "" },
                { label: "人数", value: `${partySize}名` },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{label}</span>
                  <span className="font-bold text-foreground">{value}</span>
                </div>
              ))}
            </div>
            <Button
              onClick={() => handleClose(false)}
              className="w-full rounded-xl h-12"
              variant="outline"
            >
              閉じる
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ReservationModal;
