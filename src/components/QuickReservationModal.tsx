import { useState, useMemo } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Calendar, MapPin, Clock, ArrowLeft, CheckCircle2 } from "lucide-react";

interface QuickReservationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const LOCATIONS = [
  { id: "letanton", label: "Lê Thánh Tôn", description: "Japanese Town エリア" },
  { id: "phamvietchanh", label: "Phạm Viết Chánh", description: "Street Food エリア" },
];

const TIME_SLOTS = [
  "17:00", "17:30", "18:00", "18:30",
  "19:00", "19:30", "20:00", "20:30",
  "21:00", "21:30",
];

const DAY_NAMES = ["日", "月", "火", "水", "木", "金", "土"];

const formatDateLabel = (date: Date) =>
  `${date.getMonth() + 1}/${date.getDate()} (${DAY_NAMES[date.getDay()]})`;

const QuickReservationModal = ({ open, onOpenChange }: QuickReservationModalProps) => {
  const [step, setStep] = useState<"select" | "confirm">("select");
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<"today" | "tomorrow">("today");
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  const tomorrow = useMemo(() => {
    const d = new Date(today);
    d.setDate(d.getDate() + 1);
    return d;
  }, [today]);

  const dateObj = selectedDate === "today" ? today : tomorrow;

  // Filter times: for today, only show future times
  const availableTimes = useMemo(() => {
    if (selectedDate === "tomorrow") return TIME_SLOTS;
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    return TIME_SLOTS.filter(t => {
      const [h, m] = t.split(":").map(Number);
      return h * 60 + m > currentMinutes;
    });
  }, [selectedDate]);

  const canProceed = selectedLocation && selectedTime;

  const handleNext = () => {
    if (canProceed) setStep("confirm");
  };

  const handleClose = (o: boolean) => {
    if (!o) {
      setStep("select");
      setSelectedLocation(null);
      setSelectedTime(null);
      setSelectedDate("today");
    }
    onOpenChange(o);
  };

  const locationData = LOCATIONS.find(l => l.id === selectedLocation);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md p-0 gap-0 rounded-2xl border-none overflow-hidden" style={{ background: "hsl(0, 0%, 7%)" }}>
        {step === "select" && (
          <div className="flex flex-col" style={{ maxHeight: "85vh" }}>
            {/* Header */}
            <div className="px-5 pt-5 pb-3">
              <h2 className="text-lg font-black text-white">今すぐ予約</h2>
              <p className="text-xs mt-1" style={{ color: "hsla(0, 0%, 100%, 0.5)" }}>
                日時とロケーションを選んでください
              </p>
            </div>

            <div className="px-5 pb-5 space-y-5 overflow-y-auto">
              {/* Location selection */}
              <div>
                <div className="flex items-center gap-1.5 mb-2.5">
                  <MapPin className="w-4 h-4" style={{ color: "hsl(45, 100%, 50%)" }} />
                  <span className="text-sm font-bold text-white">ロケーション</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {LOCATIONS.map(loc => {
                    const isActive = selectedLocation === loc.id;
                    return (
                      <button
                        key={loc.id}
                        onClick={() => setSelectedLocation(loc.id)}
                        className="flex flex-col items-start p-3 rounded-xl transition-all text-left"
                        style={{
                          background: isActive ? "hsla(45, 100%, 50%, 0.15)" : "hsla(0, 0%, 100%, 0.06)",
                          border: `1.5px solid ${isActive ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.1)"}`,
                        }}
                      >
                        <span className="text-xs font-bold" style={{ color: isActive ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.8)" }}>
                          {loc.label}
                        </span>
                        <span className="text-[10px] mt-0.5" style={{ color: "hsla(0, 0%, 100%, 0.4)" }}>
                          {loc.description}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Date selection */}
              <div>
                <div className="flex items-center gap-1.5 mb-2.5">
                  <Calendar className="w-4 h-4" style={{ color: "hsl(45, 100%, 50%)" }} />
                  <span className="text-sm font-bold text-white">日付</span>
                </div>
                <div className="flex gap-2">
                  {([
                    { key: "today" as const, label: `今日 ${formatDateLabel(today)}` },
                    { key: "tomorrow" as const, label: `明日 ${formatDateLabel(tomorrow)}` },
                  ]).map(({ key, label }) => {
                    const isActive = selectedDate === key;
                    return (
                      <button
                        key={key}
                        onClick={() => { setSelectedDate(key); setSelectedTime(null); }}
                        className="flex-1 px-3 py-2.5 rounded-xl text-xs font-bold transition-all"
                        style={{
                          background: isActive ? "hsla(45, 100%, 50%, 0.15)" : "hsla(0, 0%, 100%, 0.06)",
                          border: `1.5px solid ${isActive ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.1)"}`,
                          color: isActive ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.7)",
                        }}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Time selection */}
              <div>
                <div className="flex items-center gap-1.5 mb-2.5">
                  <Clock className="w-4 h-4" style={{ color: "hsl(45, 100%, 50%)" }} />
                  <span className="text-sm font-bold text-white">時間</span>
                </div>
                {availableTimes.length === 0 ? (
                  <p className="text-xs" style={{ color: "hsla(0, 0%, 100%, 0.4)" }}>
                    本日の予約可能な時間はありません。明日を選択してください。
                  </p>
                ) : (
                  <div className="grid grid-cols-5 gap-1.5">
                    {availableTimes.map(time => {
                      const isActive = selectedTime === time;
                      return (
                        <button
                          key={time}
                          onClick={() => setSelectedTime(time)}
                          className="px-2 py-2 rounded-lg text-xs font-bold transition-all"
                          style={{
                            background: isActive ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.06)",
                            color: isActive ? "hsl(0, 0%, 7%)" : "hsla(0, 0%, 100%, 0.7)",
                            border: `1px solid ${isActive ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.08)"}`,
                          }}
                        >
                          {time}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Next button */}
              <Button
                onClick={handleNext}
                disabled={!canProceed}
                className="w-full py-3 rounded-xl text-sm font-black"
                style={{
                  background: canProceed ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.1)",
                  color: canProceed ? "hsl(0, 0%, 7%)" : "hsla(0, 0%, 100%, 0.3)",
                }}
              >
                次へ進む
              </Button>
            </div>
          </div>
        )}

        {step === "confirm" && (
          <div className="flex flex-col" style={{ maxHeight: "85vh" }}>
            {/* Header */}
            <div className="px-5 pt-5 pb-3 flex items-center gap-3">
              <button
                onClick={() => setStep("select")}
                className="w-8 h-8 rounded-full flex items-center justify-center"
                style={{ background: "hsla(0, 0%, 100%, 0.1)" }}
              >
                <ArrowLeft className="w-4 h-4 text-white" />
              </button>
              <div>
                <h2 className="text-lg font-black text-white">予約内容の確認</h2>
                <p className="text-xs" style={{ color: "hsla(0, 0%, 100%, 0.5)" }}>
                  以下の内容でよろしいですか？
                </p>
              </div>
            </div>

            <div className="px-5 pb-5 space-y-4">
              {/* Summary card */}
              <div
                className="rounded-2xl p-4 space-y-3"
                style={{
                  background: "hsla(0, 0%, 100%, 0.06)",
                  border: "1px solid hsla(0, 0%, 100%, 0.1)",
                }}
              >
                {/* Location */}
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 shrink-0 mt-0.5" style={{ color: "hsl(45, 100%, 50%)" }} />
                  <div>
                    <p className="text-[10px] font-bold" style={{ color: "hsla(0, 0%, 100%, 0.4)" }}>ロケーション</p>
                    <p className="text-sm font-bold text-white">{locationData?.label}</p>
                    <p className="text-[10px]" style={{ color: "hsla(0, 0%, 100%, 0.5)" }}>{locationData?.description}</p>
                  </div>
                </div>

                <div className="h-px" style={{ background: "hsla(0, 0%, 100%, 0.08)" }} />

                {/* Date */}
                <div className="flex items-start gap-3">
                  <Calendar className="w-5 h-5 shrink-0 mt-0.5" style={{ color: "hsl(45, 100%, 50%)" }} />
                  <div>
                    <p className="text-[10px] font-bold" style={{ color: "hsla(0, 0%, 100%, 0.4)" }}>日付</p>
                    <p className="text-sm font-bold text-white">{formatDateLabel(dateObj)}</p>
                  </div>
                </div>

                <div className="h-px" style={{ background: "hsla(0, 0%, 100%, 0.08)" }} />

                {/* Time */}
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 shrink-0 mt-0.5" style={{ color: "hsl(45, 100%, 50%)" }} />
                  <div>
                    <p className="text-[10px] font-bold" style={{ color: "hsla(0, 0%, 100%, 0.4)" }}>時間</p>
                    <p className="text-sm font-bold text-white">{selectedTime}</p>
                  </div>
                </div>
              </div>

              {/* Confirm icon */}
              <div className="flex justify-center py-2">
                <CheckCircle2 className="w-12 h-12" style={{ color: "hsl(145, 63%, 42%)" }} />
              </div>

              <p className="text-xs text-center" style={{ color: "hsla(0, 0%, 100%, 0.5)" }}>
                ※ この後、お店を選んで座席予約ができます
              </p>

              {/* Confirm button */}
              <Button
                onClick={() => handleClose(false)}
                className="w-full py-3 rounded-xl text-sm font-black"
                style={{ background: "hsl(145, 63%, 42%)", color: "white" }}
              >
                確認しました
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default QuickReservationModal;
