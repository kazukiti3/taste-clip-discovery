import { useState } from "react";
import { Play, MapPin, ExternalLink, X, Video, Store, Users } from "lucide-react";
import foodThumb1 from "@/assets/food-thumb-1.jpg";
import foodThumb2 from "@/assets/food-thumb-2.jpg";
import foodThumb3 from "@/assets/food-thumb-3.jpg";
import foodThumb4 from "@/assets/food-thumb-4.jpg";
import foodThumb5 from "@/assets/food-thumb-5.jpg";
import foodThumb6 from "@/assets/food-thumb-6.jpg";

const pins = [
  { id: 1, x: 68, y: 15, name: "鮨 さいとう", area: "札幌", image: foodThumb1, videos: 8, rating: 4.9, tags: ["隠れ家", "一人飲みOK"] },
  { id: 2, x: 78, y: 52, name: "焼肉 KINTAN", area: "東京・渋谷", image: foodThumb2, videos: 12, rating: 4.8, tags: ["デート向き", "Trending in Tokyo"] },
  { id: 3, x: 58, y: 58, name: "京懐石 瓢亭", area: "京都", image: foodThumb3, videos: 6, rating: 4.7, tags: ["落ち着いた雰囲気", "デート向き"] },
  { id: 4, x: 54, y: 63, name: "たこ焼き 道頓堀", area: "大阪", image: foodThumb4, videos: 15, rating: 4.6, tags: ["コスパ良し", "友人とワイワイ"] },
  { id: 5, x: 52, y: 70, name: "うどん かまたま", area: "香川", image: foodThumb5, videos: 9, rating: 4.8, tags: ["隠れ家", "コスパ良し"] },
  { id: 6, x: 38, y: 72, name: "もつ鍋 楽天地", area: "福岡", image: foodThumb6, videos: 7, rating: 4.5, tags: ["一人飲みOK", "友人とワイワイ"] },
];

const JapanMapHero = () => {
  const [activePin, setActivePin] = useState<number | null>(null);

  return (
    <section className="relative w-full min-h-[90vh] pt-16 overflow-hidden bg-muted/30">
      {/* Warm decorative blobs */}
      <div className="absolute top-20 left-10 w-64 h-64 rounded-full bg-accent/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-20 right-10 w-48 h-48 rounded-full bg-primary/8 blur-3xl pointer-events-none" />
      <div className="absolute top-40 right-20 w-32 h-32 rounded-full bg-success/8 blur-2xl pointer-events-none" />

      {/* Header text */}
      <div className="text-center pt-10 pb-4 px-6 relative z-10">
        <div className="inline-flex items-center gap-2 mb-4 px-4 py-1.5 rounded-full bg-accent/15 border border-accent/25">
          <span className="text-accent-foreground text-sm font-medium">🍽️ 動画で見つける、あなたの次の一皿</span>
        </div>
        <h1 className="text-3xl md:text-5xl font-black text-foreground leading-tight">
          食べる前に、<span className="text-gradient">味わえる。</span>
        </h1>
        <p className="text-muted-foreground mt-3 text-sm md:text-base max-w-xl mx-auto leading-relaxed">
          TasteClipは、クリエイターの動画を通じて
          <br className="hidden md:block" />
          レストランを発見できる<span className="font-semibold text-foreground">食体験 discovery</span> プラットフォームです。
        </p>

        {/* Microcopy benefits */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6 mt-5">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
              <Video className="w-3 h-3 text-primary" />
            </div>
            <span>動画でお店を紹介して収益を得られる</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <div className="w-6 h-6 rounded-full bg-success/10 flex items-center justify-center">
              <Store className="w-3 h-3 text-success" />
            </div>
            <span>来店型の動画制作で魅力を自然に伝えられる</span>
          </div>
        </div>
      </div>

      {/* Map container */}
      <div className="relative w-full max-w-4xl mx-auto px-6 pb-10" style={{ aspectRatio: '4/3' }}>
        {/* Japan SVG — simplified but proportionally correct */}
        <svg
          viewBox="0 0 500 700"
          className="w-full h-full"
          style={{ filter: 'drop-shadow(0 2px 8px hsla(20, 20%, 15%, 0.05))' }}
        >
          {/* Hokkaido */}
          <path
            d="M300 50 Q320 30, 360 35 Q390 45, 395 70 Q400 95, 385 115 Q370 130, 345 125 Q320 120, 305 100 Q290 80, 295 60 Z"
            fill="hsl(42, 40%, 96%)"
            stroke="hsl(35, 25%, 85%)"
            strokeWidth="1.5"
          />
          {/* Tohoku (northern Honshu) */}
          <path
            d="M330 140 Q350 130, 370 140 Q385 155, 380 180 Q375 210, 370 240 Q365 260, 355 270 Q345 275, 340 260 Q335 240, 332 220 Q328 195, 325 170 Q322 150, 330 140 Z"
            fill="hsl(42, 40%, 96%)"
            stroke="hsl(35, 25%, 85%)"
            strokeWidth="1.5"
          />
          {/* Kanto / Chubu (central Honshu) */}
          <path
            d="M340 260 Q355 250, 380 265 Q400 280, 395 310 Q390 340, 380 360 Q370 375, 355 380 Q340 382, 325 375 Q310 365, 300 350 Q290 335, 285 315 Q282 295, 290 280 Q300 265, 315 258 Z"
            fill="hsl(42, 40%, 96%)"
            stroke="hsl(35, 25%, 85%)"
            strokeWidth="1.5"
          />
          {/* Kansai / Chugoku (western Honshu) */}
          <path
            d="M300 350 Q325 345, 340 355 Q350 365, 345 380 Q340 395, 328 405 Q315 412, 295 415 Q270 418, 248 412 Q225 405, 210 395 Q195 382, 190 368 Q188 355, 198 345 Q210 338, 230 340 Q260 342, 280 348 Z"
            fill="hsl(42, 40%, 96%)"
            stroke="hsl(35, 25%, 85%)"
            strokeWidth="1.5"
          />
          {/* Shikoku */}
          <path
            d="M230 420 Q255 412, 280 418 Q300 425, 305 445 Q300 465, 280 470 Q255 475, 238 465 Q220 455, 218 440 Q218 428, 230 420 Z"
            fill="hsl(42, 40%, 96%)"
            stroke="hsl(35, 25%, 85%)"
            strokeWidth="1.5"
          />
          {/* Kyushu */}
          <path
            d="M155 400 Q175 385, 195 395 Q210 408, 210 430 Q208 455, 198 475 Q188 492, 172 495 Q155 495, 142 480 Q130 465, 130 445 Q132 420, 145 405 Z"
            fill="hsl(42, 40%, 96%)"
            stroke="hsl(35, 25%, 85%)"
            strokeWidth="1.5"
          />
          {/* Okinawa chain */}
          <path
            d="M80 580 Q85 572, 92 575 Q96 580, 93 588 Q88 594, 82 592 Q78 588, 80 580 Z"
            fill="hsl(42, 40%, 96%)"
            stroke="hsl(35, 25%, 85%)"
            strokeWidth="1"
          />
          <path
            d="M95 600 Q100 595, 105 598 Q108 604, 104 610 Q98 613, 94 608 Q92 604, 95 600 Z"
            fill="hsl(42, 40%, 96%)"
            stroke="hsl(35, 25%, 85%)"
            strokeWidth="1"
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
              <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-md transition-all duration-200 ${
                activePin === pin.id
                  ? 'bg-primary shadow-warm'
                  : 'bg-card border-2 border-primary/30 hover:border-primary/60'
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
              <div className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 w-72 animate-scale-in z-30">
                <div className="bg-card rounded-2xl shadow-lg border border-border overflow-hidden">
                  {/* Video thumbnail with Instagram/TikTok style overlay */}
                  <div className="relative aspect-video overflow-hidden">
                    <img
                      src={pin.image}
                      alt={pin.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-foreground/40 to-transparent flex items-center justify-center">
                      <div className="w-14 h-14 rounded-full bg-primary/90 flex items-center justify-center backdrop-blur-sm shadow-lg animate-pulse-glow">
                        <Play className="w-6 h-6 text-primary-foreground ml-0.5" fill="currentColor" />
                      </div>
                    </div>
                    {/* Social source badge */}
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-card/80 backdrop-blur-sm text-[10px] font-medium text-foreground">
                      📹 TikTok
                    </div>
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
                        <span
                          key={tag}
                          className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                            tag.startsWith("Trending")
                              ? "bg-warm-red/10 text-warm-red border border-warm-red/20"
                              : "bg-accent/15 text-accent-foreground border border-accent/25"
                          }`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-xs text-muted-foreground">動画 {pin.videos}本 ・ ⭐ {pin.rating}</span>
                      <button className="inline-flex items-center gap-1 text-xs bg-primary text-primary-foreground font-semibold px-3 py-1.5 rounded-lg hover:bg-primary/90 transition-colors">
                        お店を見る <ExternalLink className="w-3 h-3" />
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
