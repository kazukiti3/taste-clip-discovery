import { Layers } from "lucide-react";

const HowItWorks = () => {
  return (
    <section className="px-6 md:px-12 lg:px-20 py-20 relative overflow-hidden">
      {/* Background warmth */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-accent/5 to-transparent pointer-events-none" />

      <div className="relative z-10 text-center mb-12">
        <div className="inline-flex items-center gap-2 mb-3 px-3 py-1 rounded-full bg-success/10 border border-success/20">
          <Layers className="w-3.5 h-3.5 text-success" />
          <span className="text-xs font-medium text-success">プラットフォームの価値</span>
        </div>
        <h2 className="text-2xl md:text-3xl font-black text-foreground">
          動画が資産になり、<span className="text-gradient">人が集まる。</span>
        </h2>
        <p className="text-muted-foreground mt-3 text-sm max-w-md mx-auto leading-relaxed">
          お店とクリエイターが生み出す動画が蓄積され、
          <br />地図から発見され続けます。
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto relative z-10">
        {/* Creator */}
        <div className="rounded-2xl border border-primary/15 bg-card p-8 text-center card-shadow hover:shadow-warm transition-all duration-300 opacity-0 animate-fade-up">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-5">
            <span className="text-2xl">🎬</span>
          </div>
          <h3 className="text-lg font-bold text-foreground mb-2">クリエイター</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            あなたの動画作品を発信し、レストランとコラボレーション。動画制作で収益を得られます。
          </p>
        </div>

        {/* Restaurant */}
        <div className="rounded-2xl border border-success/15 bg-card p-8 text-center card-shadow hover:shadow-warm transition-all duration-300 opacity-0 animate-fade-up" style={{ animationDelay: '120ms' }}>
          <div className="w-14 h-14 rounded-2xl bg-success/10 flex items-center justify-center mx-auto mb-5">
            <span className="text-2xl">🍽️</span>
          </div>
          <h3 className="text-lg font-bold text-foreground mb-2">レストラン</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            動画を通じてお店の魅力を自然に発信。新しいお客様にリーチできます。
          </p>
        </div>

        {/* User */}
        <div className="rounded-2xl border border-accent/20 bg-card p-8 text-center card-shadow hover:shadow-warm transition-all duration-300 opacity-0 animate-fade-up" style={{ animationDelay: '240ms' }}>
          <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center mx-auto mb-5">
            <span className="text-2xl">👀</span>
          </div>
          <h3 className="text-lg font-bold text-foreground mb-2">ユーザー</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            行く前にショート動画でレストランの雰囲気を体験。ハズレなしの外食を。
          </p>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
