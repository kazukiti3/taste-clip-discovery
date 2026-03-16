import { useState, useEffect } from "react";
import { Sparkles, X } from "lucide-react";

interface Recommendation {
  text: string;
  emoji: string;
}

const recommendations: Recommendation[] = [
  { text: "今T1の天空が空いてます！", emoji: "🍜" },
  { text: "羽田鮨が本日限定メニュー", emoji: "🍣" },
  { text: "金子半之助 待ち時間5分", emoji: "🍤" },
  { text: "カフェHANEDA 新作ドリンク", emoji: "☕" },
  { text: "炭火焼肉 空 ランチ割引中", emoji: "🥩" },
  { text: "麺屋翔 本日の限定つけ麺", emoji: "🍜" },
];

const RecommendPopup = () => {
  const [visible, setVisible] = useState(false);
  const [current, setCurrent] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (dismissed) return;

    const showNext = () => {
      setCurrent((prev) => (prev + 1) % recommendations.length);
      setVisible(true);
      setTimeout(() => setVisible(false), 4000);
    };

    // Initial delay
    const initialTimer = setTimeout(showNext, 3000);
    // Recurring
    const interval = setInterval(showNext, 8000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [dismissed]);

  if (dismissed || !visible) return null;

  const rec = recommendations[current];

  return (
    <div
      className="fixed bottom-6 right-6 z-50 animate-fade-up-in"
      style={{
        maxWidth: 260,
      }}
    >
      <div
        className="relative rounded-2xl p-3 pr-8 flex items-center gap-2.5"
        style={{
          background: "linear-gradient(135deg, hsl(45 100% 50%), hsl(35 100% 52%))",
          boxShadow: "0 8px 32px rgba(0,0,0,0.2), 0 2px 8px rgba(0,0,0,0.1)",
          border: "2px solid rgba(255,255,255,0.3)",
        }}
      >
        <div className="flex items-center gap-1.5 shrink-0">
          <Sparkles className="w-4 h-4 text-foreground/70" />
          <span className="text-xl">{rec.emoji}</span>
        </div>
        <p className="text-xs font-bold text-foreground leading-snug">{rec.text}</p>
        <button
          onClick={() => setDismissed(true)}
          className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-black/10 flex items-center justify-center hover:bg-black/20 transition-colors"
        >
          <X className="w-3 h-3 text-foreground/60" />
        </button>
      </div>
    </div>
  );
};

export default RecommendPopup;
