import { useState } from "react";
import { Play, MapPin, ExternalLink, X } from "lucide-react";
import foodThumb1 from "@/assets/food-thumb-1.jpg";
import foodThumb2 from "@/assets/food-thumb-2.jpg";
import foodThumb3 from "@/assets/food-thumb-3.jpg";
import foodThumb4 from "@/assets/food-thumb-4.jpg";
import foodThumb5 from "@/assets/food-thumb-5.jpg";
import foodThumb6 from "@/assets/food-thumb-6.jpg";

const pins = [
  { id: 1, x: 68, y: 18, name: "鮨 さいとう", area: "札幌", image: foodThumb1, videos: 8, rating: 4.9, tags: ["隠れ家", "一人飲みOK"] },
  { id: 2, x: 78, y: 52, name: "焼肉 KINTAN", area: "東京・渋谷", image: foodThumb2, videos: 12, rating: 4.8, tags: ["デート向き", "🔥 Trending"] },
  { id: 3, x: 56, y: 58, name: "京懐石 瓢亭", area: "京都", image: foodThumb3, videos: 6, rating: 4.7, tags: ["落ち着いた雰囲気"] },
  { id: 4, x: 52, y: 63, name: "たこ焼き 道頓堀", area: "大阪", image: foodThumb4, videos: 15, rating: 4.6, tags: ["コスパ良し", "友人とワイワイ"] },
  { id: 5, x: 50, y: 70, name: "うどん かまたま", area: "香川", image: foodThumb5, videos: 9, rating: 4.8, tags: ["隠れ家"] },
  { id: 6, x: 36, y: 72, name: "もつ鍋 楽天地", area: "福岡", image: foodThumb6, videos: 7, rating: 4.5, tags: ["友人とワイワイ"] },
];

const JapanMapHero = () => {
  const [activePin, setActivePin] = useState<number | null>(null);

  return (
    <section className="relative w-full min-h-[95vh] pt-20 overflow-hidden bg-background">
      {/* Hero content */}
      <div className="text-center pt-8 pb-6 px-6 relative z-10">
        <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-primary leading-[1.1] tracking-tight font-jp">
          食べる前に、<br />
          <span className="text-accent">味わえ。</span>
        </h1>
        <p className="text-primary/80 mt-6 text-base md:text-lg max-w-xl mx-auto leading-relaxed font-medium">
          Discover restaurants through creator videos.
        </p>

        {/* Quick value props */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8">
          <div className="flex items-center gap-2 bg-primary/10 rounded-full px-4 py-2">
            <span className="text-sm">🎬</span>
            <span className="text-sm font-semibold text-primary">クリエイターは動画で収益</span>
          </div>
          <div className="flex items-center gap-2 bg-primary/10 rounded-full px-4 py-2">
            <span className="text-sm">🍽️</span>
            <span className="text-sm font-semibold text-primary">飲食店は動画で集客</span>
          </div>
        </div>
      </div>

      {/* Map container */}
      <div className="relative w-full max-w-3xl mx-auto px-6 pb-10" style={{ aspectRatio: '4/3' }}>
        <svg
          viewBox="0 0 500 700"
          className="w-full h-full opacity-30"
        >
          {/* Hokkaido */}
          <path d="M300 50 Q320 30, 360 35 Q390 45, 395 70 Q400 95, 385 115 Q370 130, 345 125 Q320 120, 305 100 Q290 80, 295 60 Z"
            fill="hsl(0, 0%, 8%)" stroke="hsl(38, 65%, 55%)" strokeWidth="2" />
          {/* Tohoku */}
          <path d="M330 140 Q350 130, 370 140 Q385 155, 380 180 Q375 210, 370 240 Q365 260, 355 270 Q345 275, 340 260 Q335 240, 332 220 Q328 195, 325 170 Q322 150, 330 140 Z"
            fill="hsl(0, 0%, 8%)" stroke="hsl(38, 65%, 55%)" strokeWidth="2" />
          {/* Kanto/Chubu */}
          <path d="M340 260 Q355 250, 380 265 Q400 280, 395 310 Q390 340, 380 360 Q370 375, 355 380 Q340 382, 325 375 Q310 365, 300 350 Q290 335, 285 315 Q282 295, 290 280 Q300 265, 315 258 Z"
            fill="hsl(0, 0%, 8%)" stroke="hsl(38, 65%, 55%)" strokeWidth="2" />
          {/* Kansai/Chugoku */}
          <path d="M300 350 Q325 345, 340 355 Q350 365, 345 380 Q340 395, 328 405 Q315 412, 295 415 Q270 418, 248 412 Q225 405, 210 395 Q195 382, 190 368 Q188 355, 198 345 Q210 338, 230 340 Q260 342, 280 348 Z"
            fill="hsl(0, 0%, 8%)" stroke="hsl(38, 65%, 55%)" strokeWidth="2" />
          {/* Shikoku */}
          <path d="M230 420 Q255 412, 280 418 Q300 425, 305 445 Q300 465, 280 470 Q255 475, 238 465 Q220 455, 218 440 Q218 428, 230 420 Z"
            fill="hsl(0, 0%, 8%)" stroke="hsl(38, 65%, 55%)" strokeWidth="2" />
          {/* Kyushu */}
          <path d="M155 400 Q175 385, 195 395 Q210 408, 210 430 Q208 455, 198 475 Q188 492, 172 495 Q155 495, 142 480 Q130 465, 130 445 Q132 420, 145 405 Z"
            fill="hsl(0, 0%, 8%)" stroke="hsl(38, 65%, 55%)" strokeWidth="2" />
          {/* Okinawa */}
          <path d="M80 580 Q85 572, 92 575 Q96 580, 93 588 Q88 594, 82 592 Q78 588, 80 580 Z"
            fill="hsl(0, 0%, 8%)" stroke="hsl(38, 65%, 55%)" strokeWidth="1.5" />
          <path d="M95 600 Q100 595, 105 598 Q108 604, 104 610 Q98 613, 94 608 Q92 604, 95 600 Z"
            fill="hsl(0, 0%, 8%)" stroke="hsl(38, 65%, 55%)" strokeWidth="1.5" />
        </svg>

        {/* Food thumbnail pins */}
        {pins.map((pin) => (
          <div
            key={pin.id}
            className="absolute z-20 group"
            style={{
              left: `${pin.x}%`,
              top: `${pin.y}%`,
              transform: 'translate(-50%, -50%)',
            }}
            onClick={() => setActivePin(activePin === pin.id ? null : pin.id)}
            onMouseEnter={() => setActivePin(pin.id)}
            onMouseLeave={() => setActivePin(null)}
          >
            {/* Circular food thumbnail as pin */}
            <div className={`relative cursor-pointer transition-all duration-300 ${
              activePin === pin.id ? 'scale-125 z-30' : 'hover:scale-110'
            }`}>
              <div className={`w-14 h-14 rounded-full overflow-hidden border-3 shadow-bold transition-all duration-200 ${
                activePin === pin.id
                  ? 'border-accent ring-4 ring-accent/30'
                  : 'border-card hover:border-accent/60'
              }`}>
                <img src={pin.image} alt={pin.name} className="w-full h-full object-cover" />
              </div>
              {activePin === pin.id && (
                <div className="absolute inset-0 rounded-full bg-accent/20 animate-ping" />
              )}
            </div>

            {/* Popup card */}
            {activePin === pin.id && (
              <div className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 w-72 animate-scale-in z-30">
                <div className="bg-card rounded-2xl shadow-bold overflow-hidden">
                  <div className="relative aspect-video overflow-hidden">
                    <img src={pin.image} alt={pin.name} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-primary/60 to-transparent flex items-center justify-center">
                      <div className="w-14 h-14 rounded-full bg-accent flex items-center justify-center shadow-bold animate-bounce-subtle">
                        <Play className="w-6 h-6 text-accent-foreground ml-0.5" fill="currentColor" />
                      </div>
                    </div>
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold">
                      📹 TikTok
                    </div>
                    <button
                      className="absolute top-2 right-2 w-6 h-6 rounded-full bg-primary/50 flex items-center justify-center backdrop-blur-sm md:hidden"
                      onClick={(e) => { e.stopPropagation(); setActivePin(null); }}
                    >
                      <X className="w-3 h-3 text-card" />
                    </button>
                  </div>
                  <div className="p-3">
                    <h4 className="text-sm font-bold text-card-foreground">{pin.name}</h4>
                    <p className="text-xs text-card-foreground/60 mt-0.5">{pin.area}</p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {pin.tags.map((tag) => (
                        <span key={tag} className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                          tag.includes("Trending")
                            ? "bg-accent text-accent-foreground"
                            : "bg-success/15 text-success"
                        }`}>
                          {tag}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-xs text-card-foreground/60">動画 {pin.videos}本 ・ ⭐ {pin.rating}</span>
                      <button className="inline-flex items-center gap-1 text-xs bg-primary text-primary-foreground font-bold px-3 py-1.5 rounded-full hover:bg-primary/90 transition-colors">
                        お店を見る <ExternalLink className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
                <div className="w-3 h-3 bg-card rotate-45 absolute -bottom-1.5 left-1/2 -translate-x-1/2 shadow-sm" />
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};

export default JapanMapHero;
