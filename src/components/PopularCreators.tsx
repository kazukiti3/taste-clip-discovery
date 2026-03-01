import { Users } from "lucide-react";
import foodThumb1 from "@/assets/food-thumb-1.jpg";
import foodThumb2 from "@/assets/food-thumb-2.jpg";
import foodThumb3 from "@/assets/food-thumb-3.jpg";
import foodThumb4 from "@/assets/food-thumb-4.jpg";
import foodThumb5 from "@/assets/food-thumb-5.jpg";
import foodThumb6 from "@/assets/food-thumb-6.jpg";

const creators = [
  { name: "wagyu_king", avatar: foodThumb4, followers: "4.2万", views: "23万", tags: ["焼肉", "和牛"] },
  { name: "sushi_master", avatar: foodThumb1, followers: "3.8万", views: "18万", tags: ["寿司", "高級"] },
  { name: "osaka_gourmet", avatar: foodThumb2, followers: "2.9万", views: "12万", tags: ["たこ焼き", "B級グルメ"] },
  { name: "cafe_lover", avatar: foodThumb3, followers: "2.1万", views: "9万", tags: ["カフェ", "ラテアート"] },
  { name: "sweets_diary", avatar: foodThumb5, followers: "1.8万", views: "8万", tags: ["スイーツ", "パフェ"] },
  { name: "udon_artisan", avatar: foodThumb6, followers: "1.5万", views: "7万", tags: ["うどん", "手打ち"] },
];

const PopularCreators = () => {
  return (
    <section className="px-6 md:px-12 lg:px-20 py-16 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/3 to-transparent pointer-events-none" />

      <div className="relative z-10 text-center mb-10">
        <div className="inline-flex items-center gap-2 mb-3 px-3 py-1 rounded-full bg-primary/10 border border-primary/20">
          <Users className="w-3.5 h-3.5 text-primary" />
          <span className="text-xs font-medium text-primary">人気クリエイター</span>
        </div>
        <h2 className="text-2xl md:text-3xl font-black text-foreground">
          注目の<span className="text-gradient">フードクリエイター</span>
        </h2>
      </div>

      <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 max-w-5xl mx-auto">
        {creators.map((c, i) => (
          <div
            key={c.name}
            className="rounded-2xl border border-border bg-card p-4 text-center card-shadow hover:shadow-warm transition-all duration-300 cursor-pointer group opacity-0 animate-fade-up"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <div className="w-16 h-16 rounded-full overflow-hidden mx-auto mb-3 ring-2 ring-primary/20 group-hover:ring-primary/50 transition-all">
              <img src={c.avatar} alt={c.name} className="w-full h-full object-cover" />
            </div>
            <p className="text-sm font-bold text-foreground truncate">@{c.name}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{c.followers} フォロワー</p>
            <div className="flex flex-wrap gap-1 mt-2 justify-center">
              {c.tags.map((tag) => (
                <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded-full bg-success/10 text-success font-medium">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default PopularCreators;
