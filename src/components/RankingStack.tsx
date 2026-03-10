import { useState } from "react";
import { Star } from "lucide-react";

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
}

const RankingStack = ({ genre, color, darkColor, lightColors, cards }: RankingStackProps) => {
  const [activeCard, setActiveCard] = useState(0);

  const TAB_HEIGHT = 36; // px per tab peek

  return (
    <div className="relative" style={{ paddingTop: (cards.length - 1) * TAB_HEIGHT }}>
      {/* Render cards in reverse so the active one is on top */}
      {cards.map((card, i) => {
        const isActive = i === activeCard;
        const isBehind = i < activeCard;
        const isAhead = i > activeCard;

        // Cards behind the active sit at top, cards ahead sit below active's tab area
        const topOffset = isBehind
          ? i * TAB_HEIGHT
          : isAhead
          ? activeCard * TAB_HEIGHT + TAB_HEIGHT * (i - activeCard)
          : i * TAB_HEIGHT;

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
              marginTop: isActive ? -(activeCard * TAB_HEIGHT) : 0,
            }}
          >
            {/* Clickable tab (always visible for non-active cards) */}
            <button
              onClick={() => setActiveCard(i)}
              className={`w-full text-left rounded-t-xl px-4 py-2 font-bold text-xs text-white transition-all ${
                isActive ? "cursor-default" : "cursor-pointer hover:brightness-110"
              }`}
              style={{ background: bgColor, height: TAB_HEIGHT }}
            >
              {card.label}
            </button>

            {/* Card body — only render fully for active, collapse for others */}
            <div
              className="rounded-b-xl text-white overflow-hidden transition-all duration-300"
              style={{
                background: bgColor,
                maxHeight: isActive ? 600 : 0,
                opacity: isActive ? 1 : 0,
              }}
            >
              <div className="px-4 pb-4 pt-1">
                <h3 className="text-sm font-black mb-1">ランキング</h3>
                <p className="text-[10px] opacity-70 mb-3">{genre}</p>

                <div className="space-y-2">
                  {card.restaurants.slice(0, 3).map((r, ri) => (
                    <div
                      key={r.id}
                      className="flex items-center gap-3 p-2.5 rounded-xl bg-white/15 hover:bg-white/25 transition-colors cursor-pointer"
                    >
                      <span className="w-7 h-7 rounded-full bg-white/25 flex items-center justify-center text-xs font-black shrink-0">
                        {ri + 1}
                      </span>
                      <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0">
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
