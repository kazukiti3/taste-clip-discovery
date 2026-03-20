import { Search, Compass, Zap, Wallet, DoorOpen } from "lucide-react";
import { useState } from "react";
import type { Restaurant, SeatStatus } from "@/components/RankingStack";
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

// ===== REAL RESTAURANT DATA BY LOCATION =====

// Haneda T1 restaurants
const t1 = [
  { id: 101, name: "カレーうどん専門店 cuud", image: foodThumb1, area: "T1 B1F", rating: 4.3, price: "¥1,000〜" },
  { id: 102, name: "焼肉 新宿幸永", image: foodThumb2, area: "T1 3F", rating: 4.5, price: "¥1,500〜" },
  { id: 103, name: "らーめん ずんどう屋", image: foodThumb3, area: "T1 B1F", rating: 4.2, price: "¥900〜" },
  { id: 104, name: "吉野家 羽田空港第1ターミナル店", image: foodThumb4, area: "T1 B1F", rating: 3.8, price: "¥500〜" },
  { id: 105, name: "てんや 羽田空港第1ターミナル店", image: foodThumb5, area: "T1 B1F", rating: 4.0, price: "¥600〜" },
  { id: 106, name: "リンガーハットプレミアム", image: foodThumb6, area: "T1 2F", rating: 4.1, price: "¥950〜" },
];

// Haneda T2 restaurants
const t2 = [
  { id: 201, name: "エアポートグリル＆バール", image: foodThumb2, area: "T2 3F", rating: 4.4, price: "¥1,300〜" },
  { id: 202, name: "ミセスイスタンブール", image: foodThumb3, area: "T2 3F", rating: 4.3, price: "¥1,200〜" },
  { id: 203, name: "餃子とタンメン 天", image: foodThumb1, area: "T2 B1F", rating: 4.1, price: "¥850〜" },
  { id: 204, name: "とんかつ和幸 羽田空港店", image: foodThumb4, area: "T2 3F", rating: 4.5, price: "¥1,200〜" },
  { id: 205, name: "沼津 魚がし鮨", image: foodThumb5, area: "T2 3F", rating: 4.6, price: "¥1,500〜" },
  { id: 206, name: "こめらく", image: foodThumb6, area: "T2 3F", rating: 4.2, price: "¥1,100〜" },
];

// Haneda T3 (International) restaurants
const t3 = [
  { id: 301, name: "人形町今半 羽田空港店", image: foodThumb4, area: "T3 4F", rating: 4.7, price: "¥2,500〜" },
  { id: 302, name: "お好み焼き 町や。", image: foodThumb2, area: "T3 4F", rating: 4.2, price: "¥1,000〜" },
  { id: 303, name: "せたが屋 羽田国際線店", image: foodThumb3, area: "T3 4F", rating: 4.4, price: "¥950〜" },
  { id: 304, name: "吉野家 羽田空港国際線店", image: foodThumb1, area: "T3 4F", rating: 3.9, price: "¥500〜" },
  { id: 305, name: "モスカフェ 羽田空港国際線店", image: foodThumb5, area: "T3 4F", rating: 4.0, price: "¥700〜" },
  { id: 306, name: "タリーズコーヒー 羽田空港国際線店", image: foodThumb6, area: "T3 4F", rating: 3.8, price: "¥500〜" },
];

// Aomono-yokocho restaurants
const aomonoEast = [
  { id: 401, name: "まこと家", image: foodThumb1, area: "青物横丁 東口", rating: 4.3, price: "¥900〜" },
  { id: 402, name: "なぎちゃんラーメン 青物横丁店", image: foodThumb2, area: "青物横丁 東口", rating: 4.1, price: "¥950〜" },
  { id: 403, name: "餃子酒場 青物横丁店", image: foodThumb3, area: "青物横丁 東口", rating: 4.2, price: "¥600〜" },
  { id: 404, name: "やきとり家 すみれ 青物横丁店", image: foodThumb4, area: "青物横丁 東口", rating: 4.0, price: "¥800〜" },
  { id: 405, name: "松屋 青物横丁店", image: foodThumb5, area: "青物横丁 東口", rating: 3.7, price: "¥500〜" },
  { id: 406, name: "日高屋 青物横丁店", image: foodThumb6, area: "青物横丁 東口", rating: 3.8, price: "¥550〜" },
];

const aomonoWest = [
  { id: 411, name: "カフェ・ド・クリエ 青物横丁店", image: foodThumb3, area: "青物横丁 西口", rating: 3.9, price: "¥500〜" },
  { id: 412, name: "CoCo壱番屋 青物横丁駅前店", image: foodThumb1, area: "青物横丁 西口", rating: 3.8, price: "¥750〜" },
  { id: 413, name: "鳥貴族 青物横丁店", image: foodThumb2, area: "青物横丁 西口", rating: 4.0, price: "¥700〜" },
  { id: 414, name: "サイゼリヤ 青物横丁店", image: foodThumb4, area: "青物横丁 西口", rating: 3.7, price: "¥500〜" },
  { id: 415, name: "すき家 青物横丁店", image: foodThumb5, area: "青物横丁 西口", rating: 3.6, price: "¥450〜" },
  { id: 416, name: "ガスト 南品川店", image: foodThumb6, area: "青物横丁 西口", rating: 3.7, price: "¥600〜" },
];

// Oimachi restaurants
const oimachiEast = [
  { id: 501, name: "魚箱 大井町店", image: foodThumb4, area: "大井町 東口", rating: 4.5, price: "¥1,200〜" },
  { id: 502, name: "土間土間 大井町店", image: foodThumb2, area: "大井町 東口", rating: 4.0, price: "¥900〜" },
  { id: 503, name: "大井町バル横丁", image: foodThumb3, area: "大井町 東口", rating: 4.3, price: "¥800〜" },
  { id: 504, name: "かつや 大井町店", image: foodThumb1, area: "大井町 東口", rating: 3.9, price: "¥600〜" },
  { id: 505, name: "丸亀製麺 大井町店", image: foodThumb5, area: "大井町 東口", rating: 4.0, price: "¥500〜" },
  { id: 506, name: "天下一品 大井町店", image: foodThumb6, area: "大井町 東口", rating: 4.1, price: "¥850〜" },
];

const oimachiWest = [
  { id: 511, name: "スターバックス 大井町店", image: foodThumb5, area: "大井町 西口", rating: 3.9, price: "¥500〜" },
  { id: 512, name: "ジョナサン 大井町店", image: foodThumb1, area: "大井町 西口", rating: 3.8, price: "¥700〜" },
  { id: 513, name: "びっくりドンキー 大井町店", image: foodThumb2, area: "大井町 西口", rating: 4.0, price: "¥900〜" },
  { id: 514, name: "バーミヤン 大井町店", image: foodThumb3, area: "大井町 西口", rating: 3.7, price: "¥650〜" },
  { id: 515, name: "マクドナルド 大井町店", image: foodThumb4, area: "大井町 西口", rating: 3.5, price: "¥400〜" },
  { id: 516, name: "ドトールコーヒー 大井町店", image: foodThumb6, area: "大井町 西口", rating: 3.8, price: "¥400〜" },
];

const oimachiIzakaya = [
  { id: 521, name: "鳥貴族 大井町店", image: foodThumb2, area: "大井町 居酒屋街", rating: 4.0, price: "¥700〜" },
  { id: 522, name: "串カツ田中 大井町店", image: foodThumb3, area: "大井町 居酒屋街", rating: 4.2, price: "¥800〜" },
  { id: 523, name: "養老乃瀧 大井町店", image: foodThumb1, area: "大井町 居酒屋街", rating: 3.8, price: "¥600〜" },
  { id: 524, name: "やきとん酒場 大井町店", image: foodThumb4, area: "大井町 居酒屋街", rating: 4.3, price: "¥700〜" },
  { id: 525, name: "金の蔵 大井町店", image: foodThumb5, area: "大井町 居酒屋街", rating: 3.7, price: "¥500〜" },
  { id: 526, name: "三代目鳥メロ 大井町店", image: foodThumb6, area: "大井町 居酒屋街", rating: 3.9, price: "¥650〜" },
];

// ===== RANKING STACKS WITH REAL DATA =====

const stacksBySubLocation: Record<string, any[]> = {};

// Generate random seat statuses for vacancy display
const randomSeats = (): SeatStatus[] => {
  const count = 4 + Math.floor(Math.random() * 5); // 4-8 seats
  return Array.from({ length: count }, () => {
    const r = Math.random();
    return r < 0.35 ? "available" : r < 0.6 ? "reserved" : "occupied";
  });
};

const withSeats = (r: Restaurant): Restaurant => ({ ...r, seats: randomSeats() });

const makeStacks = (r: typeof t1) => [
  {
    genre: "今すぐ入れるお店",
    color: "hsl(200,70%,45%)",
    darkColor: "hsl(200,70%,30%)",
    lightColors: ["hsl(200,70%,45%)", "hsl(200,60%,52%)", "hsl(200,50%,60%)"],
    icon: DoorOpen,
    cards: [
      { label: "今すぐ空席あり", restaurants: [withSeats(r[0]), withSeats(r[2]), withSeats(r[4])], bgImage: hanedaT1 },
      { label: "まもなく空く予定", restaurants: [withSeats(r[1]), withSeats(r[3]), withSeats(r[5])], bgImage: foodThumb2 },
      { label: "穴場のお店", restaurants: [withSeats(r[3]), withSeats(r[0]), withSeats(r[5])], bgImage: foodThumb6 },
    ],
  },
  {
    genre: "冒険：ゼロ→プラス",
    color: "hsl(270,55%,50%)",
    darkColor: "hsl(270,55%,35%)",
    lightColors: ["hsl(270,55%,50%)", "hsl(270,45%,58%)", "hsl(270,35%,65%)"],
    icon: Compass,
    cards: [
      { label: "現役CAが選ぶお店", restaurants: [r[3], r[0], r[5]], bgImage: foodThumb4 },
      { label: "地元民が通う名店", restaurants: [r[0], r[2], r[4]], bgImage: foodThumb1 },
      { label: "初めての人へ", restaurants: [r[2], r[1], r[3]], bgImage: foodThumb3 },
    ],
  },
  {
    genre: "今欲しい：マイナス→プラス",
    color: "hsl(25,90%,55%)",
    darkColor: "hsl(25,90%,40%)",
    lightColors: ["hsl(25,90%,55%)", "hsl(25,80%,62%)", "hsl(25,70%,68%)"],
    icon: Zap,
    cards: [
      { label: "すぐ入れるお店", restaurants: [r[0], r[2], r[4]], bgImage: foodThumb2 },
      { label: "一人でも入りやすい", restaurants: [r[1], r[4], r[2]], bgImage: foodThumb5 },
      { label: "Wi-Fi・電源あり", restaurants: [r[2], r[0], r[5]], bgImage: foodThumb6 },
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
      { label: "ワンコインランチ", restaurants: [r[3], r[1], r[0]], bgImage: foodThumb2 },
      { label: "コスパ最強ディナー", restaurants: [r[5], r[3], r[4]], bgImage: foodThumb6 },
    ],
  },
];

stacksBySubLocation["haneda-t1"] = makeStacks(t1);
stacksBySubLocation["haneda-t2"] = makeStacks(t2);
stacksBySubLocation["haneda-t3"] = makeStacks(t3);
stacksBySubLocation["aomono-east"] = makeStacks(aomonoEast);
stacksBySubLocation["aomono-west"] = makeStacks(aomonoWest);
stacksBySubLocation["oimachi-east"] = makeStacks(oimachiEast);
stacksBySubLocation["oimachi-west"] = makeStacks(oimachiWest);
stacksBySubLocation["oimachi-izakaya"] = makeStacks(oimachiIzakaya);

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
        <div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(135deg, hsl(35, 95%, 55%) 0%, hsl(40, 100%, 60%) 30%, hsl(45, 100%, 65%) 60%, hsl(38, 90%, 52%) 100%)",
          }}
        />

        <div className="relative max-w-6xl mx-auto">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight leading-tight mb-3 text-white drop-shadow-lg">
            みんなの<span className="text-accent">ランキング</span>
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-start">
            {(stacksBySubLocation[selectedSubLocation] || makeStacks(t1)).map((stack) => (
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
