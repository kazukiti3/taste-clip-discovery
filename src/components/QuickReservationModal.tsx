import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { MapPin, Clock, UtensilsCrossed, Sun, Users } from "lucide-react";
import { useShops } from "@/hooks/useShops";

interface QuickReservationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectShop?: (shopId: string) => void;
}

const LOCATIONS = [
  { id: "letanton", label: "Lê Thánh Tôn", description: "Japanese Town エリア", area: "Lê Thánh Tôn" },
  { id: "phamvietchanh", label: "Phạm Viết Chánh", description: "Street Food エリア", area: "Phạm Viết Chánh" },
];

const PARTY_SIZES = [1, 2, 3, 4];

const QuickReservationModal = ({ open, onOpenChange, onSelectShop }: QuickReservationModalProps) => {
  const [selectedLocation, setSelectedLocation] = useState<string | null>("letanton");
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [mealType, setMealType] = useState<"lunch" | "dinner" | null>(null);
  const [partySize, setPartySize] = useState<number | null>(null);

  const { data: shops } = useShops();
  const calendarScrollRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  // Auto-scroll calendar so today's month is centered
  const scrollCalendarToToday = useCallback(() => {
    const container = calendarScrollRef.current;
    if (!container) return;
    // Find the today cell or current month caption
    setTimeout(() => {
      const todayEl = container.querySelector(".rdp-day_today") || container.querySelector("[aria-selected='true']");
      if (todayEl) {
        const containerRect = container.getBoundingClientRect();
        const elRect = todayEl.getBoundingClientRect();
        const scrollOffset = elRect.top - containerRect.top + container.scrollTop - containerRect.height / 3;
        container.scrollTo({ top: Math.max(0, scrollOffset), behavior: "auto" });
      }
    }, 50);
  }, []);

  useEffect(() => {
    if (open) {
      scrollCalendarToToday();
    }
  }, [open, scrollCalendarToToday]);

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
      setPartySize(null);
    }
    onOpenChange(o);
  };

  // Show results when any meaningful selection beyond location+date
  const hasSelection = !!(selectedLocation && selectedDate && (mealType || partySize));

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

            {/* Calendar + Right panel side by side */}
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <Clock className="w-4 h-4" style={{ color: "hsl(45, 100%, 50%)" }} />
                <span className="text-sm font-bold text-white">日付・時間帯・人数</span>
              </div>
              <div className="flex gap-2">
                {/* Calendar - left side, compact */}
                <div
                  ref={calendarScrollRef}
                  className="rounded-xl overflow-hidden flex-shrink-0"
                  style={{
                    background: "hsl(0, 0%, 100%)",
                    border: "1px solid hsla(0, 0%, 0%, 0.1)",
                    maxHeight: "220px",
                    overflowY: "auto",
                    width: "58%",
                  }}
                >
                  <CalendarComponent
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => {
                      setSelectedDate(date);
                      setTimeout(() => {
                        if (hasSelection) {
                          resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
                        }
                      }, 150);
                    }}
                    disabled={(date) => date < today}
                    numberOfMonths={4}
                    className="p-1 pointer-events-auto text-[11px] [&_.rdp-months]:flex-col [&_.rdp-months]:space-x-0 [&_.rdp-months]:space-y-1 [&_.rdp-day]:text-gray-800 [&_.rdp-day]:h-7 [&_.rdp-day]:w-7 [&_.rdp-day]:text-[11px] [&_.rdp-head_cell]:text-gray-500 [&_.rdp-head_cell]:w-7 [&_.rdp-head_cell]:text-[10px] [&_.rdp-caption_label]:text-gray-900 [&_.rdp-caption_label]:font-bold [&_.rdp-caption_label]:text-xs [&_.rdp-nav_button]:text-gray-700 [&_.rdp-nav_button]:border-gray-300 [&_.rdp-nav_button]:h-6 [&_.rdp-nav_button]:w-6 [&_.rdp-day_selected]:!bg-amber-500 [&_.rdp-day_selected]:!text-white [&_.rdp-day_today]:bg-amber-100 [&_.rdp-day_today]:text-amber-800 [&_.rdp-row]:mt-0.5 [&_.rdp-cell]:h-7 [&_.rdp-cell]:w-7 [&_.rdp-table]:space-y-0 [&_.rdp-caption]:pt-0.5 [&_.rdp-month]:space-y-1"
                  />
                </div>

                {/* Right panel - meal type + party size */}
                <div className="flex flex-col gap-2 flex-1 min-w-0">
                  {/* Meal type */}
                  <div>
                    <div className="flex items-center gap-1 mb-1.5">
                      <UtensilsCrossed className="w-3 h-3" style={{ color: "hsl(45, 100%, 50%)" }} />
                      <span className="text-[11px] font-bold text-white">時間帯</span>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      {([
                        { key: "lunch" as const, label: "ランチ", desc: "11-14時", icon: Sun },
                        { key: "dinner" as const, label: "ディナー", desc: "17-21時", icon: UtensilsCrossed },
                      ]).map(({ key, label, desc }) => {
                        const isActive = mealType === key;
                        return (
                          <button
                            key={key}
                            onClick={() => {
                              setMealType(key);
                              setTimeout(() => {
                                if (selectedDate) {
                                  resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
                                }
                              }, 150);
                            }}
                            className="flex flex-col items-center p-2 rounded-lg transition-all"
                            style={{
                              background: isActive ? "hsla(45, 100%, 50%, 0.15)" : "hsla(0, 0%, 100%, 0.06)",
                              border: `1.5px solid ${isActive ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.1)"}`,
                            }}
                          >
                            <span className="text-[11px] font-bold" style={{ color: isActive ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.8)" }}>
                              {label}
                            </span>
                            <span className="text-[9px]" style={{ color: "hsla(0, 0%, 100%, 0.4)" }}>{desc}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Party size */}
                  <div>
                    <div className="flex items-center gap-1 mb-1.5">
                      <Users className="w-3 h-3" style={{ color: "hsl(45, 100%, 50%)" }} />
                      <span className="text-[11px] font-bold text-white">人数</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {PARTY_SIZES.map(size => {
                        const isActive = partySize === size;
                        return (
                          <button
                            key={size}
                            onClick={() => {
                              setPartySize(size);
                              setTimeout(() => {
                                if (selectedDate) {
                                  resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
                                }
                              }, 150);
                            }}
                            className="py-1.5 rounded-lg text-[11px] font-bold transition-all"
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
                    </div>
                  </div>
                </div>
              </div>
            </div>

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
