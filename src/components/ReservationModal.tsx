import { useState, useMemo } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Clock, Users } from "lucide-react";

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

const generateLayout = (): TableData[] => [
  // Tables area (left side)
  { id: "A1", label: "テーブル1", seats: ["available", "available", "available", "available"], capacity: 4, type: "table", x: 8, y: 25, w: 18, h: 14 },
  { id: "A2", label: "テーブル2", seats: ["occupied", "occupied", "reserved", "available"], capacity: 4, type: "table", x: 8, y: 45, w: 18, h: 14 },
  { id: "A3", label: "テーブル3", seats: ["available", "available"], capacity: 2, type: "table", x: 8, y: 65, w: 18, h: 14 },
  // Booths (right side)
  { id: "B1", label: "ボックス1", seats: ["reserved", "reserved", "reserved", "reserved"], capacity: 4, type: "booth", x: 55, y: 25, w: 18, h: 14 },
  { id: "B2", label: "ボックス2", seats: ["available", "available", "available", "available"], capacity: 4, type: "booth", x: 55, y: 45, w: 18, h: 14 },
  { id: "B3", label: "ボックス3", seats: ["occupied", "occupied", "occupied", "occupied"], capacity: 4, type: "booth", x: 55, y: 65, w: 18, h: 14 },
  // Counter (bottom center)
  { id: "C", label: "カウンター", seats: ["available", "occupied", "available", "reserved", "available", "occupied"], capacity: 6, type: "counter", x: 20, y: 85, w: 50, h: 8 },
];

const statusColor = (s: SeatStatus) =>
  s === "available" ? "hsl(142, 70%, 45%)" : s === "reserved" ? "hsl(45, 93%, 47%)" : "hsl(0, 72%, 51%)";

const statusBg = (s: SeatStatus) =>
  s === "available" ? "hsl(142, 70%, 45%)" : s === "reserved" ? "hsl(45, 93%, 47%)" : "hsl(0, 72%, 51%)";

const ReservationModal = ({ restaurantName, open, onOpenChange }: ReservationModalProps) => {
  const [selectedTime, setSelectedTime] = useState("19:00");
  const [partySize, setPartySize] = useState(2);
  const [selectedTable, setSelectedTable] = useState<string | null>(null);
  const [step, setStep] = useState<"map" | "confirm" | "done">("map");

  const layout = useMemo(() => generateLayout(), []);
  const timeSlots = ["17:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30"];

  const availableCount = useMemo(() => {
    return layout.reduce((sum, t) => sum + t.seats.filter(s => s === "available").length, 0);
  }, [layout]);

  const handleTableClick = (table: TableData) => {
    if (!table.seats.some(s => s === "available")) return;
    setSelectedTable(table.id);
    setStep("confirm");
  };

  const handleClose = (o: boolean) => {
    if (!o) {
      setStep("map");
      setSelectedTable(null);
    }
    onOpenChange(o);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto p-0 gap-0 rounded-2xl border-none">
        {step === "map" && (
          <div className="p-5 space-y-4">
            <div>
              <h2 className="text-lg font-black text-foreground">{restaurantName}</h2>
              <p className="text-xs text-muted-foreground">席マップ・空き状況</p>
            </div>

            {/* Time & party size */}
            <div className="space-y-3">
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
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-primary" />
                <button onClick={() => setPartySize(Math.max(1, partySize - 1))} className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-sm font-bold text-foreground">-</button>
                <span className="text-sm font-bold text-foreground w-8 text-center">{partySize}名</span>
                <button onClick={() => setPartySize(Math.min(10, partySize + 1))} className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-sm font-bold text-foreground">+</button>
              </div>
            </div>

            {/* Legend */}
            <div className="flex items-center gap-4">
              {[
                { label: "空き", color: "hsl(142, 70%, 45%)" },
                { label: "予約済", color: "hsl(45, 93%, 47%)" },
                { label: "使用中", color: "hsl(0, 72%, 51%)" },
              ].map(({ label, color }) => (
                <div key={label} className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full" style={{ background: color }} />
                  <span className="text-[10px] text-muted-foreground">{label}</span>
                </div>
              ))}
              <span className="ml-auto text-xs font-bold text-primary">{availableCount}席空き</span>
            </div>

            {/* Floor plan */}
            <div className="relative bg-muted/30 rounded-xl border border-border overflow-hidden" style={{ aspectRatio: "4/3" }}>
              {/* Entrance label */}
              <div className="absolute top-1 left-1/2 -translate-x-1/2 text-[9px] font-bold text-muted-foreground bg-muted/60 px-2 py-0.5 rounded-full">
                入口 ↓
              </div>
              {/* Kitchen label */}
              <div className="absolute left-1/2 -translate-x-1/2 text-[9px] font-bold text-muted-foreground bg-muted/60 px-2 py-0.5 rounded-full" style={{ top: "12%" }}>
                🍳 厨房
              </div>
              {/* Aisle labels */}
              <div className="absolute text-[8px] text-muted-foreground/50 font-bold" style={{ left: "38%", top: "50%", transform: "rotate(-90deg)" }}>
                通路
              </div>

              {/* Tables rendered on floor plan */}
              {layout.map(table => {
                const allUnavailable = !table.seats.some(s => s === "available");
                return (
                  <button
                    key={table.id}
                    onClick={() => handleTableClick(table)}
                    disabled={allUnavailable}
                    className={`absolute rounded-lg border-2 flex flex-col items-center justify-center transition-all ${
                      allUnavailable
                        ? "border-border/50 bg-muted/20 opacity-50 cursor-not-allowed"
                        : "border-border bg-card hover:border-primary hover:shadow-md cursor-pointer"
                    }`}
                    style={{
                      left: `${table.x}%`,
                      top: `${table.y}%`,
                      width: `${table.w}%`,
                      height: `${table.h}%`,
                    }}
                  >
                    <span className="text-[8px] text-muted-foreground font-bold">{table.label}</span>
                    <div className="flex gap-0.5 mt-0.5">
                      {table.seats.map((s, i) => (
                        <span
                          key={i}
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ background: statusColor(s) }}
                        />
                      ))}
                    </div>
                    <span className="text-[7px] text-muted-foreground">{table.capacity}名</span>
                  </button>
                );
              })}
            </div>

            <p className="text-[10px] text-muted-foreground text-center">空いている席をタップして予約</p>
          </div>
        )}

        {step === "confirm" && (
          <div className="p-6 space-y-4">
            <button onClick={() => setStep("map")} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-4 h-4" /> 戻る
            </button>
            <h2 className="text-lg font-black text-foreground text-center">予約確認</h2>
            <div className="bg-muted/50 rounded-xl p-4 space-y-2">
              {[
                { label: "店名", value: restaurantName },
                { label: "日時", value: `今日 ${selectedTime}` },
                { label: "人数", value: `${partySize}名` },
                { label: "席", value: selectedTable || "" },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{label}</span>
                  <span className="font-bold text-foreground">{value}</span>
                </div>
              ))}
            </div>
            <Button
              onClick={() => setStep("done")}
              className="w-full bg-primary text-primary-foreground font-bold rounded-xl h-12"
            >
              予約を確定する
            </Button>
          </div>
        )}

        {step === "done" && (
          <div className="p-6 space-y-4 text-center">
            <div className="text-4xl">🎉</div>
            <h2 className="text-lg font-black text-foreground">予約が完了しました！</h2>
            <p className="text-sm text-muted-foreground">店頭で合言葉をお伝えください</p>
            <div className="bg-muted/50 rounded-xl p-4 space-y-2">
              {[
                { label: "店名", value: restaurantName },
                { label: "日時", value: `今日 ${selectedTime}` },
                { label: "席", value: selectedTable || "" },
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
