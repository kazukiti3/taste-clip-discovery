import { MapPin, Navigation } from "lucide-react";

const MapDiscoverySection = () => {
  return (
    <section className="px-6 md:px-12 lg:px-20 py-16">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-foreground">
            マップで<span className="text-gradient">発見</span>する
          </h2>
          <p className="text-muted-foreground mt-2 text-sm">
            近くの人気レストランを動画で探索しよう
          </p>
        </div>
        <button className="flex items-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors">
          <Navigation className="w-4 h-4" />
          現在地から探す
        </button>
      </div>

      {/* Map placeholder with glass style */}
      <div className="relative rounded-2xl overflow-hidden glass h-[400px]">
        {/* Simulated dark map background */}
        <div className="absolute inset-0 bg-secondary">
          <div className="absolute inset-0" style={{
            backgroundImage: `
              radial-gradient(circle at 30% 40%, hsla(30, 90%, 55%, 0.08) 0%, transparent 50%),
              radial-gradient(circle at 70% 60%, hsla(30, 90%, 55%, 0.05) 0%, transparent 40%),
              linear-gradient(180deg, hsla(20, 10%, 16%, 1) 0%, hsla(20, 12%, 12%, 1) 100%)
            `,
          }} />

          {/* Grid lines to simulate map */}
          <div className="absolute inset-0 opacity-10" style={{
            backgroundImage: `
              linear-gradient(hsl(var(--border)) 1px, transparent 1px),
              linear-gradient(90deg, hsl(var(--border)) 1px, transparent 1px)
            `,
            backgroundSize: '60px 60px',
          }} />
        </div>

        {/* Map pins */}
        {[
          { top: '25%', left: '20%', name: '鮨 さいとう', active: false },
          { top: '40%', left: '45%', name: '焼肉 KINTAN', active: true },
          { top: '55%', left: '30%', name: 'AFURI', active: false },
          { top: '35%', left: '65%', name: 'つけめん TETSU', active: false },
          { top: '60%', left: '70%', name: 'Bills 表参道', active: false },
        ].map((pin, i) => (
          <div
            key={i}
            className="absolute z-10 group cursor-pointer"
            style={{ top: pin.top, left: pin.left }}
          >
            <div className={`relative flex items-center justify-center ${pin.active ? 'animate-pulse-glow' : ''}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-transform hover:scale-110 ${
                pin.active ? 'bg-primary' : 'bg-card border border-border'
              }`}>
                <MapPin className={`w-5 h-5 ${pin.active ? 'text-primary-foreground' : 'text-foreground'}`} />
              </div>
              {/* Tooltip */}
              <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                <div className="glass px-3 py-1.5 rounded-lg text-xs font-medium text-foreground">
                  {pin.name}
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Active pin card */}
        <div className="absolute bottom-6 left-6 right-6 md:left-auto md:right-6 md:w-80 glass rounded-xl p-4 opacity-0 animate-scale-in" style={{ animationDelay: '800ms' }}>
          <div className="flex gap-3">
            <div className="w-16 h-16 rounded-lg bg-muted overflow-hidden flex-shrink-0">
              <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                <Play className="w-6 h-6 text-primary" />
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-semibold text-foreground">焼肉 KINTAN</h4>
              <p className="text-xs text-muted-foreground mt-0.5">渋谷区 • 焼肉</p>
              <div className="flex items-center gap-1 mt-1.5">
                <span className="text-xs text-primary font-medium">動画 12本</span>
                <span className="text-xs text-muted-foreground">• ⭐ 4.8</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const Play = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M8 5v14l11-7z" />
  </svg>
);

export default MapDiscoverySection;
