import { useState, useMemo, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Calendar, Clock, Users, Loader2, Radio } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

type SeatStatus = "available" | "reserved" | "occupied";

interface TableData {
  id: string;
  dbSeatId: string;
  seatName: string;
  seats: SeatStatus[];
  capacity: number;
  type: "table" | "counter" | "booth";
}

const seatColor = (s: SeatStatus) =>
  s === "available" ? "hsl(var(--background))" : s === "reserved" ? "hsl(50, 95%, 55%)" : "hsl(0, 75%, 50%)";

const seatBorder = (s: SeatStatus) =>
  s === "available" ? "hsl(var(--border))" : s === "reserved" ? "hsl(50, 80%, 40%)" : "hsl(0, 60%, 40%)";

const ANIMAL_ICONS = ["🐶", "🐱", "🐻", "🐼", "🐨", "🦊", "🐯", "🦁", "🐸", "🐵", "🐰", "🐷", "🐮", "🐔", "🐧", "🐢", "🦋", "🐬", "🦉", "🐝"];

const generatePassphrase = (animalIcon: string, name: string) => `${animalIcon}${name}`;

const formatDateForDb = (uiDate: string) => {
  const [year, month, day] = uiDate.split("/").map(Number);
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
};

const timeToMinutes = (timeValue: string) => {
  const [hours, minutes] = timeValue.slice(0, 5).split(":").map(Number);
  return hours * 60 + minutes;
};

const mapSeatType = (dbType: string): "table" | "counter" | "booth" => {
  if (dbType === "box") return "booth";
  if (dbType === "counter") return "counter";
  return "table";
};

const ReservationPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const restaurantName = searchParams.get("name") || "店舗名";
  const restaurantArea = searchParams.get("area") || "";
  const shopId = searchParams.get("shopId") || "";

  const [selectedDate] = useState("2026/3/20");
  const [selectedTime, setSelectedTime] = useState("19:00");
  const [isNowMode, setIsNowMode] = useState(true);
  const [showFuture, setShowFuture] = useState(false);
  const [selectedTable, setSelectedTable] = useState<string | null>(null);
  const [selectedSeatId, setSelectedSeatId] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [partySize, setPartySize] = useState(2);
  const [reservationComplete, setReservationComplete] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reservationName, setReservationName] = useState("");
  const [assignedAnimal, setAssignedAnimal] = useState("");
  const [passphrase, setPassphrase] = useState("");

  const [dbSeats, setDbSeats] = useState<any[]>([]);
  const [reservations, setReservations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [shopOpenTime, setShopOpenTime] = useState<string>("11:00");
  const [shopCloseTime, setShopCloseTime] = useState<string>("23:00");

  // Generate 30-min slots from open to close
  const laterSlots = useMemo(() => {
    const startMin = timeToMinutes(shopOpenTime);
    const endMin = timeToMinutes(shopCloseTime);
    const slots: string[] = [];
    for (let m = startMin; m <= endMin; m += 30) {
      const h = Math.floor(m / 60);
      const min = m % 60;
      slots.push(`${h.toString().padStart(2, "0")}:${min.toString().padStart(2, "0")}`);
    }
    return slots;
  }, [shopOpenTime, shopCloseTime]);

  // Fetch seats, reservations, and shop info from DB
  const fetchData = async () => {
    setLoading(true);
    const reservationDate = formatDateForDb(selectedDate);

    const [seatsRes, reservationsRes, shopRes] = await Promise.all([
      supabase
        .from("seats")
        .select("*")
        .eq("is_active", true)
        .eq("shop_id", shopId || "00000000-0000-0000-0000-000000000000")
        .order("display_order", { ascending: true }),
      supabase
        .from("reservations")
        .select("*")
        .eq("reservation_date", reservationDate)
        .eq("status", "confirmed")
        .eq("shop_id", shopId || "00000000-0000-0000-0000-000000000000"),
      supabase
        .from("shops")
        .select("open_time, close_time")
        .eq("id", shopId || "00000000-0000-0000-0000-000000000000")
        .maybeSingle(),
    ]);

    if (seatsRes.data) setDbSeats(seatsRes.data);
    if (reservationsRes.data) setReservations(reservationsRes.data);
    if (shopRes.data) {
      if (shopRes.data.open_time) setShopOpenTime(shopRes.data.open_time);
      if (shopRes.data.close_time) setShopCloseTime(shopRes.data.close_time);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [selectedDate, shopId]);

  // Build TableData from DB seats + reservations
  const buildTables = (timeSlot: string): TableData[] => {
    const result: TableData[] = [];

    for (const seat of dbSeats) {
      const type = mapSeatType(seat.seat_type);

      // Check reservations overlapping this time slot for this seat
      const seatReservations = reservations.filter((r) => {
        if (r.seat_id !== seat.id) return false;
        const reservationStart = timeToMinutes(r.start_time);
        const reservationEnd = timeToMinutes(r.end_time);
        const selectedMinutes = timeToMinutes(timeSlot);
        return reservationStart <= selectedMinutes && reservationEnd > selectedMinutes;
      });

      if (type === "counter") {
        // Split counter into individual seats
        for (let i = 0; i < seat.capacity; i++) {
          const isReserved = seatReservations.some(
            (r) => r.party_size > i || seatReservations.length > i
          );
          // Simple: each counter position is reserved if there's a reservation for that position index
          const positionReserved = i < seatReservations.length;
          const status: SeatStatus = positionReserved ? "reserved" : "available";

          result.push({
            id: `${seat.seat_name}-${i + 1}`,
            dbSeatId: seat.id,
            seatName: `${seat.seat_name} ${i + 1}`,
            seats: [status],
            capacity: 1,
            type: "counter",
          });
        }
      } else {
        // Table or booth: fill seats based on reservations
        const seatStatuses: SeatStatus[] = [];
        const totalReservedSeats = seatReservations.reduce((sum: number, r: any) => sum + r.party_size, 0);

        for (let i = 0; i < seat.capacity; i++) {
          if (i < totalReservedSeats) {
            seatStatuses.push("reserved");
          } else {
            seatStatuses.push("available");
          }
        }

        result.push({
          id: seat.seat_name,
          dbSeatId: seat.id,
          seatName: seat.seat_name,
          seats: seatStatuses,
          capacity: seat.capacity,
          type,
        });
      }
    }

    return result;
  };

  const currentTables = useMemo(() => buildTables(selectedTime), [dbSeats, reservations, selectedTime]);

  const futureTime = useMemo(() => {
    const [h, m] = selectedTime.split(":").map(Number);
    return `${h + 2}:${m.toString().padStart(2, "0")}`;
  }, [selectedTime]);

  const futureTables = useMemo(() => buildTables(futureTime), [dbSeats, reservations, futureTime]);

  const tables = showFuture ? futureTables : currentTables;

  const timeSlots = ["17:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00"];

  const handleTableClick = (table: TableData) => {
    const hasAvailable = table.seats.some((s) => s === "available");
    if (!hasAvailable) return;
    if (table.type === "counter") {
      setPartySize(1);
    }
    setSelectedTable(table.seatName);
    setSelectedSeatId(table.dbSeatId);
    console.log("Selected seat:", { tableId: table.id, dbSeatId: table.dbSeatId, seatName: table.seatName });
    setConfirmOpen(true);
  };

  const computeEndTime = (startTime: string): string => {
    const [h, m] = startTime.split(":").map(Number);
    const totalMin = h * 60 + m + 120;
    const endH = Math.floor(totalMin / 60) % 24;
    const endM = totalMin % 60;
    return `${endH.toString().padStart(2, "0")}:${endM.toString().padStart(2, "0")}`;
  };

  const handleConfirmReservation = async () => {
    if (!selectedSeatId) {
      toast({ title: "席が選択されていません", variant: "destructive" });
      return;
    }
    if (!reservationName.trim()) {
      toast({ title: "お名前を入力してください", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    const animal = ANIMAL_ICONS[Math.floor(Math.random() * ANIMAL_ICONS.length)];
    const phrase = generatePassphrase(animal, reservationName);
    const endTime = computeEndTime(selectedTime);
    const reservationDate = formatDateForDb(selectedDate);

    const insertData = {
      shop_id: shopId || null,
      seat_id: selectedSeatId,
      reservation_date: reservationDate,
      start_time: selectedTime,
      end_time: endTime,
      party_size: partySize,
      animal_icon: animal,
      passphrase: phrase,
      reservation_name: reservationName,
      status: "confirmed",
    };

    console.log("=== RESERVATION PAYLOAD ===");
    console.log("shop_id:", insertData.shop_id);
    console.log("seat_id:", insertData.seat_id);
    console.log("reservation_date:", insertData.reservation_date);
    console.log("start_time:", insertData.start_time);
    console.log("end_time:", insertData.end_time);
    console.log("party_size:", insertData.party_size);
    console.log("animal_icon:", insertData.animal_icon);
    console.log("passphrase:", insertData.passphrase);
    console.log("reservation_name:", insertData.reservation_name);
    console.log("Full payload:", JSON.stringify(insertData, null, 2));

    try {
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
      setAssignedAnimal(animal);
      setPassphrase(phrase);
      setReservationComplete(true);
      toast({ title: "予約が完了しました！" });
      // Refresh seat availability
      await fetchData();
    } catch (err) {
      console.error("Unexpected error:", err);
      toast({ title: "エラーが発生しました", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const tableSections = useMemo(() => {
    const tableSeats = tables.filter((t) => t.type === "table");
    const boothSeats = tables.filter((t) => t.type === "booth");
    const counterSeats = tables.filter((t) => t.type === "counter");
    return { tableSeats, boothSeats, counterSeats };
  }, [tables]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background border-b border-border px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-1.5 rounded-full hover:bg-muted transition-colors">
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-base font-black text-foreground truncate">{restaurantName}</h1>
            <p className="text-xs text-muted-foreground">{restaurantArea}</p>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-5 space-y-5">
        {/* Date & Time selector */}
        <div className="bg-card rounded-xl border border-border p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-primary" />
            <span className="text-sm font-bold text-foreground">{selectedDate}</span>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <Clock className="w-4 h-4 text-primary shrink-0" />
            {timeSlots.map((t) => (
              <button
                key={t}
                onClick={() => setSelectedTime(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                  selectedTime === t
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-0.5 mt-1">
            <p className="text-[10px] text-muted-foreground">⏰ 予約は現在時刻から24時間先まで可能です</p>
            <p className="text-[10px] text-muted-foreground">🕐 1回の予約は2時間制です（{selectedTime}〜{computeEndTime(selectedTime)}）</p>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-primary" />
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPartySize(Math.max(1, partySize - 1))}
                className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-sm font-bold text-foreground hover:bg-muted/80"
              >
                -
              </button>
              <span className="text-sm font-bold text-foreground w-8 text-center">{partySize}名</span>
              <button
                onClick={() => setPartySize(Math.min(10, partySize + 1))}
                className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-sm font-bold text-foreground hover:bg-muted/80"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 px-1">
          {[
            { label: "空き", status: "available" as SeatStatus },
            { label: "予約済", status: "reserved" as SeatStatus },
          ].map(({ label, status }) => (
            <div key={status} className="flex items-center gap-1.5">
              <span
                className="w-3.5 h-3.5 rounded-sm border"
                style={{ background: seatColor(status), borderColor: seatBorder(status) }}
              />
              <span className="text-xs text-muted-foreground">{label}</span>
            </div>
          ))}
        </div>

        {/* Seat map with current & future toggle */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setShowFuture(false)}
            className={`rounded-xl border-2 p-3 transition-all ${
              !showFuture ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/30"
            }`}
          >
            <p className="text-xs font-bold text-foreground mb-0.5">{selectedTime}〜</p>
            <p className="text-[10px] text-muted-foreground mb-2">現在の空き状況</p>
            <SeatMapMini tables={currentTables} />
          </button>

          <button
            onClick={() => setShowFuture(true)}
            className={`rounded-xl border-2 p-3 transition-all ${
              showFuture ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/30"
            }`}
          >
            <p className="text-xs font-bold text-foreground mb-0.5">{futureTime}〜</p>
            <p className="text-[10px] text-muted-foreground mb-2">2時間後の空き状況</p>
            <SeatMapMini tables={futureTables} />
          </button>
        </div>

        {/* Detailed seat map */}
        <div className="bg-card rounded-xl border border-border p-4 space-y-4">
          <h2 className="text-sm font-black text-foreground">
            席マップ — {showFuture ? futureTime : selectedTime}〜
          </h2>

          {/* Table seats */}
          {tableSections.tableSeats.length > 0 && (
            <div>
              <p className="text-[10px] text-muted-foreground font-bold mb-2 uppercase tracking-wider">テーブル席</p>
              <div className="grid grid-cols-3 gap-2">
                {tableSections.tableSeats.map((table) => (
                  <TableCell key={table.id} table={table} onClick={() => handleTableClick(table)} />
                ))}
              </div>
            </div>
          )}

          {/* Booth seats */}
          {tableSections.boothSeats.length > 0 && (
            <div>
              <p className="text-[10px] text-muted-foreground font-bold mb-2 uppercase tracking-wider">ボックス席</p>
              <div className="grid grid-cols-3 gap-2">
                {tableSections.boothSeats.map((table) => (
                  <TableCell key={table.id} table={table} onClick={() => handleTableClick(table)} />
                ))}
              </div>
            </div>
          )}

          {/* Counter seats */}
          {tableSections.counterSeats.length > 0 && (
            <div>
              <p className="text-[10px] text-muted-foreground font-bold mb-2 uppercase tracking-wider">カウンター席（1名ずつ個別予約）</p>
              <div className="grid grid-cols-6 gap-2">
                {tableSections.counterSeats.map((table) => (
                  <TableCell key={table.id} table={table} onClick={() => handleTableClick(table)} />
                ))}
              </div>
            </div>
          )}

          <p className="text-[10px] text-muted-foreground text-center">
            👆 空いている席をクリックして予約
          </p>
        </div>
      </div>

      {/* Reservation confirmation dialog */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="max-w-sm rounded-2xl p-0 gap-0">
          {!reservationComplete ? (
            <div className="p-6 space-y-4">
              <h2 className="text-lg font-black text-foreground text-center">予約確認</h2>
              <div className="bg-muted/50 rounded-xl p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">店名</span>
                  <span className="font-bold text-foreground">{restaurantName}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">日時</span>
                  <span className="font-bold text-foreground">{selectedDate} {selectedTime}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">終了時間</span>
                  <span className="font-bold text-foreground">{computeEndTime(selectedTime)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">人数</span>
                  <span className="font-bold text-foreground">{partySize}名</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">席</span>
                  <span className="font-bold text-foreground">{selectedTable}</span>
                </div>
              </div>
              <div>
                <label className="text-sm font-bold text-foreground mb-1 block">お名前（合言葉用）</label>
                <input
                  type="text"
                  value={reservationName}
                  onChange={(e) => setReservationName(e.target.value)}
                  placeholder="例: 田中"
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <Button
                onClick={handleConfirmReservation}
                disabled={isSubmitting}
                className="w-full bg-primary text-primary-foreground font-bold rounded-xl h-12"
              >
                {isSubmitting ? "予約中..." : "予約を確定する"}
              </Button>
            </div>
          ) : (
            <div className="p-6 space-y-4 text-center">
              <div className="text-6xl">{assignedAnimal}</div>
              <h2 className="text-lg font-black text-foreground">予約が完了しました！</h2>
              <p className="text-sm text-muted-foreground">
                店頭でこの合言葉をお伝えください
              </p>
              <div className="bg-primary/10 rounded-xl p-4">
                <p className="text-xs text-muted-foreground mb-1">合言葉</p>
                <p className="text-2xl font-black text-primary">{passphrase}</p>
              </div>
              <div className="bg-muted/50 rounded-xl p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">店名</span>
                  <span className="font-bold text-foreground">{restaurantName}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">日時</span>
                  <span className="font-bold text-foreground">{selectedDate} {selectedTime} 〜 {computeEndTime(selectedTime)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">席</span>
                  <span className="font-bold text-foreground">{selectedTable}</span>
                </div>
              </div>
              <Button
                onClick={() => { setConfirmOpen(false); setReservationComplete(false); setReservationName(""); navigate("/"); }}
                className="w-full rounded-xl h-12"
                variant="outline"
              >
                トップに戻る
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

const SeatMapMini = ({ tables }: { tables: TableData[] }) => (
  <div className="flex flex-wrap gap-0.5 justify-center">
    {tables.map((t) =>
      t.seats.map((s, i) => (
        <span
          key={`${t.id}-${i}`}
          className="w-2 h-2 rounded-sm border"
          style={{ background: seatColor(s), borderColor: seatBorder(s) }}
        />
      ))
    )}
  </div>
);

const TableCell = ({ table, onClick }: { table: TableData; onClick: () => void }) => {
  const allOccupied = table.seats.every((s) => s !== "available");
  return (
    <button
      onClick={onClick}
      disabled={allOccupied}
      className={`p-2 rounded-lg border transition-all ${
        allOccupied
          ? "border-border opacity-50 cursor-not-allowed"
          : "border-border hover:border-primary hover:bg-primary/5 cursor-pointer"
      }`}
    >
      <p className="text-[9px] text-muted-foreground font-bold mb-1">{table.seatName}</p>
      <div className="grid grid-cols-2 gap-1 justify-items-center">
        {table.seats.map((s, i) => (
          <span
            key={i}
            className="w-4 h-4 rounded-full border-2"
            style={{ background: seatColor(s), borderColor: seatBorder(s) }}
          />
        ))}
      </div>
      <p className="text-[8px] text-muted-foreground mt-1">{table.capacity}名</p>
    </button>
  );
};

export default ReservationPage;
