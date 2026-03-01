import { Compass } from "lucide-react";

const categories = [
  { emoji: "💑", label: "デート向き", color: "bg-primary/10 text-primary border-primary/20 hover:bg-primary/20" },
  { emoji: "🍺", label: "一人飲み", color: "bg-accent/15 text-accent-foreground border-accent/25 hover:bg-accent/25" },
  { emoji: "💰", label: "コスパ最強", color: "bg-success/10 text-success border-success/20 hover:bg-success/20" },
  { emoji: "👩‍👩‍👧", label: "女子会", color: "bg-warm-red/10 text-warm-red border-warm-red/20 hover:bg-warm-red/20" },
  { emoji: "🏠", label: "隠れ家", color: "bg-secondary text-secondary-foreground border-border hover:bg-secondary/80" },
  { emoji: "🍻", label: "サク飲み", color: "bg-accent/15 text-accent-foreground border-accent/25 hover:bg-accent/25" },
  { emoji: "🌙", label: "深夜OK", color: "bg-primary/10 text-primary border-primary/20 hover:bg-primary/20" },
  { emoji: "📸", label: "映える店", color: "bg-warm-red/10 text-warm-red border-warm-red/20 hover:bg-warm-red/20" },
];

const DiscoveryCategories = () => {
  return (
    <section className="px-6 md:px-12 lg:px-20 py-16 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-accent/5 to-transparent pointer-events-none" />

      <div className="relative z-10 text-center mb-8">
        <div className="inline-flex items-center gap-2 mb-3 px-3 py-1 rounded-full bg-success/10 border border-success/20">
          <Compass className="w-3.5 h-3.5 text-success" />
          <span className="text-xs font-medium text-success">気分で探す</span>
        </div>
        <h2 className="text-2xl md:text-3xl font-black text-foreground">
          今日は<span className="text-gradient-fresh">どんな気分？</span>
        </h2>
        <p className="text-muted-foreground mt-2 text-sm">タップして、あなたにぴったりのお店を見つけよう</p>
      </div>

      <div className="relative z-10 flex flex-wrap justify-center gap-3 max-w-2xl mx-auto">
        {categories.map((cat, i) => (
          <button
            key={cat.label}
            className={`flex items-center gap-2 px-5 py-3 rounded-2xl border text-sm font-semibold transition-all duration-300 cursor-pointer opacity-0 animate-fade-up active:scale-95 ${cat.color}`}
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <span className="text-lg">{cat.emoji}</span>
            {cat.label}
          </button>
        ))}
      </div>
    </section>
  );
};

export default DiscoveryCategories;
