import { useState } from "react";
import { Star, ChevronLeft, ChevronRight, LucideIcon } from "lucide-react";

export type SeatStatus = "available" | "reserved" | "occupied";

export interface Restaurant {
  id: number;
  name: string;
  image: string;
  area: string;
  rating: number;
  price: string;
  seats?: SeatStatus[];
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
  onRestaurantClick?: (restaurant: Restaurant) => void;
}

const RankingStack = ({ genre, darkColor, lightColors, cards, onRestaurantClick }: RankingStackProps) => {
  const [activeCard, setActiveCard] = useState(0);

  const goNext = () => setActiveCard((prev) => (prev + 1) % cards.length);
  const goPrev = () => setActiveCard((prev) => (prev - 1 + cards.length) % cards.length);

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Fan card display */}
      <div className="relative w-full" style={{ height: 340, perspective: "1200px" }}>
        {cards.map((card, i) => {
          const offset = i - activeCard;
          // Wrap around for fan effect
          const adjustedOffset =
            offset > Math.floor(cards.length / 2)
              ? offset - cards.length
              : offset < -Math.floor(cards.length / 2)
              ? offset + cards.length
              : offset;

          const isActive = adjustedOffset === 0;
          const absOffset = Math.abs(adjustedOffset);
          const bgColor = lightColors[i % lightColors.length];

          return (
            <div
              key={card.label}
              onClick={() => setActiveCard(i)}
              className="absolute inset-0 transition-all duration-500 ease-out"
              style={{
                transform: `
                  translateX(${adjustedOffset * 60}px)
                  translateZ(${-absOffset * 80}px)
                  rotateY(${adjustedOffset * -12}deg)
                  scale(${1 - absOffset * 0.08})
                `,
                zIndex: 10 - absOffset,
                opacity: absOffset > 2 ? 0 : 1 - absOffset * 0.2,
                filter: isActive ? "none" : "brightness(0.75)",
                cursor: isActive ? "default" : "pointer",
                transformStyle: "preserve-3d",
              }}
            >
              {/* Trading card */}
              <div
                className="mx-auto overflow-hidden"
                style={{
                  width: "85%",
                  maxWidth: 280,
                  borderRadius: 16,
                  background: `linear-gradient(160deg, ${bgColor}, ${darkColor})`,
                  border: "4px solid rgba(255,255,255,0.25)",
                  boxShadow: isActive
                    ? "0 16px 48px rgba(0,0,0,0.4), 0 4px 16px rgba(0,0,0,0.25), inset 0 0 0 2px rgba(255,255,255,0.1)"
                    : "0 8px 24px rgba(0,0,0,0.3)",
                }}
              >
                {/* Card art area */}
                {card.bgImage && (
                  <div
                    className="relative mx-2.5 mt-2.5 rounded-lg overflow-hidden"
                    style={{
                      height: 130,
                      boxShadow: "inset 0 0 20px rgba(0,0,0,0.3), 0 2px 8px rgba(0,0,0,0.2)",
                    }}
                  >
                    <img src={card.bgImage} alt="" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-2.5">
                      <h3 className="text-sm font-black text-white drop-shadow-lg leading-tight">
                        {card.label}
                      </h3>
                      
                    </div>
                  </div>
                )}
                {!card.bgImage && (
                  <div className="px-3 pt-3">
                    <h3 className="text-sm font-black text-white drop-shadow-sm">{card.label}</h3>
                    
                  </div>
                )}

                {/* Holographic divider */}
                <div
                  className="mx-2.5 my-2 h-[2px]"
                  style={{
                    background:
                      "linear-gradient(90deg, transparent, rgba(255,255,255,0.4), rgba(255,215,0,0.5), rgba(255,255,255,0.4), transparent)",
                  }}
                />

                {/* Restaurant ranking list */}
                <div className="px-2.5 pb-2 space-y-1.5">
                  {card.restaurants.slice(0, 3).map((r, ri) => (
                    <div
                      key={r.id}
                      className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-white/20 transition-colors cursor-pointer"
                      onClick={(e) => { e.stopPropagation(); onRestaurantClick?.(r); }}
                      style={{
                        background: "rgba(255,255,255,0.1)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        boxShadow:
                          "inset 0 1px 0 rgba(255,255,255,0.08), 0 1px 3px rgba(0,0,0,0.15)",
                      }}
                    >
                      <span
                        className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-black text-white shrink-0"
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
                      <div
                        className="w-8 h-8 rounded-md overflow-hidden shrink-0"
                        style={{
                          boxShadow:
                            "0 1px 4px rgba(0,0,0,0.3), inset 0 0 0 1px rgba(255,255,255,0.1)",
                        }}
                      >
                        <img src={r.image} alt={r.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] font-bold text-white truncate">{r.name}</p>
                        {r.seats ? (
                          <div className="flex items-center gap-0.5 mt-0.5">
                            {r.seats.map((s, si) => (
                              <span
                                key={si}
                                className="w-2 h-2 rounded-sm border border-white/30"
                                style={{
                                  background:
                                    s === "available"
                                      ? "rgba(255,255,255,0.9)"
                                      : s === "reserved"
                                      ? "hsl(50, 95%, 55%)"
                                      : "hsl(0, 75%, 50%)",
                                }}
                              />
                            ))}
                            <span className="text-[7px] text-white/60 ml-1">
                              {r.seats.filter((s) => s === "available").length}席空き
                            </span>
                          </div>
                        ) : (
                          <p className="text-[8px] text-white/50">{r.area}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-0.5 shrink-0">
                        <Star className="w-2.5 h-2.5 fill-yellow-400 text-yellow-400" />
                        <span className="text-[9px] font-bold text-white">{r.rating}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Bottom rarity bar */}
                <div
                  className="mx-2.5 mb-2.5 py-1 px-2.5 rounded-md flex items-center justify-between"
                  style={{
                    background: "rgba(0,0,0,0.25)",
                    border: "1px solid rgba(255,255,255,0.08)",
                  }}
                >
                  <span className="text-[7px] text-white/40 font-medium tracking-wider uppercase">
                    Taste Clip Ranking
                  </span>
                  <div className="flex gap-0.5">
                    {[...Array(3)].map((_, si) => (
                      <Star
                        key={si}
                        className="w-2 h-2 fill-yellow-400/60 text-yellow-400/60"
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Navigation arrows */}
      <div className="flex items-center gap-4">
        <button
          onClick={goPrev}
          className="w-8 h-8 rounded-full bg-muted flex items-center justify-center hover:bg-muted/80 transition-colors"
        >
          <ChevronLeft className="w-4 h-4 text-muted-foreground" />
        </button>
        <div className="flex gap-1.5">
          {cards.map((_, i) => (
            <button
              key={i}
              onClick={() => setActiveCard(i)}
              className="w-2 h-2 rounded-full transition-all"
              style={{
                background: i === activeCard ? lightColors[0] : "hsl(var(--muted))",
                transform: i === activeCard ? "scale(1.3)" : "scale(1)",
              }}
            />
          ))}
        </div>
        <button
          onClick={goNext}
          className="w-8 h-8 rounded-full bg-muted flex items-center justify-center hover:bg-muted/80 transition-colors"
        >
          <ChevronRight className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>
    </div>
  );
};

export default RankingStack;
