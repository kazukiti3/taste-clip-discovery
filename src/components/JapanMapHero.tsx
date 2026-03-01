import { useState } from "react";
import { Play, MapPin, ExternalLink, X } from "lucide-react";
import foodThumb1 from "@/assets/food-thumb-1.jpg";
import foodThumb2 from "@/assets/food-thumb-2.jpg";
import foodThumb3 from "@/assets/food-thumb-3.jpg";
import foodThumb4 from "@/assets/food-thumb-4.jpg";
import foodThumb5 from "@/assets/food-thumb-5.jpg";
import foodThumb6 from "@/assets/food-thumb-6.jpg";

const pins = [
  { id: 1, x: 72, y: 28, name: "鮨 さいとう", area: "札幌", image: foodThumb1, videos: 8, rating: 4.9, tags: ["Hidden Gem", "Solo Friendly"] },
  { id: 2, x: 68, y: 55, name: "焼肉 KINTAN", area: "東京・渋谷", image: foodThumb2, videos: 12, rating: 4.8, tags: ["Date Night", "人気店"] },
  { id: 3, x: 55, y: 60, name: "京懐石 瓢亭", area: "京都", image: foodThumb3, videos: 6, rating: 4.7, tags: ["Relaxing Atmosphere", "和食"] },
  { id: 4, x: 50, y: 65, name: "たこ焼き 道頓堀", area: "大阪", image: foodThumb4, videos: 15, rating: 4.6, tags: ["Cheap Eats", "食べ歩き"] },
  { id: 5, x: 38, y: 72, name: "うどん かまたま", area: "香川", image: foodThumb5, videos: 9, rating: 4.8, tags: ["Hidden Gem", "Cheap Eats"] },
  { id: 6, x: 25, y: 82, name: "もつ鍋 楽天地", area: "福岡", image: foodThumb6, videos: 7, rating: 4.5, tags: ["Solo Friendly", "地元の味"] },
];

const JapanMapHero = () => {
  const [activePin, setActivePin] = useState<number | null>(null);

  return (
    <section className="relative w-full min-h-[90vh] pt-16 overflow-hidden bg-muted/30">
      {/* Header text */}
      <div className="text-center pt-10 pb-4 px-6 relative z-10">
        <div className="inline-flex items-center gap-2 mb-4 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20">
          <span className="text-primary text-sm font-medium">🍽️ 動画で見つける、あなたの次の一皿</span>
        </div>
        <h1 className="text-3xl md:text-5xl font-black text-foreground leading-tight">
          行く前に、<span className="text-gradient">動画で体験</span>しよう
        </h1>
        <p className="text-muted-foreground mt-3 text-sm md:text-base max-w-lg mx-auto leading-relaxed">
          TasteClipは、クリエイターの動画を通じてレストランを発見できるプラットフォームです。
          <br className="hidden md:block" />
          気になるピンをタップして、お店の雰囲気を覗いてみましょう。
        </p>
      </div>

      {/* Map container */}
      <div className="relative w-full max-w-4xl mx-auto px-6 pb-10" style={{ aspectRatio: '4/3' }}>
        {/* Japan SVG outline */}
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full"
          style={{ filter: 'drop-shadow(0 2px 8px hsla(20, 20%, 15%, 0.06))' }}
        >
          {/* Hokkaido */}
          <path
            d="M65 18 Q70 15, 78 18 Q82 22, 80 28 Q76 32, 70 30 Q65 27, 63 22 Z"
            fill="hsl(40, 25%, 96%)"
            stroke="hsl(30, 15%, 85%)"
            strokeWidth="0.4"
          />
          {/* Honshu */}
          <path
            d="M62 32 Q67 30, 72 33 Q75 38, 74 44 Q72 50, 70 54 Q68 58, 65 60 Q60 62, 55 60 Q50 58, 48 55 Q52 50, 55 45 Q58 38, 60 34 Z"
            fill="hsl(40, 25%, 96%)"
            stroke="hsl(30, 15%, 85%)"
            strokeWidth="0.4"
          />
          {/* Shikoku */}
          <path
            d="M42 66 Q48 64, 52 66 Q54 69, 50 72 Q46 74, 42 72 Q39 70, 40 67 Z"
            fill="hsl(40, 25%, 96%)"
            stroke="hsl(30, 15%, 85%)"
            strokeWidth="0.4"
          />
          {/* Kyushu */}
          <path
            d="M28 72 Q34 68, 38 72 Q40 78, 36 82 Q32 86, 28 84 Q24 80, 25 76 Z"
            fill="hsl(40, 25%, 96%)"
            stroke="hsl(30, 15%, 85%)"
            strokeWidth="0.4"
          />
          {/* Okinawa */}
          <path
            d="M15 90 Q17 88, 19 90 Q19 93, 16 93 Q14 92, 15 90 Z"
            fill="hsl(40, 25%, 96%)"
            stroke="hsl(30, 15%, 85%)"
            strokeWidth="0.3"
          />
        </svg>

        {/* Pins */}
        {pins.map((pin) => (
          <div
            key={pin.id}
            className="absolute z-20 group"
            style={{
              left: `${pin.x}%`,
              top: `${pin.y}%`,
              transform: 'translate(-50%, -100%)',
            }}
            onClick={() => setActivePin(activePin === pin.id ? null : pin.id)}
            onMouseEnter={() => setActivePin(pin.id)}
            onMouseLeave={() => setActivePin(null)}
          >
            {/* Pin icon */}
            <div className={`relative cursor-pointer transition-transform duration-200 ${
              activePin === pin.id ? 'scale-125' : 'hover:scale-110'
            }`}>
              <div className={`w-9 h-9 rounded-full flex items-center justify-center shadow-md transition-colors duration-200 ${
                activePin === pin.id
                  ? 'bg-primary'
                  : 'bg-card border-2 border-primary/30'
              }`}>
                <MapPin className={`w-4 h-4 ${
                  activePin === pin.id ? 'text-primary-foreground' : 'text-primary'
                }`} />
              </div>
              {activePin === pin.id && (
                <div className="absolute inset-0 rounded-full bg-primary/20 animate-ping" />
              )}
            </div>

            {/* Popup card */}
            {activePin === pin.id && (
              <div className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 w-64 animate-scale-in z-30">
                <div className="bg-card rounded-xl shadow-lg border border-border overflow-hidden">
                  {/* Video thumbnail */}
                  <div className="relative aspect-video overflow-hidden">
                    <img
                      src={pin.image}
                      alt={pin.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-foreground/10 flex items-center justify-center">
                      <div className="w-12 h-12 rounded-full bg-primary/90 flex items-center justify-center backdrop-blur-sm shadow-md">
                        <Play className="w-5 h-5 text-primary-foreground ml-0.5" fill="currentColor" />
                      </div>
                    </div>
                    {/* Close button on mobile */}
                    <button
                      className="absolute top-2 right-2 w-6 h-6 rounded-full bg-foreground/40 flex items-center justify-center backdrop-blur-sm md:hidden"
                      onClick={(e) => { e.stopPropagation(); setActivePin(null); }}
                    >
                      <X className="w-3 h-3 text-card" />
                    </button>
                  </div>
                  {/* Info */}
                  <div className="p-3">
                    <h4 className="text-sm font-bold text-foreground">{pin.name}</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">{pin.area}</p>
                    {/* Discovery tags */}
                    <div className="flex flex-wrap gap-1 mt-2">
                      {pin.tags.map((tag) => (
                        <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full bg-accent/10 text-accent-foreground border border-accent/20 font-medium">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-xs text-muted-foreground">動画 {pin.videos}本 ・ ⭐ {pin.rating}</span>
                      <button className="inline-flex items-center gap-1 text-xs text-primary font-semibold hover:text-primary/80 transition-colors">
                        詳しく見る <ExternalLink className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
                <div className="w-3 h-3 bg-card border-r border-b border-border rotate-45 absolute -bottom-1.5 left-1/2 -translate-x-1/2" />
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};

export default JapanMapHero;
