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

  const TAB_HEIGHT = 40;

  return (
    <div className="relative" style={{ paddingTop: (cards.length - 1) * TAB_HEIGHT + 60 }}>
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
              filter: isActive ? "none" : "brightness(0.85)",
            }}
          >
            {/* Clickable tab — 3D effect with shadow and border */}
            <button
              onClick={() => setActiveCard(i)}
              className={`w-full text-left rounded-t-2xl px-4 font-bold text-white transition-all flex items-center gap-2 ${
                isActive
                  ? "cursor-default text-sm"
                  : "cursor-pointer hover:brightness-110 hover:-translate-y-0.5 text-xs"
              }`}
              style={{
                background: bgColor,
                height: TAB_HEIGHT,
                borderTop: "2px solid rgba(255,255,255,0.3)",
                borderLeft: "1px solid rgba(255,255,255,0.15)",
                borderRight: "1px solid rgba(0,0,0,0.1)",
                boxShadow: isActive
                  ? "0 -4px 16px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.2)"
                  : "0 -2px 8px rgba(0,0,0,0.15), inset 0 1px 0 rgba(255,255,255,0.15)",
              }}
            >
              {!isActive && <span className="w-1.5 h-1.5 rounded-full bg-white/50 shrink-0" />}
              {card.label}
            </button>

            {/* Card body */}
            <div
              className="text-white overflow-hidden transition-all duration-300"
              style={{
                background: bgColor,
                maxHeight: isActive ? 600 : 0,
                opacity: isActive ? 1 : 0,
                borderLeft: "1px solid rgba(255,255,255,0.1)",
                borderRight: "1px solid rgba(0,0,0,0.08)",
                borderRadius: "0 0 16px 16px",
                boxShadow: isActive
                  ? "0 8px 32px rgba(0,0,0,0.25), 0 2px 8px rgba(0,0,0,0.15)"
                  : "none",
              }}
            >
              <div className="px-4 pb-4 pt-2">
                {/* Card title emphasized */}
                <h3 className="text-lg font-black mb-0.5 drop-shadow-sm">{card.label}</h3>
                <p className="text-[10px] opacity-60 mb-3">{genre}</p>

                <div className="space-y-2">
                  {card.restaurants.slice(0, 3).map((r, ri) => (
                    <div
                      key={r.id}
                      className="flex items-center gap-3 p-2.5 rounded-xl bg-white/15 hover:bg-white/25 transition-colors cursor-pointer backdrop-blur-sm"
                      style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.1)" }}
                    >
                      <span
                        className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shrink-0"
                        style={{
                          background: ri === 0 ? "rgba(255,215,0,0.5)" : ri === 1 ? "rgba(192,192,192,0.4)" : "rgba(205,127,50,0.4)",
                          boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                        }}
                      >
                        {ri + 1}
                      </span>
                      <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 shadow-sm">
                        <img src={r.image} alt={r.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold truncate">{r.name}</p>
                        <p className="text-[10px] opacity-60">{r.area}</p>
                      </div>
                      <div className="flex items-center gap-0.5 shrink-0">
                        <Star className="w-3 h-3 fill-current" />
                        <span className="text-[10px] font-bold">{r.rating}</span>
                      </div>
                    </div>
                  ))}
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
