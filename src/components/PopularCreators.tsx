import SmartImage from "@/components/ui/SmartImage";
import foodThumb1 from "@/assets/food-thumb-1.jpg";
import foodThumb2 from "@/assets/food-thumb-2.jpg";
import foodThumb3 from "@/assets/food-thumb-3.jpg";
import foodThumb4 from "@/assets/food-thumb-4.jpg";
import foodThumb5 from "@/assets/food-thumb-5.jpg";
import foodThumb6 from "@/assets/food-thumb-6.jpg";

const creators = [
  { name: "wagyu_king", avatar: foodThumb4, followers: "4.2万", views: "23万", tags: ["焼肉", "和牛"] },
  { name: "sushi_master", avatar: foodThumb1, followers: "3.8万", views: "18万", tags: ["寿司", "高級"] },
  { name: "osaka_gourmet", avatar: foodThumb2, followers: "2.9万", views: "12万", tags: ["たこ焼き", "B級"] },
  { name: "cafe_lover", avatar: foodThumb3, followers: "2.1万", views: "9万", tags: ["カフェ", "ラテ"] },
  { name: "sweets_diary", avatar: foodThumb5, followers: "1.8万", views: "8万", tags: ["スイーツ"] },
  { name: "udon_artisan", avatar: foodThumb6, followers: "1.5万", views: "7万", tags: ["うどん"] },
];

const PopularCreators = () => {
  return (
    <section id="popular-creators" className="px-6 md:px-12 lg:px-20 py-16">
      <div className="text-center mb-10">
        <h2 className="text-3xl md:text-4xl font-black text-primary tracking-tight">
          👤 注目の<span className="text-accent">クリエイター</span>
        </h2>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 max-w-5xl mx-auto">
        {creators.map((c, i) => (
          <div
            key={c.name}
            className="rounded-2xl bg-card p-5 text-center shadow-bold hover:-translate-y-1 transition-all duration-300 cursor-pointer group opacity-0 animate-fade-up"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <div className="w-18 h-18 rounded-full overflow-hidden mx-auto mb-3 ring-3 ring-accent/30 group-hover:ring-accent transition-all" style={{ width: '4.5rem', height: '4.5rem' }}>
              <SmartImage src={c.avatar} alt={c.name} width={150} className="w-full h-full" />
            </div>
            <p className="text-sm font-black text-card-foreground truncate">@{c.name}</p>
            <p className="text-xs text-card-foreground/50 mt-0.5 font-medium">{c.followers} フォロワー</p>
            <div className="flex flex-wrap gap-1 mt-2 justify-center">
              {c.tags.map((tag) => (
                <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full bg-success text-success-foreground font-bold">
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
