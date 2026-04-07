import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { MapPin, Clock, UtensilsCrossed, Sun, Moon, Users, X, CalendarDays } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface QuickReservationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectShop?: (shopId: string) => void;
}

const LOCATIONS = [
  { id: "letanton", label: "Lê Thánh Tôn", description: "Japanese Town エリア", area: "Lê Thánh Tôn" },
  { id: "phamvietchanh", label: "Phạm Viết Chánh", description: "Street Food エリア", area: "Phạm Viết Chánh" },
  { id: "benthanh", label: "Bến Thành", description: "Market エリア", area: "Bến Thành" },
];

const PARTY_SIZES = [1, 2, 3, 4];

const LUNCH_TIMES = ["11:00", "11:30", "12:00", "12:30", "13:00", "13:30"];
const DINNER_TIMES = ["17:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30"];

const QuickReservationModal = ({ open, onOpenChange, onSelectShop }: QuickReservationModalProps) => {
  const [selectedLocation, setSelectedLocation] = useState<string | null>("letanton");
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [mealType, setMealType] = useState<"lunch" | "dinner" | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [partySize, setPartySize] = useState<number | null>(null);
  const [timePickerOpen, setTimePickerOpen] = useState(false);
  const [timePickerType, setTimePickerType] = useState<"lunch" | "dinner">("lunch");
  const [showLargePartyModal, setShowLargePartyModal] = useState(false);

  const navigate = useNavigate();
  const calendarScrollRef = useRef<HTMLDivElement>(null);

  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  const scrollCalendarToToday = useCallback(() => {
    const container = calendarScrollRef.current;
    if (!container) return;
    const tryScroll = () => {
      const todayEl = container.querySelector(".rdp-day_today");
      if (todayEl) {
        const containerRect = container.getBoundingClientRect();
        const elRect = todayEl.getBoundingClientRect();
        const scrollOffset = elRect.top - containerRect.top + container.scrollTop - containerRect.height / 2 + elRect.height / 2;
        container.scrollTo({ top: Math.max(0, scrollOffset), behavior: "auto" });
      }
    };
    requestAnimationFrame(() => {
      setTimeout(tryScroll, 50);
      setTimeout(tryScroll, 200);
      setTimeout(tryScroll, 500);
    });
  }, []);

  useEffect(() => {
    if (open) {
      scrollCalendarToToday();
    }
  }, [open, scrollCalendarToToday]);

  const handleClose = (o: boolean) => {
    if (!o) {
      setSelectedLocation("letanton");
      setSelectedDate(undefined);
      setMealType(null);
      setSelectedTime(null);
      setPartySize(null);
      setTimePickerOpen(false);
      setShowLargePartyModal(false);
    }
    onOpenChange(o);
  };

  const handleMealTypeClick = (type: "lunch" | "dinner") => {
    setTimePickerType(type);
    setTimePickerOpen(true);
  };

  const handleTimeSelect = (time: string) => {
    setMealType(timePickerType);
    setSelectedTime(time);
    setTimePickerOpen(false);
  };

  const handleReserveClick = () => {
    const loc = LOCATIONS.find(l => l.id === selectedLocation);
    handleClose(false);
    navigate("/reservation-search", {
      state: {
        area: loc?.area || loc?.label,
        date: selectedDate?.toISOString(),
        mealType,
        selectedTime,
        partySize,
      },
    });
  };

  return (
    <>
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="max-w-md p-0 gap-0 rounded-2xl border-none overflow-hidden animate-scale-in" style={{ background: "hsl(0, 0%, 7%)" }}>
          <div className="flex flex-col" style={{ maxHeight: "85vh" }}>
            {/* Header */}
            <div className="px-5 pt-5 pb-3">
              <h2 className="text-lg font-black text-white">今すぐ予約</h2>
              <p className="text-xs mt-1" style={{ color: "hsla(0, 0%, 100%, 0.5)" }}>
                条件を選んでお店を探しましょう
              </p>
            </div>

            <div className="px-5 pb-5 space-y-4 overflow-y-auto">
              {/* Location selection */}
              <div>
                <div className="flex items-center gap-1.5 mb-2">
                  <MapPin className="w-4 h-4" style={{ color: "hsl(45, 100%, 50%)" }} />
                  <span className="text-sm font-bold text-white">ロケーション</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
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
                        <span className="text-[10px] font-bold leading-tight" style={{ color: isActive ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.8)" }}>
                          {loc.label}
                        </span>
                        <span className="text-[9px] mt-0.5" style={{ color: "hsla(0, 0%, 100%, 0.4)" }}>
                          {loc.description}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Calendar + Party size side by side */}
              <div>
                <div className="flex items-center gap-1.5 mb-2">
                  <Clock className="w-4 h-4" style={{ color: "hsl(45, 100%, 50%)" }} />
                  <span className="text-sm font-bold text-white">日付 / 人数</span>
                </div>
                <div className="flex gap-2">
                  {/* Calendar - fills remaining space */}
                  <div
                    ref={calendarScrollRef}
                    className="rounded-xl overflow-hidden flex-1 min-w-0"
                    style={{
                      background: "hsl(0, 0%, 100%)",
                      border: "1px solid hsla(0, 0%, 0%, 0.1)",
                      maxHeight: "220px",
                      overflowY: "auto",
                    }}
                  >
                    <CalendarComponent
                      mode="single"
                      selected={selectedDate}
                      onSelect={(date) => setSelectedDate(date)}
                      disabled={(date) => date < today}
                      numberOfMonths={4}
                      className="p-0.5 pointer-events-auto origin-top-left scale-[0.78] [&_.rdp-months]:flex-col [&_.rdp-months]:space-x-0 [&_.rdp-months]:space-y-0.5 [&_.rdp-day]:text-gray-800 [&_.rdp-day]:h-6 [&_.rdp-day]:w-6 [&_.rdp-day]:text-[9px] [&_.rdp-head_cell]:text-gray-500 [&_.rdp-head_cell]:w-6 [&_.rdp-head_cell]:text-[8px] [&_.rdp-caption_label]:text-gray-900 [&_.rdp-caption_label]:font-bold [&_.rdp-caption_label]:text-[10px] [&_.rdp-nav_button]:text-gray-700 [&_.rdp-nav_button]:border-gray-300 [&_.rdp-nav_button]:h-5 [&_.rdp-nav_button]:w-5 [&_.rdp-day_selected]:!bg-amber-500 [&_.rdp-day_selected]:!text-white [&_.rdp-day_today]:bg-amber-100 [&_.rdp-day_today]:text-amber-800 [&_.rdp-row]:mt-0 [&_.rdp-cell]:h-6 [&_.rdp-cell]:w-6 [&_.rdp-table]:space-y-0 [&_.rdp-caption]:pt-0.5 [&_.rdp-month]:space-y-0.5"
                    />
                  </div>
                  {/* Party size */}
                  <div className="w-[72px] shrink-0">
                    <div className="flex items-center gap-1 mb-1.5">
                      <Users className="w-3 h-3" style={{ color: "hsl(45, 100%, 50%)" }} />
                      <span className="text-[11px] font-bold text-white">人数</span>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      {PARTY_SIZES.map(size => {
                        const isActive = partySize === size;
                        return (
                          <button
                            key={size}
                            onClick={() => setPartySize(size)}
                            className="py-2 rounded-lg text-[11px] font-bold transition-all w-full"
                            style={{
                              background: isActive ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.06)",
                              color: isActive ? "hsl(0, 0%, 7%)" : "hsla(0, 0%, 100%, 0.7)",
                              border: `1px solid ${isActive ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.08)"}`,
                            }}
                          >
                            {size}名
                          </button>
                        );
                      })}
                      {/* 5+ button */}
                      <button
                        onClick={() => setShowLargePartyModal(true)}
                        className="py-2 rounded-lg text-[11px] font-bold transition-all w-full"
                        style={{
                          background: partySize && partySize >= 5 ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.06)",
                          color: partySize && partySize >= 5 ? "hsl(0, 0%, 7%)" : "hsla(0, 0%, 100%, 0.7)",
                          border: `1px solid ${partySize && partySize >= 5 ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.08)"}`,
                        }}
                      >
                        {partySize && partySize >= 5 ? `${partySize}名` : "5+"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Meal type - full width */}
              <div>
                <div className="flex items-center gap-1 mb-1.5">
                  <UtensilsCrossed className="w-3.5 h-3.5" style={{ color: "hsl(45, 100%, 50%)" }} />
                  <span className="text-[11px] font-bold text-white">時間帯</span>
                </div>
                <div className="flex gap-2">
                  {([
                    { key: "lunch" as const, label: "ランチ", Icon: Sun },
                    { key: "dinner" as const, label: "ディナー", Icon: Moon },
                  ]).map(({ key, label, Icon }) => {
                    const isActive = mealType === key;
                    return (
                      <button
                        key={key}
                        onClick={() => handleMealTypeClick(key)}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg transition-all"
                        style={{
                          background: isActive ? "hsla(45, 100%, 50%, 0.15)" : "hsla(0, 0%, 100%, 0.06)",
                          border: `1.5px solid ${isActive ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.1)"}`,
                        }}
                      >
                        <Icon className="w-4 h-4" style={{ color: isActive ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.6)" }} />
                        <span className="text-xs font-bold" style={{ color: isActive ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.8)" }}>
                          {label}
                        </span>
                        {isActive && selectedTime && (
                          <span className="text-[10px] ml-0.5" style={{ color: "hsl(45, 100%, 50%)" }}>
                            {selectedTime}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Reserve button */}
              <button
                onClick={handleReserveClick}
                className="py-2.5 rounded-xl text-sm font-black transition-all w-full flex items-center justify-center gap-1.5"
                style={{
                  background: "hsl(45, 100%, 50%)",
                  color: "hsl(0, 0%, 7%)",
                }}
              >
                <CalendarDays className="w-4 h-4" />
                予約
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Time picker modal */}
      <Dialog open={timePickerOpen} onOpenChange={setTimePickerOpen}>
        <DialogContent className="max-w-xs p-0 gap-0 rounded-2xl border-none overflow-hidden" style={{ background: "hsl(0, 0%, 10%)" }}>
          <div className="px-5 pt-5 pb-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {timePickerType === "lunch" ? (
                <Sun className="w-5 h-5" style={{ color: "hsl(45, 100%, 50%)" }} />
              ) : (
                <Moon className="w-5 h-5" style={{ color: "hsl(45, 100%, 50%)" }} />
              )}
              <h3 className="text-base font-black text-white">
                {timePickerType === "lunch" ? "ランチ" : "ディナー"}の時間
              </h3>
            </div>
            <button onClick={() => setTimePickerOpen(false)} className="p-1 rounded-full" style={{ background: "hsla(0, 0%, 100%, 0.1)" }}>
              <X className="w-4 h-4 text-white" />
            </button>
          </div>
          <div className="px-5 pb-5 pt-2">
            <div className="grid grid-cols-3 gap-2">
              {(timePickerType === "lunch" ? LUNCH_TIMES : DINNER_TIMES).map(time => {
                const isActive = selectedTime === time && mealType === timePickerType;
                return (
                  <button
                    key={time}
                    onClick={() => handleTimeSelect(time)}
                    className="py-2.5 rounded-xl text-sm font-bold transition-all"
                    style={{
                      background: isActive ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.08)",
                      color: isActive ? "hsl(0, 0%, 7%)" : "hsla(0, 0%, 100%, 0.8)",
                      border: `1.5px solid ${isActive ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.1)"}`,
                    }}
                  >
                    {time}
                  </button>
                );
              })}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Large party modal (5-20) */}
      <Dialog open={showLargePartyModal} onOpenChange={setShowLargePartyModal}>
        <DialogContent className="max-w-xs p-0 gap-0 rounded-2xl border-none overflow-hidden" style={{ background: "hsl(0, 0%, 10%)" }}>
          <div className="px-5 pt-5 pb-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5" style={{ color: "hsl(45, 100%, 50%)" }} />
              <h3 className="text-base font-black text-white">人数を選択</h3>
            </div>
            <button onClick={() => setShowLargePartyModal(false)} className="p-1 rounded-full" style={{ background: "hsla(0, 0%, 100%, 0.1)" }}>
              <X className="w-4 h-4 text-white" />
            </button>
          </div>
          <div className="px-5 pb-5 pt-2">
            <div className="grid grid-cols-4 gap-2">
              {Array.from({ length: 16 }, (_, i) => i + 5).map(n => {
                const isActive = partySize === n;
                return (
                  <button
                    key={n}
                    onClick={() => { setPartySize(n); setShowLargePartyModal(false); }}
                    className="py-2.5 rounded-xl text-sm font-bold transition-all"
                    style={{
                      background: isActive ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.08)",
                      color: isActive ? "hsl(0, 0%, 7%)" : "hsla(0, 0%, 100%, 0.8)",
                      border: `1.5px solid ${isActive ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.1)"}`,
                    }}
                  >
                    {n}名
                  </button>
                );
              })}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default QuickReservationModal;
