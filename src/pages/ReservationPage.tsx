import { useState, useMemo } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Calendar, Clock, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

type SeatStatus = "available" | "reserved" | "occupied";

interface TableData {
  id: string;
  dbSeatId: string | null;
  seats: SeatStatus[];
  capacity: number;
  type: "table" | "counter" | "booth";
}

const generateTables = (): TableData[] => [
  { id: "A1", dbSeatId: "9f189998-2f37-43a7-a397-1bdf07e25f94", seats: ["available", "available", "available", "available"], capacity: 4, type: "table" },
  { id: "A2", dbSeatId: "cdda6869-0d1a-4e11-a13d-9fc60a2eee9d", seats: ["occupied", "occupied", "reserved", "available"], capacity: 4, type: "table" },
  { id: "A3", dbSeatId: "d9200d92-2c48-4a71-9842-2a08902a6aa0", seats: ["available", "available"], capacity: 2, type: "table" },
  { id: "B1", dbSeatId: "22625b15-1b93-48e0-957f-7f73d157d827", seats: ["reserved", "reserved", "reserved", "reserved"], capacity: 4, type: "booth" },
  { id: "B2", dbSeatId: "42c89f3a-6bee-4db6-9d5a-2d7cc630fc29", seats: ["available", "available", "available", "available"], capacity: 4, type: "booth" },
  { id: "B3", dbSeatId: "31e98f29-c37f-4b44-99a9-1edfa0b62083", seats: ["occupied", "occupied", "occupied", "occupied"], capacity: 4, type: "booth" },
  { id: "C1", dbSeatId: null, seats: ["available", "available", "available", "available", "available", "available"], capacity: 6, type: "table" },
  { id: "C2", dbSeatId: null, seats: ["available", "reserved", "occupied", "available"], capacity: 4, type: "table" },
  { id: "D1", dbSeatId: "c6b6b3af-e24b-484b-8ab4-65027f711568", seats: ["available"], capacity: 1, type: "counter" },
  { id: "D2", dbSeatId: "c6b6b3af-e24b-484b-8ab4-65027f711568", seats: ["occupied"], capacity: 1, type: "counter" },
  { id: "D3", dbSeatId: "c6b6b3af-e24b-484b-8ab4-65027f711568", seats: ["available"], capacity: 1, type: "counter" },
  { id: "D4", dbSeatId: "c6b6b3af-e24b-484b-8ab4-65027f711568", seats: ["reserved"], capacity: 1, type: "counter" },
  { id: "D5", dbSeatId: "c6b6b3af-e24b-484b-8ab4-65027f711568", seats: ["available"], capacity: 1, type: "counter" },
  { id: "D6", dbSeatId: "c6b6b3af-e24b-484b-8ab4-65027f711568", seats: ["occupied"], capacity: 1, type: "counter" },
];

const generateFutureTables = (): TableData[] => [
  { id: "A1", dbSeatId: "9f189998-2f37-43a7-a397-1bdf07e25f94", seats: ["available", "available", "available", "available"], capacity: 4, type: "table" },
  { id: "A2", dbSeatId: "cdda6869-0d1a-4e11-a13d-9fc60a2eee9d", seats: ["available", "available", "available", "available"], capacity: 4, type: "table" },
  { id: "A3", dbSeatId: "d9200d92-2c48-4a71-9842-2a08902a6aa0", seats: ["available", "available"], capacity: 2, type: "table" },
  { id: "B1", dbSeatId: "22625b15-1b93-48e0-957f-7f73d157d827", seats: ["available", "available", "reserved", "reserved"], capacity: 4, type: "booth" },
  { id: "B2", dbSeatId: "42c89f3a-6bee-4db6-9d5a-2d7cc630fc29", seats: ["available", "available", "available", "available"], capacity: 4, type: "booth" },
  { id: "B3", dbSeatId: "31e98f29-c37f-4b44-99a9-1edfa0b62083", seats: ["available", "available", "occupied", "occupied"], capacity: 4, type: "booth" },
  { id: "C1", dbSeatId: null, seats: ["available", "available", "available", "available", "available", "available"], capacity: 6, type: "table" },
  { id: "C2", dbSeatId: null, seats: ["available", "available", "available", "available"], capacity: 4, type: "table" },
  { id: "D1", dbSeatId: "c6b6b3af-e24b-484b-8ab4-65027f711568", seats: ["available"], capacity: 1, type: "counter" },
  { id: "D2", dbSeatId: "c6b6b3af-e24b-484b-8ab4-65027f711568", seats: ["available"], capacity: 1, type: "counter" },
  { id: "D3", dbSeatId: "c6b6b3af-e24b-484b-8ab4-65027f711568", seats: ["available"], capacity: 1, type: "counter" },
  { id: "D4", dbSeatId: "c6b6b3af-e24b-484b-8ab4-65027f711568", seats: ["available"], capacity: 1, type: "counter" },
  { id: "D5", dbSeatId: "c6b6b3af-e24b-484b-8ab4-65027f711568", seats: ["available"], capacity: 1, type: "counter" },
  { id: "D6", dbSeatId: "c6b6b3af-e24b-484b-8ab4-65027f711568", seats: ["available"], capacity: 1, type: "counter" },
];

const seatColor = (s: SeatStatus) =>
  s === "available" ? "hsl(var(--background))" : s === "reserved" ? "hsl(50, 95%, 55%)" : "hsl(0, 75%, 50%)";

const seatBorder = (s: SeatStatus) =>
  s === "available" ? "hsl(var(--border))" : s === "reserved" ? "hsl(50, 80%, 40%)" : "hsl(0, 60%, 40%)";

const ANIMAL_ICONS = ["🐶", "🐱", "🐻", "🐼", "🐨", "🦊", "🐯", "🦁", "🐸", "🐵", "🐰", "🐷", "🐮", "🐔", "🐧", "🐢", "🦋", "🐬", "🦉", "🐝"];

const generatePassphrase = (animalIcon: string, name: string) => `${animalIcon}${name}`;

const ReservationPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const restaurantName = searchParams.get("name") || "店舗名";
  const restaurantArea = searchParams.get("area") || "";
  const shopId = searchParams.get("shopId") || "";

  const [selectedDate] = useState("2026/3/20");
  const [selectedTime, setSelectedTime] = useState("19:00");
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

  const currentTables = useMemo(() => generateTables(), []);
  const futureTables = useMemo(() => generateFutureTables(), []);
  const tables = showFuture ? futureTables : currentTables;

  const futureTime = useMemo(() => {
    const [h, m] = selectedTime.split(":").map(Number);
    return `${h + 2}:${m.toString().padStart(2, "0")}`;
  }, [selectedTime]);

  const timeSlots = ["17:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00"];

  const handleTableClick = (table: TableData) => {
    const hasAvailable = table.seats.some((s) => s === "available");
    if (!hasAvailable) return;
    if (table.type === "counter") {
      setPartySize(1);
    }
    setSelectedTable(table.id);
    setSelectedSeatId(table.dbSeatId);
    console.log("Selected seat:", { tableId: table.id, dbSeatId: table.dbSeatId });
    setConfirmOpen(true);
  };

  const computeEndTime = (startTime: string): string => {
    const [h, m] = startTime.split(":").map(Number);
    const totalMin = h * 60 + m + 90;
    const endH = Math.floor(totalMin / 60) % 24;
    const endM = totalMin % 60;
    return `${endH.toString().padStart(2, "0")}:${endM.toString().padStart(2, "0")}`;
  };

  const handleConfirmReservation = async () => {
    if (!reservationName.trim()) {
      toast({ title: "お名前を入力してください", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    const animal = ANIMAL_ICONS[Math.floor(Math.random() * ANIMAL_ICONS.length)];
    const phrase = generatePassphrase(animal, reservationName);
    const endTime = computeEndTime(selectedTime);
    const reservationDate = selectedDate.replace(/\//g, "-");

    const insertData = {
      shop_id: shopId || null,
      seat_id: selectedSeatId || null,
      reservation_date: reservationDate,
      start_time: selectedTime,
      end_time: endTime,
      party_size: partySize,
      animal_icon: animal,
      passphrase: phrase,
      reservation_name: reservationName,
      status: "confirmed",
    };

    console.log("Inserting reservation:", insertData);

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
            { label: "稼働中", status: "occupied" as SeatStatus },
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
          {/* Current time */}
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

          {/* Future time */}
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
          <div>
            <p className="text-[10px] text-muted-foreground font-bold mb-2 uppercase tracking-wider">テーブル席</p>
            <div className="grid grid-cols-3 gap-2">
              {tableSections.tableSeats.map((table) => (
                <TableCell key={table.id} table={table} onClick={() => handleTableClick(table)} />
              ))}
            </div>
          </div>

          {/* Booth seats */}
          <div>
            <p className="text-[10px] text-muted-foreground font-bold mb-2 uppercase tracking-wider">ボックス席</p>
            <div className="grid grid-cols-3 gap-2">
              {tableSections.boothSeats.map((table) => (
                <TableCell key={table.id} table={table} onClick={() => handleTableClick(table)} />
              ))}
            </div>
          </div>

          {/* Counter seats */}
          <div>
            <p className="text-[10px] text-muted-foreground font-bold mb-2 uppercase tracking-wider">カウンター席（1名ずつ個別予約）</p>
            <div className="grid grid-cols-6 gap-2">
              {tableSections.counterSeats.map((table) => (
                <TableCell key={table.id} table={table} onClick={() => handleTableClick(table)} />
              ))}
            </div>
          </div>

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
      <p className="text-[9px] text-muted-foreground font-bold mb-1">{table.id}</p>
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
