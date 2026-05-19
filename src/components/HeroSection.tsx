import { Play, ChevronRight } from "lucide-react";
import heroImage from "@/assets/hero-food.jpg";

const HeroSection = () => {
  return (
    <section className="relative h-[85vh] min-h-[600px] overflow-hidden">
      {/* Background image */}
      <div className="absolute inset-0">
        <img
          src={heroImage}
          alt="美味しい料理"
          loading="eager"
          // @ts-expect-error fetchpriority is a valid HTML attr
          fetchpriority="high"
          decoding="async"
          className="w-full h-full object-cover"
        />
        <div className="hero-overlay absolute inset-0" />
        <div className="absolute inset-0 bg-background/40" />
      </div>

      {/* Content */}
      <div className="relative z-10 h-full flex flex-col justify-end px-6 md:px-12 lg:px-20 pb-20">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 mb-4 opacity-0 animate-fade-up" style={{ animationDelay: '200ms' }}>
            <span className="px-3 py-1 rounded-full bg-primary/20 text-primary text-xs font-medium border border-primary/30">
              🔥 トレンド
            </span>
            <span className="text-sm text-muted-foreground">東京の人気グルメ動画</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-black text-foreground leading-tight opacity-0 animate-fade-up" style={{ animationDelay: '400ms' }}>
            動画で出会う、
            <br />
            <span className="text-gradient">新しい味覚体験</span>
          </h1>

          <p className="text-base md:text-lg text-muted-foreground mt-4 max-w-md opacity-0 animate-fade-up" style={{ animationDelay: '600ms' }}>
            フードクリエイターとレストランが出会う。
            ショート動画でお店の魅力を発見しよう。
          </p>

          <div className="flex items-center gap-4 mt-8 opacity-0 animate-fade-up" style={{ animationDelay: '800ms' }}>
            <button className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-xl text-sm font-semibold hover:bg-primary/90 transition-all hover:shadow-lg hover:shadow-primary/20">
              <Play className="w-4 h-4" fill="currentColor" />
              動画を見る
            </button>
            <button className="flex items-center gap-1 text-sm text-foreground/80 hover:text-foreground transition-colors group">
              使い方を見る
              <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
