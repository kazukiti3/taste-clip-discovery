import { Search, Compass, Zap, Wallet } from "lucide-react";
import { useState } from "react";
import type { Restaurant } from "@/components/RankingStack";
import RestaurantDetailModal from "@/components/RestaurantDetailModal";
import foodThumb1 from "@/assets/food-thumb-1.jpg";
import foodThumb2 from "@/assets/food-thumb-2.jpg";
import foodThumb3 from "@/assets/food-thumb-3.jpg";
import foodThumb4 from "@/assets/food-thumb-4.jpg";
import foodThumb5 from "@/assets/food-thumb-5.jpg";
import foodThumb6 from "@/assets/food-thumb-6.jpg";
import hanedaAirport from "@/assets/haneda-airport.jpg";
import rankingHeroBg from "@/assets/ranking-hero-bg.jpg";
import hanedaT1 from "@/assets/haneda-t1-interior.jpg";
import RankingStack from "@/components/RankingStack";
import CreatorStrip from "@/components/CreatorStrip";
import RecommendPopup from "@/components/RecommendPopup";

const areas = [
  { id: "haneda", label: "羽田空港", active: true },
  { id: "aomono", label: "青物横丁", active: true },
  { id: "oimachi", label: "大井町", active: true },
];

const areaSubLocations: Record<string, { id: string; label: string; emoji: string; count: string }[]> = {
  haneda: [
    { id: "haneda-t1", label: "羽田空港 第1ターミナル", emoji: "📍", count: "レストラン・カフェ 42店舗" },
    { id: "haneda-t2", label: "羽田空港 第2ターミナル", emoji: "📍", count: "レストラン・カフェ 38店舗" },
    { id: "haneda-t3", label: "羽田空港 第3ターミナル", emoji: "📍", count: "レストラン・カフェ 25店舗" },
  ],
  aomono: [
    { id: "aomono-east", label: "青物横丁 東口エリア", emoji: "📍", count: "レストラン・居酒屋 18店舗" },
    { id: "aomono-west", label: "青物横丁 西口エリア", emoji: "📍", count: "レストラン・カフェ 12店舗" },
  ],
  oimachi: [
    { id: "oimachi-east", label: "大井町 東口エリア", emoji: "📍", count: "レストラン・居酒屋 32店舗" },
    { id: "oimachi-west", label: "大井町 西口エリア", emoji: "📍", count: "レストラン・カフェ 22店舗" },
    { id: "oimachi-izakaya", label: "大井町 居酒屋街", emoji: "📍", count: "居酒屋・バー 15店舗" },
  ],
};

const r = [
  { id: 1, name: "空港食堂 天空", image: foodThumb1, area: "T1 3F", rating: 4.5, price: "¥1,200〜" },
  { id: 2, name: "麺屋 翔", image: foodThumb2, area: "T2 B1F", rating: 4.3, price: "¥950〜" },
  { id: 3, name: "カフェ＆バー HANEDA", image: foodThumb3, area: "国際線 4F", rating: 4.7, price: "¥800〜" },
  { id: 4, name: "寿司処 羽田鮨", image: foodThumb4, area: "T1 4F", rating: 4.8, price: "¥2,500〜" },
  { id: 5, name: "天丼 金子半之助", image: foodThumb5, area: "T2 3F", rating: 4.6, price: "¥1,100〜" },
  { id: 6, name: "炭火焼肉 空", image: foodThumb6, area: "国際線 3F", rating: 4.4, price: "¥3,000〜" },
];

const stacksBySubLocation: Record<string, typeof stacksT1> = {};

const stacksT1 = [
  {
    genre: "冒険：ゼロ→プラス",
    color: "hsl(270,55%,50%)",
    darkColor: "hsl(270,55%,35%)",
    lightColors: ["hsl(270,55%,50%)", "hsl(270,45%,58%)", "hsl(270,35%,65%)"],
    icon: Compass,
    cards: [
      { label: "現役CAが選ぶお店", restaurants: [r[3], r[0], r[5]], bgImage: foodThumb4 },
      { label: "パイロットの隠れ家", restaurants: [r[0], r[2], r[4]], bgImage: foodThumb1 },
      { label: "初フライトの人へ", restaurants: [r[2], r[1], r[3]], bgImage: foodThumb3 },
    ],
  },
  {
    genre: "今欲しい：マイナス→プラス",
    color: "hsl(25,90%,55%)",
    darkColor: "hsl(25,90%,40%)",
    lightColors: ["hsl(25,90%,55%)", "hsl(25,80%,62%)", "hsl(25,70%,68%)"],
    icon: Zap,
    cards: [
      { label: "電源があるお店", restaurants: [r[0], r[2], r[4]], bgImage: foodThumb2 },
      { label: "すぐ入れるお店", restaurants: [r[1], r[4], r[2]], bgImage: foodThumb5 },
      { label: "Wi-Fi完備のお店", restaurants: [r[2], r[0], r[5]], bgImage: foodThumb6 },
    ],
  },
  {
    genre: "コスパ：マイナス→プラス",
    color: "hsl(145,55%,40%)",
    darkColor: "hsl(145,55%,30%)",
    lightColors: ["hsl(145,55%,40%)", "hsl(145,45%,48%)", "hsl(145,38%,55%)"],
    icon: Wallet,
    cards: [
      { label: "1000円以内で満足", restaurants: [r[1], r[4], r[2]], bgImage: foodThumb5 },
      { label: "ワンコインランチ", restaurants: [r[2], r[1], r[0]], bgImage: foodThumb2 },
      { label: "コスパ最強ディナー", restaurants: [r[5], r[3], r[4]], bgImage: foodThumb6 },
    ],
  },
];

const stacksT2 = [
  {
    genre: "冒険：ゼロ→プラス",
    color: "hsl(270,55%,50%)",
    darkColor: "hsl(270,55%,35%)",
    lightColors: ["hsl(270,55%,50%)", "hsl(270,45%,58%)", "hsl(270,35%,65%)"],
    icon: Compass,
    cards: [
      { label: "空の上のビストロ", restaurants: [r[1], r[3], r[5]], bgImage: foodThumb2 },
      { label: "地元民が通う名店", restaurants: [r[4], r[0], r[2]], bgImage: foodThumb5 },
      { label: "旅の始まりに一杯", restaurants: [r[5], r[2], r[0]], bgImage: foodThumb6 },
    ],
  },
  {
    genre: "今欲しい：マイナス→プラス",
    color: "hsl(25,90%,55%)",
    darkColor: "hsl(25,90%,40%)",
    lightColors: ["hsl(25,90%,55%)", "hsl(25,80%,62%)", "hsl(25,70%,68%)"],
    icon: Zap,
    cards: [
      { label: "充電スポット付き", restaurants: [r[2], r[4], r[0]], bgImage: foodThumb3 },
      { label: "待ち時間ゼロの店", restaurants: [r[0], r[5], r[1]], bgImage: foodThumb1 },
      { label: "静かに過ごせる店", restaurants: [r[3], r[1], r[4]], bgImage: foodThumb4 },
    ],
  },
  {
    genre: "コスパ：マイナス→プラス",
    color: "hsl(145,55%,40%)",
    darkColor: "hsl(145,55%,30%)",
    lightColors: ["hsl(145,55%,40%)", "hsl(145,45%,48%)", "hsl(145,38%,55%)"],
    icon: Wallet,
    cards: [
      { label: "800円以下ランチ", restaurants: [r[4], r[1], r[2]], bgImage: foodThumb5 },
      { label: "お得なセットメニュー", restaurants: [r[0], r[3], r[5]], bgImage: foodThumb1 },
      { label: "学生にオススメ", restaurants: [r[2], r[5], r[0]], bgImage: foodThumb3 },
    ],
  },
];

const stacksT3 = [
  {
    genre: "冒険：ゼロ→プラス",
    color: "hsl(270,55%,50%)",
    darkColor: "hsl(270,55%,35%)",
    lightColors: ["hsl(270,55%,50%)", "hsl(270,45%,58%)", "hsl(270,35%,65%)"],
    icon: Compass,
    cards: [
      { label: "海外気分を味わえる店", restaurants: [r[2], r[5], r[3]], bgImage: foodThumb3 },
      { label: "深夜でも入れるお店", restaurants: [r[5], r[0], r[1]], bgImage: foodThumb6 },
      { label: "インスタ映えグルメ", restaurants: [r[3], r[4], r[2]], bgImage: foodThumb4 },
    ],
  },
  {
    genre: "今欲しい：マイナス→プラス",
    color: "hsl(25,90%,55%)",
    darkColor: "hsl(25,90%,40%)",
    lightColors: ["hsl(25,90%,55%)", "hsl(25,80%,62%)", "hsl(25,70%,68%)"],
    icon: Zap,
    cards: [
      { label: "免税店の近くで食事", restaurants: [r[1], r[3], r[5]], bgImage: foodThumb2 },
      { label: "ゲート近くのお店", restaurants: [r[4], r[2], r[0]], bgImage: foodThumb5 },
      { label: "朝早くから開いてる店", restaurants: [r[0], r[1], r[3]], bgImage: foodThumb1 },
    ],
  },
  {
    genre: "コスパ：マイナス→プラス",
    color: "hsl(145,55%,40%)",
    darkColor: "hsl(145,55%,30%)",
    lightColors: ["hsl(145,55%,40%)", "hsl(145,45%,48%)", "hsl(145,38%,55%)"],
    icon: Wallet,
    cards: [
      { label: "外貨が使えるお店", restaurants: [r[5], r[2], r[4]], bgImage: foodThumb6 },
      { label: "ファミリー向けの店", restaurants: [r[3], r[0], r[1]], bgImage: foodThumb4 },
      { label: "お土産も買える店", restaurants: [r[1], r[4], r[5]], bgImage: foodThumb2 },
    ],
  },
];

// Map sub-location IDs to their stacks
stacksBySubLocation["haneda-t1"] = stacksT1;
stacksBySubLocation["haneda-t2"] = stacksT2;
stacksBySubLocation["haneda-t3"] = stacksT3;
// Default other sub-locations to T1 stacks for now
stacksBySubLocation["aomono-east"] = stacksT1;
stacksBySubLocation["aomono-west"] = stacksT2;
stacksBySubLocation["oimachi-east"] = stacksT1;
stacksBySubLocation["oimachi-west"] = stacksT2;
stacksBySubLocation["oimachi-izakaya"] = stacksT3;

const VisitorTab = () => {
  const [selectedArea, setSelectedArea] = useState("haneda");
  const [selectedSubLocation, setSelectedSubLocation] = useState("haneda-t1");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const currentSubLocations = areaSubLocations[selectedArea] || [];

  const handleAreaChange = (areaId: string) => {
    setSelectedArea(areaId);
    const subs = areaSubLocations[areaId];
    if (subs?.length) setSelectedSubLocation(subs[0].id);
  };

  return (
    <div className="flex flex-col min-h-[calc(100vh-60px)]">
      {/* ===== HERO HEADER with airport background ===== */}
      <section className="relative overflow-hidden px-4 md:px-12 lg:px-20 pt-6 pb-5">
        <div className="absolute inset-0">
          <img src={rankingHeroBg} alt="みんなのランキング" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/20 to-black/40" />
        </div>

        <div className="relative max-w-6xl mx-auto">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight leading-tight mb-3 text-white drop-shadow-lg">
            みんなの<span className="text-primary">ランキング</span>
          </h1>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex gap-1 bg-white/90 backdrop-blur-sm rounded-lg p-1 shadow-medium max-w-[200px]">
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

            {areas.map((area) => (
              <button
                key={area.id}
                onClick={() => handleAreaChange(area.id)}
                className={`whitespace-nowrap px-4 py-2 rounded-lg text-xs font-bold transition-all shrink-0 backdrop-blur-sm ${
                  selectedArea === area.id
                    ? "bg-secondary text-secondary-foreground shadow-medium"
                    : "bg-white/80 text-foreground hover:bg-white/90"
                }`}
              >
                {area.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ===== SUB-LOCATION IMAGE STRIP ===== */}
      <section className="relative overflow-hidden" style={{ height: 140 }}>
        <img src={hanedaT1} alt={selectedArea} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-black/40" />
        <div className="absolute inset-0 flex items-center px-4 md:px-12 lg:px-20">
          <div className="max-w-6xl mx-auto w-full flex flex-wrap items-center gap-3">
            {currentSubLocations.map((sub) => (
              <button
                key={sub.id}
                onClick={() => setSelectedSubLocation(sub.id)}
                className={`inline-flex items-center gap-2 backdrop-blur-sm rounded-lg px-4 py-2 transition-all cursor-pointer ${
                  selectedSubLocation === sub.id
                    ? "bg-white/95 shadow-medium ring-2 ring-primary/30"
                    : "bg-white/80 hover:bg-white/90 shadow-sm"
                }`}
              >
                <span className="text-xs font-black text-foreground">{sub.emoji} {sub.label}</span>
                <span className="text-[10px] text-muted-foreground">{sub.count}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ===== RANKING STACKS ===== */}
      <section className="flex-1 px-4 md:px-12 lg:px-20 py-5">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
            {(stacksBySubLocation[selectedSubLocation] || stacksT1).map((stack) => (
              <RankingStack
                key={`${selectedSubLocation}-${stack.genre}`}
                genre={stack.genre}
                color={stack.color}
                darkColor={stack.darkColor}
                lightColors={stack.lightColors}
                cards={stack.cards}
                icon={stack.icon}
                onRestaurantClick={(r) => setSelectedRestaurant(r)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ===== CREATOR STRIP ===== */}
      <CreatorStrip />

      {/* ===== RECOMMEND POPUP ===== */}
      <RecommendPopup />

      {/* ===== RESTAURANT DETAIL MODAL ===== */}
      <RestaurantDetailModal
        restaurant={selectedRestaurant}
        open={!!selectedRestaurant}
        onOpenChange={(open) => { if (!open) setSelectedRestaurant(null); }}
      />
    </div>
  );
};

export default VisitorTab;
