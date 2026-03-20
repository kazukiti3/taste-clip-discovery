import { useState, useMemo } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Clock, Cat, Dog, Bird, Fish, Rabbit, Squirrel, Turtle, Bug } from "lucide-react";

type SeatStatus = "available" | "reserved" | "occupied";

interface TableData {
  id: string;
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

const generateLayout = (): TableData[] => [
  { id: "A1", label: "テーブル1", seats: ["available", "available", "available", "available"], capacity: 4, type: "table", x: 8, y: 25, w: 18, h: 14 },
  { id: "A2", label: "テーブル2", seats: ["occupied", "occupied", "occupied", "occupied"], capacity: 4, type: "table", x: 8, y: 45, w: 18, h: 14 },
  { id: "A3", label: "テーブル3", seats: ["available", "available"], capacity: 2, type: "table", x: 8, y: 65, w: 18, h: 14 },
  { id: "B1", label: "ボックス1", seats: ["reserved", "reserved", "reserved", "reserved"], capacity: 4, type: "booth", x: 55, y: 25, w: 18, h: 14 },
  { id: "B2", label: "ボックス2", seats: ["available", "available", "available", "available"], capacity: 4, type: "booth", x: 55, y: 45, w: 18, h: 14 },
  { id: "B3", label: "ボックス3", seats: ["occupied", "occupied", "occupied", "occupied"], capacity: 4, type: "booth", x: 55, y: 65, w: 18, h: 14 },
  { id: "C", label: "カウンター", seats: ["available", "occupied", "available", "reserved", "available", "occupied"], capacity: 6, type: "counter", x: 20, y: 85, w: 50, h: 8 },
];

const statusColor = (s: SeatStatus) =>
  s === "available" ? "hsl(0, 0%, 95%)" : s === "reserved" ? "hsl(45, 93%, 47%)" : "hsl(0, 72%, 51%)";

const tableColor = (seats: SeatStatus[]) => {
  const hasAvailable = seats.some(s => s === "available");
  if (!hasAvailable) {
    const allOccupied = seats.every(s => s === "occupied");
    return allOccupied ? "hsl(0, 72%, 51%)" : "hsl(45, 93%, 47%)";
  }
  return "hsl(0, 0%, 95%)";
};

const ReservationModal = ({ restaurantName, open, onOpenChange }: ReservationModalProps) => {
  const [selectedTime, setSelectedTime] = useState("19:00");
  const [selectedTable, setSelectedTable] = useState<string | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<Set<number>>(new Set());
  const [reservationName, setReservationName] = useState("");
  const [step, setStep] = useState<"map" | "confirm" | "naming" | "done">("map");
  const [reservedTables, setReservedTables] = useState<Map<string, number>>(new Map());
  const [assignedAnimal, setAssignedAnimal] = useState<number>(0);

  const layout = useMemo(() => generateLayout(), []);
  const timeSlots = ["17:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30"];

  const isTableAvailable = (table: TableData) => {
    if (reservedTables.has(table.id)) return false;
    return table.seats.some(s => s === "available");
  };

  const selectedTableData = layout.find(t => t.id === selectedTable);

  const handleTableClick = (table: TableData) => {
    if (!isTableAvailable(table)) return;
    setSelectedTable(table.id);
    setSelectedSeats(new Set());
    const animalIdx = Math.floor(Math.random() * ANIMAL_ICONS.length);
    setAssignedAnimal(animalIdx);
    setStep("confirm");
  };

  const handleSeatToggle = (seatIndex: number) => {
    if (!selectedTableData) return;
    // Only allow toggling available seats
    if (selectedTableData.seats[seatIndex] !== "available") return;
    setSelectedSeats(prev => {
      const next = new Set(prev);
      if (next.has(seatIndex)) {
        next.delete(seatIndex);
      } else {
        next.add(seatIndex);
      }
      return next;
    });
  };

  const handleConfirmReservation = () => {
    setStep("naming");
  };

  const handleFinalConfirm = () => {
    if (selectedTable) {
      setReservedTables(prev => new Map(prev).set(selectedTable, assignedAnimal));
    }
    setStep("done");
  };

  const handleClose = (o: boolean) => {
    if (!o) {
      setStep("map");
      setSelectedTable(null);
      setSelectedSeats(new Set());
      setReservationName("");
    }
    onOpenChange(o);
  };

  const handleBackToMap = () => {
    setStep("map");
    setSelectedTable(null);
    setSelectedSeats(new Set());
    setReservationName("");
  };

  const today = new Date();
  const dateStr = `${today.getFullYear()}/${today.getMonth() + 1}/${today.getDate()} ${selectedTime}`;
  const AnimalIcon = ANIMAL_ICONS[assignedAnimal].icon;
  const animalColor = ANIMAL_ICONS[assignedAnimal].color;
  const partySize = selectedSeats.size;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto p-0 gap-0 rounded-2xl border-none">
        {step === "map" && (
          <div className="p-5 space-y-4">
            <div>
              <h2 className="text-lg font-black text-foreground">{restaurantName}</h2>
              <p className="text-xs text-muted-foreground">席マップ・空き状況</p>
            </div>

            {/* Time selection */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <Clock className="w-4 h-4 text-primary shrink-0" />
              {timeSlots.map(t => (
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

            {/* Legend */}
            <div className="flex items-center gap-4">
              {[
                { label: "空き", color: "hsl(0, 0%, 95%)", border: true },
                { label: "予約済", color: "hsl(45, 93%, 47%)", border: false },
                { label: "使用中", color: "hsl(0, 72%, 51%)", border: false },
              ].map(({ label, color, border }) => (
                <div key={label} className="flex items-center gap-1.5">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ background: color, border: border ? "1px solid hsl(var(--border))" : "none" }}
                  />
                  <span className="text-[10px] text-muted-foreground">{label}</span>
                </div>
              ))}
            </div>

            {/* Floor plan */}
            <div className="relative bg-muted/30 rounded-xl border border-border overflow-hidden" style={{ aspectRatio: "4/3" }}>
              <div className="absolute top-1 left-1/2 -translate-x-1/2 text-[9px] font-bold text-muted-foreground bg-muted/60 px-2 py-0.5 rounded-full z-10">
                入口 ↓
              </div>
              <div className="absolute left-1/2 -translate-x-1/2 text-[9px] font-bold text-muted-foreground bg-muted/60 px-2 py-0.5 rounded-full z-10" style={{ top: "12%" }}>
                🍳 厨房
              </div>
              <div className="absolute text-[8px] text-muted-foreground/50 font-bold z-10" style={{ left: "38%", top: "50%", transform: "rotate(-90deg)" }}>
                通路
              </div>

              {layout.map(table => {
                const available = isTableAvailable(table);
                const userReservation = reservedTables.get(table.id);
                const isReservedByUser = userReservation !== undefined;
                const bgColor = isReservedByUser ? "hsl(45, 93%, 47%)" : tableColor(table.seats);
                const ReservedAnimalIcon = isReservedByUser ? ANIMAL_ICONS[userReservation].icon : null;

                return (
                  <button
                    key={table.id}
                    onClick={() => handleTableClick(table)}
                    disabled={!available}
                    className={`absolute rounded-lg border-2 flex flex-col items-center justify-center transition-all ${
                      !available
                        ? "border-border/50 cursor-not-allowed"
                        : "border-border hover:border-primary hover:shadow-md cursor-pointer"
                    }`}
                    style={{
                      left: `${table.x}%`,
                      top: `${table.y}%`,
                      width: `${table.w}%`,
                      height: `${table.h}%`,
                      background: bgColor,
                      opacity: !available && !isReservedByUser ? 0.7 : 1,
                    }}
                  >
                    {isReservedByUser && ReservedAnimalIcon ? (
                      <ReservedAnimalIcon className="w-6 h-6" style={{ color: "hsl(0, 0%, 20%)" }} />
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

            <p className="text-[10px] text-muted-foreground text-center">👆 予約したい席をクリックすると確保できる</p>
          </div>
        )}

        {step === "confirm" && selectedTableData && (
          <div className="p-5 space-y-4">
            <button onClick={handleBackToMap} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-4 h-4" /> 戻る
            </button>

            <div className="flex gap-4">
              {/* Mini floor map with selected table highlighted */}
              <div className="flex-1">
                <div className="relative bg-muted/30 rounded-xl border border-border overflow-hidden" style={{ aspectRatio: "4/3" }}>
                  {layout.map(table => {
                    const isSelected = table.id === selectedTable;
                    const userReservation = reservedTables.get(table.id);
                    const isReservedByUser = userReservation !== undefined;
                    const bgColor = isReservedByUser
                      ? "hsl(45, 93%, 47%)"
                      : tableColor(table.seats);

                    return (
                      <div
                        key={table.id}
                        className={`absolute rounded-md border flex flex-col items-center justify-center transition-all ${
                          isSelected ? "ring-2 ring-primary" : ""
                        }`}
                        style={{
                          left: `${table.x}%`,
                          top: `${table.y}%`,
                          width: `${table.w}%`,
                          height: `${table.h}%`,
                          background: bgColor,
                          borderColor: isSelected ? "hsl(var(--primary))" : "rgba(0,0,0,0.1)",
                        }}
                      >
                        {isSelected && (
                          <div className="flex gap-0.5">
                            {table.seats.map((s, i) => {
                              const isChosen = selectedSeats.has(i);
                              return (
                                <button
                                  key={i}
                                  onClick={() => handleSeatToggle(i)}
                                  disabled={s !== "available"}
                                  className="w-3 h-3 rounded-full border transition-all"
                                  style={{
                                    background: isChosen
                                      ? "hsl(142, 70%, 45%)"
                                      : statusColor(s),
                                    borderColor: isChosen
                                      ? "hsl(142, 70%, 35%)"
                                      : "rgba(0,0,0,0.15)",
                                    cursor: s === "available" ? "pointer" : "not-allowed",
                                  }}
                                />
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                <p className="text-[9px] text-muted-foreground text-center mt-1">
                  クリックして予約<br />
                  <span className="text-destructive">（赤は予約済みなのでクリック出来ない）</span>
                </p>
              </div>

              {/* Reservation details panel */}
              <div className="flex-1 flex flex-col justify-between">
                <div className="space-y-3">
                  <p className="text-xs text-muted-foreground font-medium">予約の詳細確認</p>

                  {/* Selected table with clickable dots */}
                  <div className="bg-muted/30 rounded-xl border border-border p-3">
                    <p className="text-[10px] text-muted-foreground mb-2">{selectedTableData.label} — 席を選択してください</p>
                    <div className="flex gap-2 justify-center flex-wrap">
                      {selectedTableData.seats.map((s, i) => {
                        const isChosen = selectedSeats.has(i);
                        const isAvail = s === "available";
                        return (
                          <button
                            key={i}
                            onClick={() => handleSeatToggle(i)}
                            disabled={!isAvail}
                            className="w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all"
                            style={{
                              background: isChosen
                                ? "hsl(142, 70%, 45%)"
                                : statusColor(s),
                              borderColor: isChosen
                                ? "hsl(142, 70%, 30%)"
                                : isAvail
                                ? "hsl(var(--border))"
                                : "rgba(0,0,0,0.1)",
                              cursor: isAvail ? "pointer" : "not-allowed",
                              opacity: isAvail ? 1 : 0.5,
                              transform: isChosen ? "scale(1.1)" : "scale(1)",
                            }}
                          >
                            {isChosen && (
                              <span className="text-[10px] font-black text-white">✓</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {partySize > 0 && (
                      <p className="text-xs text-center mt-2 font-bold text-foreground">{partySize}名選択中</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    {[
                      { label: "店名", value: restaurantName },
                      { label: "日時", value: dateStr },
                      { label: "人数", value: partySize > 0 ? `${partySize}名` : "席を選択してください" },
                    ].map(({ label, value }) => (
                      <div key={label} className="flex justify-between text-sm">
                        <span className="text-muted-foreground">{label}</span>
                        <span className="font-bold text-foreground">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <Button
                  onClick={handleConfirmReservation}
                  disabled={partySize === 0}
                  className="w-full bg-primary text-primary-foreground font-bold rounded-xl h-11 mt-3"
                >
                  予約
                </Button>
              </div>
            </div>
          </div>
        )}

        {step === "naming" && (
          <div className="p-6 space-y-4">
            <button onClick={() => setStep("confirm")} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-4 h-4" /> 戻る
            </button>
            <div className="text-center space-y-1">
              <h2 className="text-lg font-black text-foreground">予約が完了しました！</h2>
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
              disabled={!reservationName.trim()}
              className="w-full bg-primary text-primary-foreground font-bold rounded-xl h-12"
            >
              予約確定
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
                { label: "席", value: selectedTable || "" },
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
