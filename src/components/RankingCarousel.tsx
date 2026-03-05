import { useState, useEffect, useCallback } from "react";
import { Star, ChevronRight } from "lucide-react";

interface Restaurant {
  id: number;
  name: string;
  image: string;
  area: string;
  rating: number;
  price: string;
}

interface RankingGroup {
  title: string;
  restaurants: Restaurant[];
}

interface RankingCarouselProps {
  groups: RankingGroup[];
}

const RankingCarousel = ({ groups }: RankingCarouselProps) => {
  const [activeGroup, setActiveGroup] = useState(0);

  const next = useCallback(() => {
    setActiveGroup((prev) => (prev + 1) % groups.length);
  }, [groups.length]);

  useEffect(() => {
    const interval = setInterval(next, 4000);
    return () => clearInterval(interval);
  }, [next]);

  const current = groups[activeGroup];

  return (
    <div className="bg-card rounded-xl shadow-soft p-4 h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm md:text-base font-black">{current.title}</h3>
        <button className="text-[10px] font-bold text-accent flex items-center gap-0.5 hover:underline">
          もっと見る <ChevronRight className="w-3 h-3" />
        </button>
      </div>

      <div className="flex-1 space-y-2">
        {current.restaurants.slice(0, 3).map((r, i) => (
          <div
            key={r.id}
            className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer group"
          >
            <span className="w-5 h-5 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center text-[10px] font-black shrink-0">
              {i + 1}
            </span>
            <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0">
              <img src={r.image} alt={r.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold truncate">{r.name}</p>
              <p className="text-[10px] text-muted-foreground">{r.area}</p>
            </div>
            <div className="flex items-center gap-0.5 shrink-0">
              <Star className="w-3 h-3 text-primary fill-primary" />
              <span className="text-[10px] font-bold">{r.rating}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Dots */}
      <div className="flex items-center justify-center gap-1.5 mt-3">
        {groups.map((_, i) => (
          <button
            key={i}
            onClick={() => setActiveGroup(i)}
            className={`w-2 h-2 rounded-full transition-all ${
              i === activeGroup ? "bg-secondary w-4" : "bg-border"
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default RankingCarousel;
