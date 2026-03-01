const HowItWorks = () => {
  return (
    <section id="how-it-works" className="px-6 md:px-12 lg:px-20 py-20 section-cream">
      <div className="text-center mb-12">
        <h2 className="text-3xl md:text-4xl font-black text-primary tracking-tight">
          動画が資産になり、<span className="text-accent">人が集まる。</span>
        </h2>
        <p className="text-primary/60 mt-3 text-sm max-w-md mx-auto leading-relaxed font-medium">
          お店とクリエイターが生み出す動画が蓄積され、<br />地図から発見され続けます。
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
        <div className="rounded-2xl bg-card p-8 text-center shadow-bold hover:-translate-y-1 transition-all duration-300 opacity-0 animate-fade-up">
          <div className="text-4xl mb-4">🎬</div>
          <h3 className="text-lg font-black text-card-foreground mb-2">クリエイター</h3>
          <p className="text-sm text-card-foreground/60 leading-relaxed font-medium">
            動画を発信し、レストランとコラボ。制作で収益を得よう。
          </p>
        </div>

        <div className="rounded-2xl bg-card p-8 text-center shadow-bold hover:-translate-y-1 transition-all duration-300 opacity-0 animate-fade-up" style={{ animationDelay: '120ms' }}>
          <div className="text-4xl mb-4">🍽️</div>
          <h3 className="text-lg font-black text-card-foreground mb-2">レストラン</h3>
          <p className="text-sm text-card-foreground/60 leading-relaxed font-medium">
            動画でお店の魅力を自然に発信。新しいお客様にリーチ。
          </p>
        </div>

        <div className="rounded-2xl bg-card p-8 text-center shadow-bold hover:-translate-y-1 transition-all duration-300 opacity-0 animate-fade-up" style={{ animationDelay: '240ms' }}>
          <div className="text-4xl mb-4">👀</div>
          <h3 className="text-lg font-black text-card-foreground mb-2">ユーザー</h3>
          <p className="text-sm text-card-foreground/60 leading-relaxed font-medium">
            行く前にショート動画で雰囲気を体験。ハズレなしの外食を。
          </p>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
