import { useState, useMemo, useRef, useEffect } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { MapPin, Clock, UtensilsCrossed, Sun } from "lucide-react";
import { useShops, ShopRow } from "@/hooks/useShops";

interface QuickReservationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectShop?: (shopId: string) => void;
}

const LOCATIONS = [
  { id: "letanton", label: "Lê Thánh Tôn", description: "Japanese Town エリア", area: "Lê Thánh Tôn" },
  { id: "phamvietchanh", label: "Phạm Viết Chánh", description: "Street Food エリア", area: "Phạm Viết Chánh" },
];

const LUNCH_TIMES = ["11:00", "11:30", "12:00", "12:30", "13:00", "13:30", "14:00"];
const DINNER_TIMES = ["17:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00", "21:30"];

const QuickReservationModal = ({ open, onOpenChange, onSelectShop }: QuickReservationModalProps) => {
  const [selectedLocation, setSelectedLocation] = useState<string | null>("letanton");
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [mealType, setMealType] = useState<"lunch" | "dinner" | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const { data: shops } = useShops();
  const mealTypeRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  // Filter times for today
  const availableTimes = useMemo(() => {
    if (!mealType) return [];
    const slots = mealType === "lunch" ? LUNCH_TIMES : DINNER_TIMES;
    if (!selectedDate || selectedDate.getTime() > today.getTime()) return slots;
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    return slots.filter(t => {
      const [h, m] = t.split(":").map(Number);
      return h * 60 + m > currentMinutes;
    });
  }, [mealType, selectedDate, today]);

  // Filter shops by selected location
  const filteredShops = useMemo(() => {
    if (!shops || !selectedLocation) return [];
    const loc = LOCATIONS.find(l => l.id === selectedLocation);
    if (!loc) return [];
    return shops.filter(s => s.area === loc.area || s.area === loc.label);
  }, [shops, selectedLocation]);

  const handleClose = (o: boolean) => {
    if (!o) {
      setSelectedLocation("letanton");
      setSelectedDate(undefined);
      setMealType(null);
      setSelectedTime(null);
    }
    onOpenChange(o);
  };

  // Show shops as soon as location + date + time are all selected
  const hasSelection = !!(selectedLocation && selectedDate && selectedTime);

  return (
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

          <div ref={scrollContainerRef} className="px-5 pb-5 space-y-4 overflow-y-auto">
            {/* Location selection */}
            <div>
              <div className="flex items-center gap-1.5 mb-2">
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

            {/* Calendar date picker */}
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <Clock className="w-4 h-4" style={{ color: "hsl(45, 100%, 50%)" }} />
                <span className="text-sm font-bold text-white">日付</span>
              </div>
              <div className="rounded-xl overflow-hidden" style={{ background: "hsl(0, 0%, 100%)", border: "1px solid hsla(0, 0%, 0%, 0.1)", maxHeight: "200px", overflowY: "auto" }}>
                <CalendarComponent
                  mode="single"
                  selected={selectedDate}
                  onSelect={(date) => {
                    setSelectedDate(date);
                    setSelectedTime(null);
                    setTimeout(() => {
                      if (scrollContainerRef.current && mealTypeRef.current) {
                        const container = scrollContainerRef.current;
                        const el = mealTypeRef.current;
                        const containerRect = container.getBoundingClientRect();
                        const elRect = el.getBoundingClientRect();
                        const offset = elRect.top - containerRect.top + container.scrollTop - containerRect.height * 0.3;
                        container.scrollTo({ top: offset, behavior: "smooth" });
                      }
                    }, 150);
                  }}
                  disabled={(date) => date < today}
                  numberOfMonths={4}
                  className="p-2 pointer-events-auto [&_.rdp-months]:flex-col [&_.rdp-months]:space-x-0 [&_.rdp-months]:space-y-2 [&_.rdp-day]:text-gray-800 [&_.rdp-head_cell]:text-gray-500 [&_.rdp-caption_label]:text-gray-900 [&_.rdp-caption_label]:font-bold [&_.rdp-nav_button]:text-gray-700 [&_.rdp-nav_button]:border-gray-300 [&_.rdp-day_selected]:!bg-amber-500 [&_.rdp-day_selected]:!text-white [&_.rdp-day_today]:bg-amber-100 [&_.rdp-day_today]:text-amber-800"
                />
              </div>
            </div>

            {/* Meal type selection */}
            {selectedDate && (
              <div ref={mealTypeRef}>
                <div className="flex items-center gap-1.5 mb-2">
                  <UtensilsCrossed className="w-4 h-4" style={{ color: "hsl(45, 100%, 50%)" }} />
                  <span className="text-sm font-bold text-white">時間帯</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {([
                    { key: "lunch" as const, label: "ランチ", desc: "11:00〜14:00", icon: Sun },
                    { key: "dinner" as const, label: "ディナー", desc: "17:00〜21:30", icon: UtensilsCrossed },
                  ]).map(({ key, label, desc }) => {
                    const isActive = mealType === key;
                    return (
                      <button
                        key={key}
                        onClick={() => {
                          setMealType(key);
                          setSelectedTime(null);
                          setTimeout(() => {
                            timeRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
                          }, 100);
                        }}
                        className="flex flex-col items-center p-3 rounded-xl transition-all"
                        style={{
                          background: isActive ? "hsla(45, 100%, 50%, 0.15)" : "hsla(0, 0%, 100%, 0.06)",
                          border: `1.5px solid ${isActive ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.1)"}`,
                        }}
                      >
                        <span className="text-xs font-bold" style={{ color: isActive ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.8)" }}>
                          {label}
                        </span>
                        <span className="text-[10px] mt-0.5" style={{ color: "hsla(0, 0%, 100%, 0.4)" }}>{desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Time slots */}
            {mealType && (
              <div ref={timeRef}>
                <div className="flex items-center gap-1.5 mb-2">
                  <Clock className="w-4 h-4" style={{ color: "hsl(45, 100%, 50%)" }} />
                  <span className="text-sm font-bold text-white">時間</span>
                </div>
                {availableTimes.length === 0 ? (
                  <p className="text-xs" style={{ color: "hsla(0, 0%, 100%, 0.4)" }}>
                    選択可能な時間がありません。別の日付を選んでください。
                  </p>
                ) : (
                  <div className="grid grid-cols-4 gap-1.5">
                    {availableTimes.map(time => {
                      const isActive = selectedTime === time;
                      return (
                        <button
                          key={time}
                          onClick={() => {
                            setSelectedTime(time);
                            setTimeout(() => {
                              resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
                            }, 150);
                          }}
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
            )}

            {/* Restaurant results */}
            {hasSelection && (
              <div ref={resultsRef}>
                <div className="flex items-center gap-1.5 mb-2">
                  <UtensilsCrossed className="w-4 h-4" style={{ color: "hsl(45, 100%, 50%)" }} />
                  <span className="text-sm font-bold text-white">おすすめのお店</span>
                </div>
                {filteredShops.length === 0 ? (
                  <p className="text-xs" style={{ color: "hsla(0, 0%, 100%, 0.4)" }}>
                    該当するお店が見つかりませんでした。
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {filteredShops.map((shop) => (
                      <button
                        key={shop.id}
                        onClick={() => {
                          onSelectShop?.(shop.id);
                          handleClose(false);
                        }}
                        className="rounded-xl overflow-hidden transition-all text-left"
                        style={{
                          background: "hsla(0, 0%, 100%, 0.06)",
                          border: "1px solid hsla(0, 0%, 100%, 0.1)",
                        }}
                      >
                        <div className="relative w-full" style={{ aspectRatio: "16/9" }}>
                          <img
                            src={shop.image_url || "/placeholder.svg"}
                            alt={shop.name}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                        </div>
                        <div className="p-2">
                          <p className="text-[11px] font-bold text-white line-clamp-1">{shop.name}</p>
                          <p className="text-[9px] mt-0.5" style={{ color: "hsla(0, 0%, 100%, 0.5)" }}>
                            {shop.price_display || ""}
                            {shop.rating ? ` · ★${shop.rating}` : ""}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default QuickReservationModal;
