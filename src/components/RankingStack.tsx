import { useState } from "react";
import { Star, LucideIcon } from "lucide-react";

interface Restaurant {
  id: number;
  name: string;
  image: string;
  area: string;
  rating: number;
  price: string;
}

interface CardData {
  label: string;
  restaurants: Restaurant[];
  bgImage?: string;
}

interface RankingStackProps {
  genre: string;
  color: string;
  darkColor: string;
  lightColors: string[];
  cards: CardData[];
  icon: LucideIcon;
}

const RankingStack = ({ genre, color, darkColor, lightColors, cards, icon: Icon }: RankingStackProps) => {
  const [activeCard, setActiveCard] = useState(0);

  const TAB_HEIGHT = 36;

  return (
    <div className="relative" style={{ paddingTop: (cards.length - 1) * TAB_HEIGHT + 56 }}>
      {/* Genre icon header */}
      <div
        className="absolute top-0 left-0 right-0 h-14 rounded-t-2xl flex items-center justify-center"
        style={{
          background: `linear-gradient(135deg, ${lightColors[0]}, ${lightColors[1]})`,
          boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
          zIndex: 100,
        }}
      >
        <Icon className="w-8 h-8 text-white drop-shadow-lg" strokeWidth={2.5} />
      </div>

      {cards.map((card, i) => {
        const isActive = i === activeCard;
        const isBehind = i < activeCard;

        const topOffset = isBehind
          ? 56 + i * TAB_HEIGHT
          : i > activeCard
          ? 56 + activeCard * TAB_HEIGHT + TAB_HEIGHT * (i - activeCard)
          : 56 + i * TAB_HEIGHT;

        const bgColor = lightColors[i % lightColors.length];

        return (
          <div
            key={card.label}
            className="transition-all duration-300 ease-out"
            style={{
              position: isActive ? "relative" : "absolute",
              top: isActive ? 0 : topOffset,
              left: 0,
              right: 0,
              zIndex: isActive ? 10 : cards.length - Math.abs(i - activeCard),
              marginTop: isActive ? -(activeCard * TAB_HEIGHT + 56) : 0,
              filter: isActive ? "none" : "brightness(0.8)",
              perspective: "800px",
            }}
          >
            {/* Tab */}
            <button
              onClick={() => setActiveCard(i)}
              className={`w-full text-left rounded-t-xl px-4 font-bold text-white transition-all flex items-center gap-2 ${
                isActive
                  ? "cursor-default text-xs"
                  : "cursor-pointer hover:brightness-110 hover:-translate-y-0.5 text-[10px]"
              }`}
              style={{
                background: bgColor,
                height: TAB_HEIGHT,
                borderTop: "2px solid rgba(255,255,255,0.35)",
                borderLeft: "1px solid rgba(255,255,255,0.2)",
                borderRight: "1px solid rgba(0,0,0,0.1)",
                boxShadow: isActive
                  ? "0 -4px 16px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.25)"
                  : "0 -2px 8px rgba(0,0,0,0.15)",
              }}
            >
              {!isActive && <span className="w-1.5 h-1.5 rounded-full bg-white/50 shrink-0" />}
              {card.label}
            </button>

            {/* ===== TRADING CARD BODY ===== */}
            <div
              className="overflow-hidden transition-all duration-300"
              style={{
                maxHeight: isActive ? 600 : 0,
                opacity: isActive ? 1 : 0,
                borderRadius: "0 0 16px 16px",
                transform: isActive ? "rotateX(0deg)" : "rotateX(8deg)",
                transformOrigin: "top center",
                boxShadow: isActive
                  ? "0 12px 40px rgba(0,0,0,0.35), 0 4px 12px rgba(0,0,0,0.2), inset 0 0 0 3px rgba(255,255,255,0.15)"
                  : "none",
              }}
            >
              {/* Card inner frame — trading card style */}
              <div
                className="relative"
                style={{
                  background: `linear-gradient(160deg, ${bgColor}, ${darkColor})`,
                  border: "3px solid rgba(255,255,255,0.2)",
                  borderTop: "none",
                  borderRadius: "0 0 16px 16px",
                }}
              >
                {/* Background image area — like Pokemon card art */}
                {card.bgImage && (
                  <div className="relative mx-3 mt-3 rounded-lg overflow-hidden" style={{ height: 120, boxShadow: "inset 0 0 20px rgba(0,0,0,0.3), 0 2px 8px rgba(0,0,0,0.2)" }}>
                    <img src={card.bgImage} alt="" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    {/* Card title overlay on image */}
                    <div className="absolute bottom-0 left-0 right-0 p-2.5">
                      <h3 className="text-base font-black text-white drop-shadow-lg leading-tight">{card.label}</h3>
                      <p className="text-[9px] text-white/60 mt-0.5">{genre}</p>
                    </div>
                  </div>
                )}
                {!card.bgImage && (
                  <div className="px-4 pt-3">
                    <h3 className="text-base font-black text-white drop-shadow-sm">{card.label}</h3>
                    <p className="text-[9px] text-white/60">{genre}</p>
                  </div>
                )}

                {/* Holographic divider */}
                <div
                  className="mx-3 my-2 h-[2px]"
                  style={{
                    background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.4), rgba(255,215,0,0.5), rgba(255,255,255,0.4), transparent)",
                  }}
                />

                {/* Restaurant list — card stats area */}
                <div className="px-3 pb-3 space-y-1.5">
                  {card.restaurants.slice(0, 3).map((r, ri) => (
                    <div
                      key={r.id}
                      className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-white/20 transition-colors cursor-pointer"
                      style={{
                        background: "rgba(255,255,255,0.1)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        boxShadow: "inset 0 1px 0 rgba(255,255,255,0.08), 0 1px 3px rgba(0,0,0,0.15)",
                      }}
                    >
                      <span
                        className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black text-white shrink-0"
                        style={{
                          background:
                            ri === 0
                              ? "linear-gradient(135deg, #FFD700, #FFA500)"
                              : ri === 1
                              ? "linear-gradient(135deg, #C0C0C0, #A0A0A0)"
                              : "linear-gradient(135deg, #CD7F32, #A0522D)",
                          boxShadow: "0 1px 4px rgba(0,0,0,0.3)",
                        }}
                      >
                        {ri + 1}
                      </span>
                      <div className="w-9 h-9 rounded-md overflow-hidden shrink-0" style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.3), inset 0 0 0 1px rgba(255,255,255,0.1)" }}>
                        <img src={r.image} alt={r.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-bold text-white truncate">{r.name}</p>
                        <p className="text-[9px] text-white/50">{r.area}</p>
                      </div>
                      <div className="flex items-center gap-0.5 shrink-0">
                        <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                        <span className="text-[10px] font-bold text-white">{r.rating}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Bottom rarity bar */}
                <div
                  className="mx-3 mb-3 py-1.5 px-3 rounded-md flex items-center justify-between"
                  style={{
                    background: "rgba(0,0,0,0.25)",
                    border: "1px solid rgba(255,255,255,0.08)",
                  }}
                >
                  <span className="text-[8px] text-white/40 font-medium tracking-wider uppercase">Taste Clip Ranking</span>
                  <div className="flex gap-0.5">
                    {[...Array(3)].map((_, si) => (
                      <Star key={si} className="w-2.5 h-2.5 fill-yellow-400/60 text-yellow-400/60" />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default RankingStack;
