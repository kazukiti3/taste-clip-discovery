import { useState, useEffect, useRef } from "react";
import { Play, MapPin, ExternalLink, X, Flame, TrendingUp, Utensils, Crown, Star, Sparkles, ChevronDown } from "lucide-react";
import foodThumb1 from "@/assets/food-thumb-1.jpg";
import foodThumb2 from "@/assets/food-thumb-2.jpg";
import foodThumb3 from "@/assets/food-thumb-3.jpg";
import foodThumb4 from "@/assets/food-thumb-4.jpg";
import foodThumb5 from "@/assets/food-thumb-5.jpg";
import foodThumb6 from "@/assets/food-thumb-6.jpg";

const pins = [
  { id: 1, lat: 43.06, lng: 141.35, name: "鮨 さいとう", area: "札幌", image: foodThumb1, videos: 8, rating: 4.9, tag: "隠れ家" },
  { id: 2, lat: 35.66, lng: 139.70, name: "焼肉 KINTAN", area: "東京・渋谷", image: foodThumb2, videos: 12, rating: 4.8, tag: "🔥 Trending" },
  { id: 3, lat: 35.01, lng: 135.77, name: "京懐石 瓢亭", area: "京都", image: foodThumb3, videos: 6, rating: 4.7, tag: "落ち着いた雰囲気" },
  { id: 4, lat: 34.67, lng: 135.50, name: "たこ焼き 道頓堀", area: "大阪", image: foodThumb4, videos: 15, rating: 4.6, tag: "コスパ良し" },
  { id: 5, lat: 34.34, lng: 134.04, name: "うどん かまたま", area: "香川", image: foodThumb5, videos: 9, rating: 4.8, tag: "デート向き" },
  { id: 6, lat: 33.59, lng: 130.40, name: "もつ鍋 楽天地", area: "福岡", image: foodThumb6, videos: 7, rating: 4.5, tag: "友人とワイワイ" },
];

const shortcuts = [
  { label: "仕組み", icon: "⚙️", target: "how-it-works", color: "bg-primary text-primary-foreground" },
  { label: "ランキング", icon: "🏆", target: "trending-ranking", color: "bg-accent text-accent-foreground" },
  { label: "今バズ", icon: "🔥", target: "trending-videos", color: "bg-warm-red text-warm-red-foreground" },
  { label: "クリエイター", icon: "🎬", target: "popular-creators", color: "bg-success text-success-foreground" },
  { label: "おすすめ", icon: "📸", target: "food-grid", color: "bg-secondary text-secondary-foreground" },
  { label: "参加する", icon: "🚀", target: "join-section", color: "bg-primary text-primary-foreground" },
];

const smoothScroll = (id: string) => {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
};

const JapanMapHero = () => {
  const [activePin, setActivePin] = useState<number | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const initMap = async () => {
      const L = await import("leaflet");

      // Import leaflet CSS
      if (!document.getElementById("leaflet-css")) {
        const link = document.createElement("link");
        link.id = "leaflet-css";
        link.rel = "stylesheet";
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        document.head.appendChild(link);
      }

      const map = L.map(mapRef.current!, {
        center: [36.5, 138.0],
        zoom: 5,
        zoomControl: false,
        attributionControl: false,
        scrollWheelZoom: false,
        dragging: true,
        doubleClickZoom: true,
        maxBounds: L.latLngBounds([24, 122], [46, 150]),
        minZoom: 4,
        maxZoom: 12,
      });

      L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
        subdomains: "abcd",
      }).addTo(map);

      // Add zoom control to bottom-right
      L.control.zoom({ position: "bottomright" }).addTo(map);

      // Rich custom markers
      pins.forEach((pin) => {
        const isTrending = pin.tag.includes("Trending");
        const icon = L.divIcon({
          className: "custom-pin",
          html: `
            <div style="
              display: flex;
              align-items: center;
              gap: 6px;
              background: white;
              border-radius: 20px;
              padding: 4px 10px 4px 4px;
              box-shadow: 0 4px 20px rgba(0,0,0,0.15);
              border: 2px solid ${isTrending ? 'hsl(5, 100%, 59%)' : 'hsl(45, 100%, 51%)'};
              cursor: pointer;
              white-space: nowrap;
              transition: transform 0.2s, box-shadow 0.2s;
              font-family: 'Noto Sans JP', sans-serif;
            "
            onmouseenter="this.style.transform='scale(1.08)'; this.style.boxShadow='0 8px 30px rgba(0,0,0,0.2)'"
            onmouseleave="this.style.transform='scale(1)'; this.style.boxShadow='0 4px 20px rgba(0,0,0,0.15)'"
            >
              <img src="${pin.image}" style="width:32px; height:32px; border-radius:50%; object-fit:cover; flex-shrink:0;" />
              <div style="display:flex; flex-direction:column; gap:1px; min-width:0;">
                <span style="font-size:11px; font-weight:700; color:#111; line-height:1.2;">${pin.name}</span>
                <span style="font-size:9px; font-weight:600; color:${isTrending ? 'hsl(5, 100%, 59%)' : 'hsl(145, 63%, 42%)'}; line-height:1;">${pin.tag}</span>
              </div>
            </div>
          `,
          iconSize: [180, 44],
          iconAnchor: [20, 22],
        });

        const marker = L.marker([pin.lat, pin.lng], { icon }).addTo(map);

        marker.on("click", () => {
          setActivePin((prev) => (prev === pin.id ? null : pin.id));
        });
      });

      mapInstanceRef.current = map;
    };

    initMap();

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  const activePinData = pins.find((p) => p.id === activePin);

  return (
    <section className="relative w-full pt-16 overflow-hidden bg-background">
      {/* Hero headline */}
      <div className="text-center pt-10 pb-6 px-6 relative z-10">
        <h1 className="text-6xl md:text-8xl lg:text-9xl font-black text-primary leading-[0.95] tracking-tighter">
          食べる前に、<br />
          <span className="text-accent">味わえ。</span>
        </h1>
        <p className="text-primary/70 mt-5 text-lg md:text-xl max-w-lg mx-auto leading-relaxed font-medium">
          Discover restaurants through creator videos.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-6">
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

      {/* Map + Shortcut panel */}
      <div className="flex flex-col lg:flex-row gap-4 px-4 md:px-8 lg:px-12 pb-6">
        {/* Shortcut panel - desktop sidebar */}
        <div className="hidden lg:flex flex-col gap-2.5 w-44 pt-4 flex-shrink-0">
          <p className="text-xs font-bold text-primary/60 uppercase tracking-widest mb-1 px-1">ショートカット</p>
          {shortcuts.map((s) => (
            <button
              key={s.target}
              onClick={() => smoothScroll(s.target)}
              className={`${s.color} flex items-center gap-2.5 px-4 py-3 rounded-2xl text-sm font-bold shadow-warm transition-all duration-200 hover:scale-105 active:scale-95 hover:shadow-bold`}
            >
              <span className="text-lg">{s.icon}</span>
              {s.label}
            </button>
          ))}
        </div>

        {/* Map */}
        <div className="flex-1 relative rounded-3xl overflow-hidden shadow-bold border-2 border-primary/10" style={{ minHeight: "500px" }}>
          <div ref={mapRef} className="w-full h-full" style={{ minHeight: "500px" }} />

          {/* Popup overlay */}
          {activePinData && (
            <div className="absolute bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-80 z-[1000] animate-scale-in">
              <div className="bg-card rounded-2xl shadow-bold overflow-hidden border border-border">
                <div className="relative aspect-video overflow-hidden">
                  <img src={activePinData.image} alt={activePinData.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/60 to-transparent flex items-center justify-center">
                    <div className="w-14 h-14 rounded-full bg-accent flex items-center justify-center shadow-bold animate-bounce-subtle">
                      <Play className="w-6 h-6 text-accent-foreground ml-0.5" fill="currentColor" />
                    </div>
                  </div>
                  <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold">
                    📹 TikTok
                  </div>
                  <button
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-primary/60 flex items-center justify-center backdrop-blur-sm"
                    onClick={() => setActivePin(null)}
                  >
                    <X className="w-3.5 h-3.5 text-card" />
                  </button>
                </div>
                <div className="p-4">
                  <h4 className="text-base font-black text-card-foreground">{activePinData.name}</h4>
                  <p className="text-xs text-muted-foreground mt-0.5">{activePinData.area}</p>
                  <span className="inline-block mt-2 text-[11px] px-2.5 py-0.5 rounded-full font-bold bg-success/15 text-success">
                    {activePinData.tag}
                  </span>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-xs text-muted-foreground">動画 {activePinData.videos}本 ・ ⭐ {activePinData.rating}</span>
                    <button className="inline-flex items-center gap-1 text-xs bg-primary text-primary-foreground font-bold px-4 py-2 rounded-full hover:bg-primary/90 transition-colors shadow-warm">
                      お店を見る <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Shortcut panel - mobile sticky */}
      <div className="lg:hidden sticky bottom-0 z-40 bg-card/95 backdrop-blur-md border-t border-border px-3 py-2.5 flex gap-2 overflow-x-auto scrollbar-hide">
        {shortcuts.map((s) => (
          <button
            key={s.target}
            onClick={() => smoothScroll(s.target)}
            className={`${s.color} flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-bold shadow-warm whitespace-nowrap transition-all duration-200 active:scale-95 flex-shrink-0`}
          >
            <span>{s.icon}</span>
            {s.label}
          </button>
        ))}
      </div>
    </section>
  );
};

export default JapanMapHero;
