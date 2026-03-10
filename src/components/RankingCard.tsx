import { useState, useRef } from "react";
import { Star, ChevronLeft, ChevronRight } from "lucide-react";

interface Restaurant {
  id: number;
  name: string;
  image: string;
  area: string;
  rating: number;
  price: string;
  description?: string;
}

interface RankingCardProps {
  genre: string;
  subtitle: string;
  color: string; // tailwind bg class like "bg-[hsl(270,60%,55%)]"
  textColor?: string;
  restaurants: Restaurant[];
}

const RankingCard = ({ genre, subtitle, restaurants, color, textColor = "text-white" }: RankingCardProps) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef(0);

  const prev = () => setActiveIndex((i) => Math.max(0, i - 1));
  const next = () => setActiveIndex((i) => Math.min(restaurants.length - 1, i + 1));

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (diff > 40) next();
    else if (diff < -40) prev();
  };

  return (
    <div className="relative flex flex-col">
      {/* Stacked cards behind (decorative) */}
      <div className={`absolute top-2 left-2 right-2 h-full rounded-2xl ${color} opacity-30`} />
      <div className={`absolute top-1 left-1 right-1 h-full rounded-2xl ${color} opacity-50`} />

      {/* Main card */}
      <div
        className={`relative rounded-2xl ${color} ${textColor} p-4 shadow-medium flex flex-col min-h-[340px]`}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Genre badge */}
        <div className="mb-2">
          <span className="inline-block px-3 py-1 rounded-full bg-white/20 text-xs font-bold backdrop-blur-sm">
            {genre}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-base font-black mb-1">ランキング</h3>
        <p className="text-xs opacity-80 mb-3">{subtitle}</p>

        {/* Restaurant list */}
        <div className="flex-1 space-y-2">
          {restaurants.slice(0, 3).map((r, i) => (
            <div
              key={r.id}
              className="flex items-center gap-3 p-2 rounded-xl bg-white/15 hover:bg-white/25 transition-colors cursor-pointer backdrop-blur-sm"
            >
              <span className="w-6 h-6 rounded-full bg-white/30 flex items-center justify-center text-xs font-black shrink-0">
                {i + 1}
              </span>
              <div className="w-9 h-9 rounded-lg overflow-hidden shrink-0">
                <img src={r.image} alt={r.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold truncate">{r.name}</p>
                <p className="text-[10px] opacity-70">{r.area}</p>
              </div>
              <div className="flex items-center gap-0.5 shrink-0">
                <Star className="w-3 h-3 fill-current" />
                <span className="text-[10px] font-bold">{r.rating}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Navigation dots */}
        <div className="flex items-center justify-center gap-1.5 mt-3">
          {restaurants.length > 3 && (
            <>
              <button onClick={prev} className="p-1 rounded-full hover:bg-white/20 transition-colors">
                <ChevronLeft className="w-3 h-3" />
              </button>
              {Array.from({ length: Math.ceil(restaurants.length / 3) }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveIndex(i)}
                  className={`w-1.5 h-1.5 rounded-full transition-all ${i === activeIndex ? "bg-white w-3" : "bg-white/40"}`}
                />
              ))}
              <button onClick={next} className="p-1 rounded-full hover:bg-white/20 transition-colors">
                <ChevronRight className="w-3 h-3" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default RankingCard;
