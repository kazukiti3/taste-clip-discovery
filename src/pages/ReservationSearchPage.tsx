import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Users, Star, Wallet, Clock, Trophy, ChefHat } from "lucide-react";
import { useShops } from "@/hooks/useShops";
import ShopBadges from "@/components/ShopBadges";
import { useMemo } from "react";

const LUNCH_SLOTS = ["11:00〜13:00", "11:30〜13:30", "12:00〜14:00"];
const DINNER_SLOTS = ["17:00〜19:00", "18:00〜20:00", "19:00〜21:00"];

const ReservationSearchPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { data: shops } = useShops();

  const { area, date, mealType, selectedTime, partySize } = (location.state || {}) as {
    area?: string;
    date?: string;
    mealType?: "lunch" | "dinner" | null;
    selectedTime?: string | null;
    partySize?: number | null;
  };

  const filteredShops = useMemo(() => {
    if (!shops) return [];
    let result = shops;
    if (area) {
      result = result.filter(s => s.area === area);
    }
    return result;
  }, [shops, area]);

  const timeSlots = mealType === "dinner" ? DINNER_SLOTS : LUNCH_SLOTS;

  const formatDate = (d?: string) => {
    if (!d) return "";
    const dt = new Date(d);
    return `${dt.getMonth() + 1}/${dt.getDate()}`;
  };

  const getRankBadge = (index: number) => {
    if (index === 0) return { label: "🥇 1位", bg: "hsla(45, 100%, 50%, 0.15)", color: "hsl(45, 100%, 50%)" };
    if (index === 1) return { label: "🥈 2位", bg: "hsla(0, 0%, 80%, 0.15)", color: "hsl(0, 0%, 80%)" };
    if (index === 2) return { label: "🥉 3位", bg: "hsla(25, 80%, 50%, 0.15)", color: "hsl(25, 80%, 50%)" };
    return null;
  };

  return (
    <div className="min-h-screen" style={{ background: "hsl(0, 0%, 5%)" }}>
      {/* Header */}
      <div className="sticky top-0 z-50 px-4 py-3 flex items-center gap-3" style={{ background: "hsla(0, 0%, 5%, 0.95)", backdropFilter: "blur(12px)" }}>
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-full transition-all"
          style={{ background: "hsla(0, 0%, 100%, 0.1)" }}
        >
          <ArrowLeft className="w-5 h-5 text-white" />
        </button>
        <div className="flex-1">
          <h1 className="text-base font-black text-white">おすすめのお店</h1>
          <p className="text-[11px] mt-0.5" style={{ color: "hsla(0, 0%, 100%, 0.5)" }}>
            {date ? formatDate(date) : ""}
            {mealType ? ` · ${mealType === "lunch" ? "ランチ" : "ディナー"}` : ""}
            {selectedTime ? ` ${selectedTime}` : ""}
            {partySize ? ` · ${partySize}名` : ""}
          </p>
        </div>
      </div>

      {/* Results */}
      <div className="px-4 pb-24 pt-2 space-y-3">
        {filteredShops.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <ChefHat className="w-12 h-12 mb-3" style={{ color: "hsla(0, 0%, 100%, 0.2)" }} />
            <p className="text-sm" style={{ color: "hsla(0, 0%, 100%, 0.4)" }}>
              該当するお店が見つかりませんでした
            </p>
          </div>
        ) : (
          filteredShops.map((shop, index) => {
            const rankBadge = getRankBadge(index);
            const budgetText = shop.average_budget_min && shop.average_budget_max
              ? `¥${shop.average_budget_min.toLocaleString()}〜¥${shop.average_budget_max.toLocaleString()}`
              : shop.price_display || "—";

            return (
              <div
                key={shop.id}
                className="rounded-2xl overflow-hidden"
                style={{
                  background: "hsla(0, 0%, 100%, 0.06)",
                  border: "1px solid hsla(0, 0%, 100%, 0.1)",
                }}
              >
                {/* Thumbnail */}
                <div className="relative w-full" style={{ aspectRatio: "16/9" }}>
                  <img
                    src={shop.image_url || "/placeholder.svg"}
                    alt={shop.name}
                    className="w-full h-full object-cover"
                  />
                  <ShopBadges shop={shop} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                  {/* Rank badge */}
                  {rankBadge && (
                    <div
                      className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full text-[11px] font-black flex items-center gap-1"
                      style={{ background: rankBadge.bg, color: rankBadge.color, backdropFilter: "blur(8px)" }}
                    >
                      <Trophy className="w-3 h-3" />
                      {rankBadge.label}
                    </div>
                  )}

                  {/* Name overlay */}
                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    <h3 className="text-base font-black text-white">{shop.name}</h3>
                    {shop.description && (
                      <p className="text-[10px] mt-0.5 line-clamp-1" style={{ color: "hsla(0, 0%, 100%, 0.6)" }}>
                        {shop.description}
                      </p>
                    )}
                  </div>
                </div>

                {/* Info section */}
                <div className="p-3 space-y-2.5">
                  {/* Stats row */}
                  <div className="flex items-center gap-3 flex-wrap">
                    {/* Seats */}
                    <div className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" style={{ color: "hsl(45, 100%, 50%)" }} />
                      <span className="text-[11px] font-bold text-white">
                        {shop.total_seats ? `${shop.total_seats}席` : "—"}
                      </span>
                    </div>
                    {/* Rating */}
                    {shop.rating && (
                      <div className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-current" style={{ color: "hsl(45, 100%, 50%)" }} />
                        <span className="text-[11px] font-bold text-white">{shop.rating}</span>
                      </div>
                    )}
                    {/* Budget */}
                    <div className="flex items-center gap-1">
                      <Wallet className="w-3.5 h-3.5" style={{ color: "hsl(45, 100%, 50%)" }} />
                      <span className="text-[11px] font-bold text-white">{budgetText}</span>
                    </div>
                  </div>

                  {/* Available time slots */}
                  <div>
                    <div className="flex items-center gap-1 mb-1.5">
                      <Clock className="w-3 h-3" style={{ color: "hsla(0, 0%, 100%, 0.4)" }} />
                      <span className="text-[10px] font-bold" style={{ color: "hsla(0, 0%, 100%, 0.4)" }}>
                        予約可能な時間帯
                      </span>
                    </div>
                    <div className="flex gap-1.5">
                      {timeSlots.map((slot) => (
                        <button
                          key={slot}
                          onClick={() => navigate(`/reservation/${shop.id}`, { state: { date, time: slot, partySize } })}
                          className="flex-1 py-2 rounded-lg text-[10px] font-bold text-center transition-all"
                          style={{
                            background: "hsla(45, 100%, 50%, 0.1)",
                            border: "1px solid hsla(45, 100%, 50%, 0.3)",
                            color: "hsl(45, 100%, 50%)",
                          }}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Ranking tags */}
                  <div className="flex flex-wrap gap-1.5">
                    {shop.has_private_room && (
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold" style={{ background: "hsla(200, 80%, 50%, 0.15)", color: "hsl(200, 80%, 60%)" }}>
                        個室あり
                      </span>
                    )}
                    {shop.is_couple_friendly && (
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold" style={{ background: "hsla(340, 80%, 50%, 0.15)", color: "hsl(340, 80%, 60%)" }}>
                        カップル◎
                      </span>
                    )}
                    {shop.is_family_friendly && (
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold" style={{ background: "hsla(120, 60%, 40%, 0.15)", color: "hsl(120, 60%, 50%)" }}>
                        ファミリー◎
                      </span>
                    )}
                    {shop.average_budget_min && shop.average_budget_min <= 3000 && (
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold" style={{ background: "hsla(45, 100%, 50%, 0.15)", color: "hsl(45, 100%, 50%)" }}>
                        コスパ◎
                      </span>
                    )}
                    {shop.has_power_outlets && (
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold" style={{ background: "hsla(270, 60%, 50%, 0.15)", color: "hsl(270, 60%, 60%)" }}>
                        電源あり
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default ReservationSearchPage;
