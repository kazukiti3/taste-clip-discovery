const categories = [
  { emoji: "💑", label: "デート向き" },
  { emoji: "🍺", label: "一人飲み" },
  { emoji: "💰", label: "コスパ最強" },
  { emoji: "👩‍👩‍👧", label: "女子会" },
  { emoji: "🏠", label: "隠れ家" },
  { emoji: "🍻", label: "サク飲み" },
  { emoji: "🌙", label: "深夜OK" },
  { emoji: "📸", label: "映える店" },
];

const DiscoveryCategories = () => {
  return (
    <section className="px-6 md:px-12 lg:px-20 py-16 section-dark">
      <div className="text-center mb-10">
        <h2 className="text-3xl md:text-4xl font-black text-card tracking-tight">
          今日は<span className="text-accent">どんな気分？</span>
        </h2>
        <p className="text-card/60 mt-2 text-sm font-medium">タップして、あなたにぴったりのお店を見つけよう</p>
      </div>

      <div className="flex flex-wrap justify-center gap-3 max-w-3xl mx-auto">
        {categories.map((cat, i) => (
          <button
            key={cat.label}
            className="flex items-center gap-2.5 px-6 py-3.5 rounded-full border-2 border-card/20 text-card text-sm font-bold transition-all duration-300 cursor-pointer opacity-0 animate-fade-up active:scale-95 hover:bg-card hover:text-primary hover:border-card hover:shadow-bold"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <span className="text-xl">{cat.emoji}</span>
            {cat.label}
          </button>
        ))}
      </div>
    </section>
  );
};

export default DiscoveryCategories;
