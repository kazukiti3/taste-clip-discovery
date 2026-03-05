import { Search, MapPin, Plug, Armchair, Plane, Luggage, Clock, Star, ChevronRight, Utensils, Coffee, Beer, Wine, Flame, Eye, Sparkles, Moon, Wifi, Baby, Dog, CreditCard, Users, Zap } from "lucide-react";
import { useState } from "react";

import foodThumb1 from "@/assets/food-thumb-1.jpg";
import foodThumb2 from "@/assets/food-thumb-2.jpg";
import foodThumb3 from "@/assets/food-thumb-3.jpg";
import foodThumb4 from "@/assets/food-thumb-4.jpg";
import foodThumb5 from "@/assets/food-thumb-5.jpg";
import foodThumb6 from "@/assets/food-thumb-6.jpg";
import RankingCarousel from "@/components/RankingCarousel";
import AreaMap from "@/components/AreaMap";

const areas = [
  { id: "haneda", label: "羽田空港", active: true },
  { id: "aomono", label: "青物横丁", active: false },
  { id: "oimachi", label: "大井町", active: false },
  { id: "oimachi-izakaya", label: "大井町横丁", active: false },
];

const restaurants = [
  {
    id: 1, name: "空港食堂 天空", image: foodThumb1, area: "第1ターミナル 3F",
    distance: "徒歩2分", tags: ["和食", "定食"], rating: 4.5, reviews: 128,
    features: ["plug", "spacious", "runway", "suitcase"],
    description: "滑走路を眺めながら楽しめる本格和食。到着後のランチに最適。",
    price: "¥1,200〜", hasVideo: true, lat: 35.5505, lng: 139.7810,
  },
  {
    id: 2, name: "麺屋 翔", image: foodThumb2, area: "第2ターミナル B1F",
    distance: "徒歩5分", tags: ["ラーメン", "つけ麺"], rating: 4.3, reviews: 256,
    features: ["suitcase", "nearby"],
    description: "濃厚豚骨スープが自慢の人気ラーメン店。回転が速く待ち時間少なめ。",
    price: "¥950〜", hasVideo: true, lat: 35.5490, lng: 139.7785,
  },
  {
    id: 3, name: "カフェ＆バー HANEDA", image: foodThumb3, area: "国際線ターミナル 4F",
    distance: "徒歩3分", tags: ["カフェ", "スイーツ"], rating: 4.7, reviews: 89,
    features: ["plug", "spacious", "runway"],
    description: "抹茶ラテとパンケーキが人気。搭乗前のゆったりした時間に。",
    price: "¥800〜", hasVideo: false, lat: 35.5480, lng: 139.7770,
  },
  {
    id: 4, name: "寿司処 羽田鮨", image: foodThumb4, area: "第1ターミナル 4F",
    distance: "徒歩4分", tags: ["寿司", "海鮮"], rating: 4.8, reviews: 342,
    features: ["spacious"],
    description: "築地直送のネタを使った本格江戸前寿司。ランチセットがお得。",
    price: "¥2,500〜", hasVideo: true, lat: 35.5500, lng: 139.7820,
  },
  {
    id: 5, name: "天丼 金子半之助", image: foodThumb5, area: "第2ターミナル 3F",
    distance: "徒歩3分", tags: ["天ぷら", "丼"], rating: 4.6, reviews: 198,
    features: ["suitcase", "nearby"],
    description: "サクサクの天丼が大人気。行列必至の名店が空港にも。",
    price: "¥1,100〜", hasVideo: true, lat: 35.5495, lng: 139.7795,
  },
  {
    id: 6, name: "炭火焼肉 空", image: foodThumb6, area: "国際線ターミナル 3F",
    distance: "徒歩6分", tags: ["焼肉", "肉料理"], rating: 4.4, reviews: 167,
    features: ["spacious", "runway"],
    description: "A5ランク和牛を空港で堪能。出発前の贅沢ランチにぴったり。",
    price: "¥3,000〜", hasVideo: false, lat: 35.5485, lng: 139.7805,
  },
];

const featureIcons: Record<string, { icon: typeof Plug; label: string }> = {
  plug: { icon: Plug, label: "電源あり" },
  spacious: { icon: Armchair, label: "広々席" },
  runway: { icon: Plane, label: "滑走路ビュー" },
  suitcase: { icon: Luggage, label: "荷物OK" },
  nearby: { icon: MapPin, label: "すぐ近く" },
};

const rankingGroups = [
  {
    title: "🔥 いま人気のお店",
    restaurants: [restaurants[3], restaurants[4], restaurants[1]],
  },
  {
    title: "⭐ 空港スタッフおすすめ",
    restaurants: [restaurants[3], restaurants[0], restaurants[5]],
  },
  {
    title: "🟢 今すぐ入れるお店",
    restaurants: [restaurants[2], restaurants[1], restaurants[4]],
  },
];

// Quick access buttons below ranking
const quickButtons = [
  { icon: Zap, label: "いますぐ入れるお店", section: "section-available" },
  { icon: Plug, label: "電源があるお店", section: "section-power" },
  { icon: Plane, label: "滑走路ビューのお店", section: "section-view" },
  { icon: Armchair, label: "広々席のお店", section: "section-spacious" },
];

const campaigns = [
  { title: "🌸 春の新生活キャンペーン", desc: "新しい門出を美味しい食事で祝おう", color: "bg-pink-50 border-pink-200" },
  { title: "✈️ 羽田空港グルメガイド", desc: "空港スタッフ100人に聞いたベスト10", color: "bg-blue-50 border-blue-200" },
  { title: "🏮 大井町横丁特集", desc: "サラリーマンの聖地を動画で巡る", color: "bg-amber-50 border-amber-200" },
  { title: "🆕 新規オープンのお店", desc: "今月オープンした注目店をチェック", color: "bg-green-50 border-green-200" },
];

const genres = [
  { icon: Beer, label: "居酒屋", count: 24 },
  { icon: Utensils, label: "ラーメン", count: 18 },
  { icon: Coffee, label: "カフェ", count: 15 },
  { icon: Wine, label: "バー", count: 12 },
  { icon: Flame, label: "焼肉", count: 9 },
  { icon: Utensils, label: "寿司", count: 14 },
  { icon: Utensils, label: "定食", count: 11 },
  { icon: Utensils, label: "カレー", count: 8 },
];

const featureFilters = [
  { icon: Plug, label: "電源あり" },
  { icon: Users, label: "空いてる" },
  { icon: Eye, label: "眺めが良い" },
  { icon: Moon, label: "深夜営業" },
  { icon: Wifi, label: "Wi-Fi" },
  { icon: CreditCard, label: "カード可" },
  { icon: Baby, label: "子連れOK" },
  { icon: Dog, label: "ペットOK" },
];

const smoothScroll = (id: string) => {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
};

const VisitorTab = () => {
  const [selectedArea, setSelectedArea] = useState("haneda");
  const [searchQuery, setSearchQuery] = useState("");

  const mapRestaurants = restaurants.map((r) => ({
    id: r.id,
    name: r.name,
    area: r.area,
    lat: r.lat,
    lng: r.lng,
  }));

  return (
    <div>
      {/* ===== HERO + SEARCH + AREA ===== */}
      <section className="section-primary px-4 md:px-12 lg:px-20 pt-6 pb-4">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-tight mb-4">
            食べる前に、<br className="sm:hidden" /><span className="text-accent">味わえ</span>
          </h1>

          {/* Search + Area buttons row */}
          <div className="flex flex-col sm:flex-row gap-2 mb-2">
            {/* Search */}
            <div className="flex gap-2 bg-card rounded-xl p-1.5 shadow-medium flex-1 max-w-md">
              <div className="flex-1 flex items-center gap-2 px-3">
                <Search className="w-4 h-4 text-muted-foreground shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="料理名、お店で検索..."
                  className="w-full bg-transparent text-sm py-2 outline-none placeholder:text-muted-foreground text-foreground"
                />
              </div>
              <button className="bg-secondary text-secondary-foreground px-5 py-2 rounded-lg text-xs font-bold hover:opacity-90 transition-opacity">
                検索
              </button>
            </div>

            {/* Area buttons */}
            <div className="flex gap-1.5 items-center overflow-x-auto scrollbar-hide">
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
        </div>
      </section>

      {/* ===== MAIN 2-COLUMN: Ranking + Map ===== */}
      <section className="px-4 md:px-12 lg:px-20 py-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4" style={{ minHeight: "380px" }}>
            {/* LEFT: Ranking carousel + Quick buttons */}
            <div className="flex flex-col gap-3">
              <div className="flex-1">
                <RankingCarousel groups={rankingGroups} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                {quickButtons.map(({ icon: Icon, label, section }) => (
                  <button
                    key={label}
                    onClick={() => smoothScroll(section)}
                    className="flex items-center gap-2 bg-secondary text-secondary-foreground px-4 py-3 rounded-xl text-xs font-bold hover:opacity-90 transition-all active:scale-95"
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* RIGHT: Map */}
            <div className="rounded-xl overflow-hidden shadow-soft border border-border min-h-[300px] lg:min-h-0">
              <AreaMap areaId={selectedArea} restaurants={mapRestaurants} />
            </div>
          </div>
        </div>
      </section>

      {/* ===== CAMPAIGNS ===== */}
      <section id="section-campaign" className="px-4 md:px-12 lg:px-20 py-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-lg md:text-xl font-black mb-3">📣 特集・キャンペーン</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {campaigns.map((c) => (
              <div
                key={c.title}
                className={`rounded-xl border-2 p-3 cursor-pointer hover:shadow-medium transition-all hover:-translate-y-0.5 ${c.color}`}
              >
                <h3 className="text-xs font-bold mb-0.5">{c.title}</h3>
                <p className="text-[10px] text-muted-foreground">{c.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== GENRE + FEATURES ===== */}
      <section id="section-genre" className="px-4 md:px-12 lg:px-20 py-6 section-warm">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-lg md:text-xl font-black mb-2">🍽 ジャンルで探す</h2>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 mb-6">
            {genres.map(({ icon: Icon, label, count }) => (
              <button
                key={label}
                className="flex flex-col items-center gap-1 p-2.5 bg-card rounded-xl shadow-soft hover:shadow-medium hover:-translate-y-0.5 transition-all cursor-pointer active:scale-95"
              >
                <div className="w-9 h-9 rounded-lg bg-primary/20 flex items-center justify-center">
                  <Icon className="w-4 h-4 text-foreground" />
                </div>
                <span className="text-[10px] font-bold">{label}</span>
                <span className="text-[9px] text-muted-foreground">{count}件</span>
              </button>
            ))}
          </div>

          <h2 className="text-lg md:text-xl font-black mb-2">✨ こだわりで探す</h2>
          <div className="flex flex-wrap gap-2">
            {featureFilters.map(({ icon: Icon, label }) => (
              <button
                key={label}
                className="flex items-center gap-1.5 px-3 py-2 bg-card rounded-full shadow-soft hover:shadow-medium hover:bg-primary/10 transition-all text-xs font-semibold active:scale-95"
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ===== ALL RESTAURANTS ===== */}
      <section className="px-4 md:px-12 lg:px-20 py-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg md:text-xl font-black">すべてのお店</h2>
            <button className="text-xs font-bold text-accent flex items-center gap-0.5 hover:underline">
              すべて見る <ChevronRight className="w-3 h-3" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {restaurants.map((r) => (
              <div
                key={r.id}
                className="bg-card rounded-xl overflow-hidden shadow-soft hover:shadow-medium transition-all duration-300 hover:-translate-y-0.5 cursor-pointer group"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <img src={r.image} alt={r.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  {r.hasVideo && (
                    <span className="absolute top-2 left-2 text-[10px] px-2 py-0.5 rounded-full bg-accent text-accent-foreground font-bold">
                      🎬 動画あり
                    </span>
                  )}
                  <span className="absolute bottom-2 right-2 text-xs bg-secondary/90 backdrop-blur-sm px-2 py-0.5 rounded-full text-secondary-foreground font-bold">
                    {r.price}
                  </span>
                </div>
                <div className="p-3">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className="text-sm font-bold leading-tight">{r.name}</h3>
                    <div className="flex items-center gap-0.5 shrink-0">
                      <Star className="w-3 h-3 text-primary fill-primary" />
                      <span className="text-xs font-bold">{r.rating}</span>
                      <span className="text-[10px] text-muted-foreground">({r.reviews})</span>
                    </div>
                  </div>
                  <p className="text-[10px] text-muted-foreground mb-2 line-clamp-2">{r.description}</p>
                  <div className="flex flex-wrap gap-1 mb-2">
                    {r.features.map((f) => {
                      const feat = featureIcons[f];
                      if (!feat) return null;
                      const FIcon = feat.icon;
                      return (
                        <span key={f} className="inline-flex items-center gap-0.5 text-[9px] bg-muted px-1.5 py-0.5 rounded-full font-medium text-muted-foreground">
                          <FIcon className="w-2.5 h-2.5" /> {feat.label}
                        </span>
                      );
                    })}
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-0.5"><MapPin className="w-2.5 h-2.5" /> {r.area}</span>
                    <span className="flex items-center gap-0.5"><Clock className="w-2.5 h-2.5" /> {r.distance}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default VisitorTab;
