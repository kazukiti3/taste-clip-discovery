import { Search } from "lucide-react";
import { useState } from "react";

import foodThumb1 from "@/assets/food-thumb-1.jpg";
import foodThumb2 from "@/assets/food-thumb-2.jpg";
import foodThumb3 from "@/assets/food-thumb-3.jpg";
import foodThumb4 from "@/assets/food-thumb-4.jpg";
import foodThumb5 from "@/assets/food-thumb-5.jpg";
import foodThumb6 from "@/assets/food-thumb-6.jpg";
import RankingCard from "@/components/RankingCard";
import CreatorStrip from "@/components/CreatorStrip";

const areas = [
  { id: "haneda-t1", label: "羽田空港 T1", active: true },
  { id: "haneda-t2", label: "羽田空港 T2", active: true },
  { id: "aomono", label: "青物横丁", active: false },
  { id: "oimachi", label: "大井町", active: false },
];

const restaurants = [
  { id: 1, name: "空港食堂 天空", image: foodThumb1, area: "第1ターミナル 3F", rating: 4.5, price: "¥1,200〜", description: "滑走路を眺めながら楽しめる本格和食" },
  { id: 2, name: "麺屋 翔", image: foodThumb2, area: "第2ターミナル B1F", rating: 4.3, price: "¥950〜", description: "濃厚豚骨スープの人気ラーメン店" },
  { id: 3, name: "カフェ＆バー HANEDA", image: foodThumb3, area: "国際線ターミナル 4F", rating: 4.7, price: "¥800〜", description: "抹茶ラテとパンケーキが人気" },
  { id: 4, name: "寿司処 羽田鮨", image: foodThumb4, area: "第1ターミナル 4F", rating: 4.8, price: "¥2,500〜", description: "築地直送の本格江戸前寿司" },
  { id: 5, name: "天丼 金子半之助", image: foodThumb5, area: "第2ターミナル 3F", rating: 4.6, price: "¥1,100〜", description: "サクサクの天丼が大人気" },
  { id: 6, name: "炭火焼肉 空", image: foodThumb6, area: "国際線ターミナル 3F", rating: 4.4, price: "¥3,000〜", description: "A5ランク和牛を空港で堪能" },
];

const rankingCards = [
  {
    genre: "冒険：ゼロ→プラス",
    subtitle: "現役CAが選ぶお店",
    color: "bg-[hsl(270,55%,50%)]",
    restaurants: [restaurants[3], restaurants[0], restaurants[5]],
  },
  {
    genre: "今欲しい：マイナス→プラス",
    subtitle: "電源があるお店",
    color: "bg-[hsl(25,90%,55%)]",
    restaurants: [restaurants[0], restaurants[2], restaurants[4]],
  },
  {
    genre: "コスパ：マイナス→プラス",
    subtitle: "1000円以内で満足",
    color: "bg-[hsl(145,55%,40%)]",
    restaurants: [restaurants[1], restaurants[4], restaurants[2]],
  },
];

const VisitorTab = () => {
  const [selectedArea, setSelectedArea] = useState("haneda-t1");
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="flex flex-col min-h-[calc(100vh-60px)]">
      {/* ===== HERO HEADER ===== */}
      <section className="section-primary px-4 md:px-12 lg:px-20 pt-5 pb-4">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight leading-tight mb-3">
            みんなの<span className="text-accent">ランキング</span>
          </h1>

          {/* Search + Area tabs row */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Search */}
            <div className="flex gap-1 bg-card rounded-lg p-1 shadow-soft max-w-[200px]">
              <div className="flex items-center gap-1.5 px-2 flex-1">
                <Search className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="検索"
                  className="w-full bg-transparent text-xs py-1.5 outline-none placeholder:text-muted-foreground text-foreground"
                />
              </div>
            </div>

            {/* Area tabs */}
            {areas.map((area) => (
              <button
                key={area.id}
                onClick={() => area.active && setSelectedArea(area.id)}
                className={`whitespace-nowrap px-4 py-2 rounded-lg text-xs font-bold transition-all shrink-0 ${
                  selectedArea === area.id
                    ? "bg-secondary text-secondary-foreground shadow-medium"
                    : area.active
                    ? "bg-card text-foreground hover:bg-card/80"
                    : "bg-card/40 text-foreground/40 cursor-not-allowed"
                }`}
              >
                {area.label}
                {!area.active && <span className="ml-0.5 text-[9px] opacity-60">準備中</span>}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ===== RANKING CARDS ===== */}
      <section className="flex-1 px-4 md:px-12 lg:px-20 py-5">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {rankingCards.map((card) => (
              <RankingCard
                key={card.genre}
                genre={card.genre}
                subtitle={card.subtitle}
                color={card.color}
                restaurants={card.restaurants}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ===== CREATOR STRIP ===== */}
      <CreatorStrip />
    </div>
  );
};

export default VisitorTab;
