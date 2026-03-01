import { useState } from "react";
import { Play, MapPin } from "lucide-react";
import foodThumb1 from "@/assets/food-thumb-1.jpg";
import foodThumb2 from "@/assets/food-thumb-2.jpg";
import foodThumb3 from "@/assets/food-thumb-3.jpg";
import foodThumb4 from "@/assets/food-thumb-4.jpg";
import foodThumb5 from "@/assets/food-thumb-5.jpg";
import foodThumb6 from "@/assets/food-thumb-6.jpg";

const pins = [
  { id: 1, x: 72, y: 28, name: "鮨 さいとう", area: "札幌", image: foodThumb1, videos: 8, rating: 4.9 },
  { id: 2, x: 68, y: 55, name: "焼肉 KINTAN", area: "東京・渋谷", image: foodThumb2, videos: 12, rating: 4.8 },
  { id: 3, x: 55, y: 60, name: "京懐石 瓢亭", area: "京都", image: foodThumb3, videos: 6, rating: 4.7 },
  { id: 4, x: 50, y: 65, name: "たこ焼き 道頓堀", area: "大阪", image: foodThumb4, videos: 15, rating: 4.6 },
  { id: 5, x: 38, y: 72, name: "うどん かまたま", area: "香川", image: foodThumb5, videos: 9, rating: 4.8 },
  { id: 6, x: 25, y: 82, name: "もつ鍋 楽天地", area: "福岡", image: foodThumb6, videos: 7, rating: 4.5 },
];

const JapanMapHero = () => {
  const [hoveredPin, setHoveredPin] = useState<number | null>(null);

  return (
    <section className="relative w-full min-h-[90vh] pt-16 overflow-hidden bg-muted/30">
      {/* Header text */}
      <div className="text-center pt-10 pb-4 px-6 relative z-10">
        <div className="inline-flex items-center gap-2 mb-4 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20">
          <span className="text-primary text-sm font-medium">🍽️ 全国のグルメを動画で発見</span>
        </div>
        <h1 className="text-3xl md:text-5xl font-black text-foreground leading-tight">
          地図をタップして、
          <br />
          <span className="text-gradient">美味しい動画</span>に出会おう
        </h1>
        <p className="text-muted-foreground mt-3 text-sm md:text-base max-w-md mx-auto">
          気になるピンをホバーすると、そのお店の動画プレビューが表示されます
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
          {/* Simplified Japan map paths */}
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
          {/* Okinawa (small) */}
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
            onMouseEnter={() => setHoveredPin(pin.id)}
            onMouseLeave={() => setHoveredPin(null)}
            onTouchStart={() => setHoveredPin(hoveredPin === pin.id ? null : pin.id)}
          >
            {/* Pin icon */}
            <div className={`relative cursor-pointer transition-transform duration-200 ${
              hoveredPin === pin.id ? 'scale-125' : 'hover:scale-110'
            }`}>
              <div className={`w-9 h-9 rounded-full flex items-center justify-center shadow-md transition-colors duration-200 ${
                hoveredPin === pin.id
                  ? 'bg-primary'
                  : 'bg-card border-2 border-primary/30'
              }`}>
                <MapPin className={`w-4 h-4 ${
                  hoveredPin === pin.id ? 'text-primary-foreground' : 'text-primary'
                }`} />
              </div>
              {/* Pulse ring */}
              {hoveredPin === pin.id && (
                <div className="absolute inset-0 rounded-full bg-primary/20 animate-ping" />
              )}
            </div>

            {/* Video preview tooltip */}
            {hoveredPin === pin.id && (
              <div className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 w-56 animate-scale-in z-30">
                <div className="bg-card rounded-xl shadow-lg border border-border overflow-hidden">
                  {/* Thumbnail */}
                  <div className="relative aspect-video overflow-hidden">
                    <img
                      src={pin.image}
                      alt={pin.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-foreground/10 flex items-center justify-center">
                      <div className="w-10 h-10 rounded-full bg-primary/90 flex items-center justify-center backdrop-blur-sm">
                        <Play className="w-4 h-4 text-primary-foreground ml-0.5" fill="currentColor" />
                      </div>
                    </div>
                  </div>
                  {/* Info */}
                  <div className="p-3">
                    <h4 className="text-sm font-bold text-foreground">{pin.name}</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">{pin.area}</p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="text-xs text-primary font-medium">動画 {pin.videos}本</span>
                      <span className="text-xs text-muted-foreground">⭐ {pin.rating}</span>
                    </div>
                  </div>
                </div>
                {/* Arrow */}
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
