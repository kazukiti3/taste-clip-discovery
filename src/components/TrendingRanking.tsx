import SmartImage from "@/components/ui/SmartImage";
import { Flame, TrendingUp, Bookmark } from "lucide-react";
import foodThumb1 from "@/assets/food-thumb-1.jpg";
import foodThumb2 from "@/assets/food-thumb-2.jpg";
import foodThumb3 from "@/assets/food-thumb-3.jpg";
import foodThumb4 from "@/assets/food-thumb-4.jpg";
import foodThumb5 from "@/assets/food-thumb-5.jpg";

const weeklyVideos = [
  { rank: 1, title: "炎の和牛焼肉ショー", creator: "@wagyu_king", views: "23.1万回", image: foodThumb4 },
  { rank: 2, title: "映えパフェの裏側を公開", creator: "@sweets_diary", views: "15.8万回", image: foodThumb5 },
  { rank: 3, title: "職人技が光る握り寿司", creator: "@sushi_master", views: "12.3万回", image: foodThumb1 },
];

const savedRanking = [
  { rank: 1, title: "外カリ中トロ！絶品たこ焼き", creator: "@osaka_gourmet", saves: "4.2k", image: foodThumb2 },
  { rank: 2, title: "至福の抹茶ラテアート", creator: "@cafe_lover", saves: "3.1k", image: foodThumb3 },
  { rank: 3, title: "コシが命！手打ちうどん", creator: "@udon_artisan", saves: "1.8k", image: foodThumb5 },
];

const buzzSpots = [
  { rank: 1, name: "焼肉 KINTAN", area: "渋谷", videos: 12, image: foodThumb4 },
  { rank: 2, name: "たこ焼き 道頓堀", area: "大阪", videos: 15, image: foodThumb2 },
  { rank: 3, name: "京懐石 瓢亭", area: "京都", videos: 6, image: foodThumb3 },
];

const RankBadge = ({ rank }: { rank: number }) => {
  const colors = [
    "bg-accent text-accent-foreground",
    "bg-primary text-primary-foreground",
    "bg-secondary text-secondary-foreground",
  ];
  return (
    <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-black ${colors[rank - 1]}`}>
      {rank}
    </span>
  );
};

const TrendingRanking = () => {
  return (
    <section id="trending-ranking" className="px-6 md:px-12 lg:px-20 py-16 section-cream">
      <div className="text-center mb-10">
        <h2 className="text-3xl md:text-4xl font-black text-primary tracking-tight">
          🔥 今<span className="text-accent">バズっている</span>グルメ
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
        {/* Weekly popular */}
        <div className="rounded-2xl bg-card p-6 shadow-bold">
          <div className="flex items-center gap-2 mb-5">
            <TrendingUp className="w-5 h-5 text-accent" />
            <h3 className="text-sm font-black text-card-foreground uppercase tracking-wide">今週人気の動画</h3>
          </div>
          <div className="space-y-4">
            {weeklyVideos.map((v) => (
              <div key={v.rank} className="flex items-center gap-3 group cursor-pointer">
                <RankBadge rank={v.rank} />
                <SmartImage src={v.image} alt={v.title} width={120} className="w-12 h-12 rounded-xl shadow-sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-card-foreground truncate group-hover:text-accent transition-colors">{v.title}</p>
                  <p className="text-xs text-card-foreground/50 font-medium">{v.creator} · {v.views}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Save ranking */}
        <div className="rounded-2xl bg-card p-6 shadow-bold">
          <div className="flex items-center gap-2 mb-5">
            <Bookmark className="w-5 h-5 text-success" />
            <h3 className="text-sm font-black text-card-foreground uppercase tracking-wide">保存数ランキング</h3>
          </div>
          <div className="space-y-4">
            {savedRanking.map((v) => (
              <div key={v.rank} className="flex items-center gap-3 group cursor-pointer">
                <RankBadge rank={v.rank} />
                <SmartImage src={v.image} alt={v.title} width={120} className="w-12 h-12 rounded-xl shadow-sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-card-foreground truncate group-hover:text-accent transition-colors">{v.title}</p>
                  <p className="text-xs text-card-foreground/50 font-medium">{v.creator} · 💾 {v.saves}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Buzzing spots */}
        <div className="rounded-2xl bg-card p-6 shadow-bold">
          <div className="flex items-center gap-2 mb-5">
            <Flame className="w-5 h-5 text-warm-red" />
            <h3 className="text-sm font-black text-card-foreground uppercase tracking-wide">バズスポット</h3>
          </div>
          <div className="space-y-4">
            {buzzSpots.map((s) => (
              <div key={s.rank} className="flex items-center gap-3 group cursor-pointer">
                <RankBadge rank={s.rank} />
                <SmartImage src={s.image} alt={s.name} width={120} className="w-12 h-12 rounded-xl shadow-sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-card-foreground truncate group-hover:text-accent transition-colors">{s.name}</p>
                  <p className="text-xs text-card-foreground/50 font-medium">{s.area} · 動画 {s.videos}本</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default TrendingRanking;
