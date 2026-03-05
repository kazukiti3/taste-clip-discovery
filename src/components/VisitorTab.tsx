import { Search, MapPin, Plug, Armchair, Plane, Luggage, Clock, TrendingUp, Star, ChevronRight, Utensils, Coffee, Beer, Wine, Flame, Eye, Sparkles, Moon, Wifi, Baby, Dog, CreditCard, Users, Map, Award, Zap, BookOpen, UtensilsCrossed, ShoppingBag, Heart, Navigation } from "lucide-react";
import { useState, useRef } from "react";

import foodThumb1 from "@/assets/food-thumb-1.jpg";
import foodThumb2 from "@/assets/food-thumb-2.jpg";
import foodThumb3 from "@/assets/food-thumb-3.jpg";
import foodThumb4 from "@/assets/food-thumb-4.jpg";
import foodThumb5 from "@/assets/food-thumb-5.jpg";
import foodThumb6 from "@/assets/food-thumb-6.jpg";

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
    price: "¥1,200〜", hasVideo: true,
  },
  {
    id: 2, name: "麺屋 翔", image: foodThumb2, area: "第2ターミナル B1F",
    distance: "徒歩5分", tags: ["ラーメン", "つけ麺"], rating: 4.3, reviews: 256,
    features: ["suitcase", "nearby"],
    description: "濃厚豚骨スープが自慢の人気ラーメン店。回転が速く待ち時間少なめ。",
    price: "¥950〜", hasVideo: true,
  },
  {
    id: 3, name: "カフェ＆バー HANEDA", image: foodThumb3, area: "国際線ターミナル 4F",
    distance: "徒歩3分", tags: ["カフェ", "スイーツ"], rating: 4.7, reviews: 89,
    features: ["plug", "spacious", "runway"],
    description: "抹茶ラテとパンケーキが人気。搭乗前のゆったりした時間に。",
    price: "¥800〜", hasVideo: false,
  },
  {
    id: 4, name: "寿司処 羽田鮨", image: foodThumb4, area: "第1ターミナル 4F",
    distance: "徒歩4分", tags: ["寿司", "海鮮"], rating: 4.8, reviews: 342,
    features: ["spacious"],
    description: "築地直送のネタを使った本格江戸前寿司。ランチセットがお得。",
    price: "¥2,500〜", hasVideo: true,
  },
  {
    id: 5, name: "天丼 金子半之助", image: foodThumb5, area: "第2ターミナル 3F",
    distance: "徒歩3分", tags: ["天ぷら", "丼"], rating: 4.6, reviews: 198,
    features: ["suitcase", "nearby"],
    description: "サクサクの天丼が大人気。行列必至の名店が空港にも。",
    price: "¥1,100〜", hasVideo: true,
  },
  {
    id: 6, name: "炭火焼肉 空", image: foodThumb6, area: "国際線ターミナル 3F",
    distance: "徒歩6分", tags: ["焼肉", "肉料理"], rating: 4.4, reviews: 167,
    features: ["spacious", "runway"],
    description: "A5ランク和牛を空港で堪能。出発前の贅沢ランチにぴったり。",
    price: "¥3,000〜", hasVideo: false,
  },
];

const featureIcons: Record<string, { icon: typeof Plug; label: string }> = {
  plug: { icon: Plug, label: "電源あり" },
  spacious: { icon: Armchair, label: "広々席" },
  runway: { icon: Plane, label: "滑走路ビュー" },
  suitcase: { icon: Luggage, label: "荷物OK" },
  nearby: { icon: MapPin, label: "すぐ近く" },
};

const rankingSections = [
  { title: "🟢 今すぐ入れるお店", emoji: "🟢", restaurants: ["カフェ＆バー HANEDA", "麺屋 翔", "天丼 金子半之助", "空港食堂 天空"] },
  { title: "⭐ 空港スタッフおすすめ", emoji: "⭐", restaurants: ["寿司処 羽田鮨", "空港食堂 天空", "炭火焼肉 空", "カフェ＆バー HANEDA"] },
  { title: "🔌 電源が使えるお店", emoji: "🔌", restaurants: ["カフェ＆バー HANEDA", "空港食堂 天空"] },
  { title: "🔥 みんなが選ぶ美味しいお店", emoji: "🔥", restaurants: ["寿司処 羽田鮨", "天丼 金子半之助", "麺屋 翔", "炭火焼肉 空", "空港食堂 天空"] },
];

const campaigns = [
  { title: "🌸 春の新生活キャンペーン", desc: "新しい門出を美味しい食事で祝おう", color: "bg-pink-50 border-pink-200" },
  { title: "✈️ 羽田空港グルメガイド", desc: "空港スタッフ100人に聞いたベスト10", color: "bg-blue-50 border-blue-200" },
  { title: "🏮 大井町横丁特集", desc: "サラリーマンの聖地を動画で巡る", color: "bg-amber-50 border-amber-200" },
  { title: "🆕 新規オープンのお店", desc: "今月オープンした注目店をチェック", color: "bg-green-50 border-green-200" },
];

// Denmoku-style menu buttons — DAM karaoke remote inspired
const denmokuButtons = [
  { icon: TrendingUp, label: "ランキング", color: "bg-accent text-accent-foreground", target: "section-ranking" },
  { icon: Zap, label: "今すぐ入れる", color: "bg-success text-success-foreground", target: "section-ranking" },
  { icon: Map, label: "マップで探す", color: "bg-secondary text-secondary-foreground", target: "section-recommend" },
  { icon: Plug, label: "電源あり", color: "bg-warm-red text-warm-red-foreground", target: "section-ranking" },
  { icon: Plane, label: "滑走路ビュー", color: "bg-primary text-primary-foreground", target: "section-recommend" },
  { icon: Award, label: "スタッフ推し", color: "bg-accent text-accent-foreground", target: "section-ranking" },
  { icon: Armchair, label: "広々席", color: "bg-success text-success-foreground", target: "section-recommend" },
  { icon: Luggage, label: "荷物OK", color: "bg-secondary text-secondary-foreground", target: "section-recommend" },
  { icon: Beer, label: "居酒屋", color: "bg-warm-red text-warm-red-foreground", target: "section-genre" },
  { icon: UtensilsCrossed, label: "ラーメン", color: "bg-primary text-primary-foreground", target: "section-genre" },
  { icon: Coffee, label: "カフェ", color: "bg-accent text-accent-foreground", target: "section-genre" },
  { icon: Flame, label: "焼肉", color: "bg-success text-success-foreground", target: "section-genre" },
  { icon: BookOpen, label: "特集記事", color: "bg-secondary text-secondary-foreground", target: "section-campaign" },
  { icon: Sparkles, label: "新規オープン", color: "bg-warm-red text-warm-red-foreground", target: "section-campaign" },
  { icon: Heart, label: "お気に入り", color: "bg-primary text-primary-foreground", target: "section-recommend" },
  { icon: Navigation, label: "近くのお店", color: "bg-accent text-accent-foreground", target: "section-recommend" },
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

  return (
    <div>
      {/* ===== FIRST VIEW: Hero + Denmoku + Quick Info ===== */}
      <section className="section-primary px-4 md:px-12 lg:px-20 pt-6 pb-4">
        <div className="max-w-6xl mx-auto">
          {/* Compact header row */}
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-xs font-bold opacity-60">📍 羽田空港エリア</p>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight leading-tight">
                着いたら、<span className="text-accent">何食べる？</span>
              </h1>
            </div>
            {/* Area selector */}
            <div className="hidden sm:flex gap-1.5">
              {areas.map((area) => (
                <button
                  key={area.id}
                  onClick={() => area.active && setSelectedArea(area.id)}
                  className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                    selectedArea === area.id
                      ? "bg-secondary text-secondary-foreground shadow-medium"
                      : area.active
                      ? "bg-card/80 text-foreground hover:bg-card"
                      : "bg-card/40 text-foreground/40 cursor-not-allowed"
                  }`}
                >
                  {area.label}
                  {!area.active && <span className="ml-0.5 text-[9px]">準備中</span>}
                </button>
              ))}
            </div>
          </div>

          {/* Search bar — compact */}
          <div className="flex gap-2 bg-card rounded-xl p-1.5 shadow-medium mb-4 max-w-2xl">
            <div className="flex-1 flex items-center gap-2 px-3">
              <Search className="w-4 h-4 text-muted-foreground shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="料理名、お店、エリアで検索..."
                className="w-full bg-transparent text-sm py-2 outline-none placeholder:text-muted-foreground text-foreground"
              />
            </div>
            <button className="bg-secondary text-secondary-foreground px-5 py-2 rounded-lg text-xs font-bold hover:opacity-90 transition-opacity">
              検索
            </button>
          </div>

          {/* Mobile area selector */}
          <div className="flex sm:hidden gap-1.5 overflow-x-auto scrollbar-hide mb-4">
            {areas.map((area) => (
              <button
                key={area.id}
                onClick={() => area.active && setSelectedArea(area.id)}
                className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-bold transition-all shrink-0 ${
                  selectedArea === area.id
                    ? "bg-secondary text-secondary-foreground"
                    : area.active
                    ? "bg-card/80 text-foreground"
                    : "bg-card/40 text-foreground/40 cursor-not-allowed"
                }`}
              >
                {area.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ===== DENMOKU GRID — DAM style colorful button grid ===== */}
      <section className="px-4 md:px-12 lg:px-20 py-4 bg-card border-b border-border">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
            {denmokuButtons.map(({ icon: Icon, label, color, target }) => (
              <button
                key={label}
                onClick={() => smoothScroll(target)}
                className={`${color} flex flex-col items-center justify-center gap-1 p-2.5 sm:p-3 rounded-xl font-bold shadow-soft hover:shadow-medium transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer`}
              >
                <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                <span className="text-[10px] sm:text-xs leading-tight text-center">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ===== QUICK PICKS — top 3 horizontal cards visible without scroll ===== */}
      <section id="section-recommend" className="px-4 md:px-12 lg:px-20 py-5">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg md:text-xl font-black">⚡ いま人気のお店</h2>
            <button className="text-xs font-bold text-accent flex items-center gap-0.5 hover:underline">
              すべて見る <ChevronRight className="w-3 h-3" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {restaurants.slice(0, 3).map((r, i) => (
              <div
                key={r.id}
                className="bg-card rounded-xl overflow-hidden shadow-soft hover:shadow-medium transition-all cursor-pointer group flex sm:flex-col"
              >
                {/* Image */}
                <div className="relative w-28 sm:w-full aspect-square sm:aspect-[16/10] overflow-hidden shrink-0">
                  <img src={r.image} alt={r.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <span className="absolute top-1.5 left-1.5 w-6 h-6 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center text-[10px] font-black">
                    {i + 1}
                  </span>
                  {r.hasVideo && (
                    <span className="absolute bottom-1.5 left-1.5 text-[9px] px-2 py-0.5 rounded-full bg-accent text-accent-foreground font-bold">
                      🎬 動画
                    </span>
                  )}
                </div>
                {/* Info */}
                <div className="p-3 flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-1 mb-1">
                    <h3 className="text-sm font-bold leading-tight truncate">{r.name}</h3>
                    <div className="flex items-center gap-0.5 shrink-0">
                      <Star className="w-3 h-3 text-primary fill-primary" />
                      <span className="text-xs font-bold">{r.rating}</span>
                    </div>
                  </div>
                  <p className="text-[10px] text-muted-foreground mb-2">{r.area} · {r.distance} · {r.price}</p>
                  {/* Feature icons row */}
                  <div className="flex flex-wrap gap-1">
                    {r.features.map((f) => {
                      const feat = featureIcons[f];
                      if (!feat) return null;
                      const FIcon = feat.icon;
                      return (
                        <span key={f} className="inline-flex items-center gap-0.5 text-[9px] bg-muted px-1.5 py-0.5 rounded-full font-medium text-muted-foreground">
                          <FIcon className="w-2.5 h-2.5" />
                          {feat.label}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== RANKINGS (horizontal scroll) ===== */}
      <section id="section-ranking" className="py-6">
        {rankingSections.map((section) => (
          <div key={section.title} className="mb-6">
            <div className="px-4 md:px-12 lg:px-20 flex items-center justify-between mb-3">
              <h3 className="text-base md:text-lg font-black">{section.title}</h3>
              <button className="text-xs font-bold text-accent flex items-center gap-0.5 hover:underline">
                もっと見る <ChevronRight className="w-3 h-3" />
              </button>
            </div>
            <div className="flex gap-3 overflow-x-auto scrollbar-hide px-4 md:px-12 lg:px-20 pb-2">
              {section.restaurants.map((name, i) => {
                const r = restaurants.find((rest) => rest.name === name);
                if (!r) return null;
                return (
                  <div
                    key={name}
                    className="min-w-[220px] max-w-[220px] bg-card rounded-xl overflow-hidden shadow-soft hover:shadow-medium transition-all cursor-pointer shrink-0 group"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden">
                      <img src={r.image} alt={r.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      <span className="absolute top-2 left-2 w-6 h-6 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center text-[10px] font-black">
                        {i + 1}
                      </span>
                    </div>
                    <div className="p-2.5">
                      <h4 className="text-xs font-bold truncate">{r.name}</h4>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{r.area} · {r.distance}</p>
                      <div className="flex items-center gap-1 mt-1">
                        <Star className="w-3 h-3 text-primary fill-primary" />
                        <span className="text-xs font-bold">{r.rating}</span>
                        <span className="text-[10px] text-muted-foreground ml-1">{r.price}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </section>

      {/* ===== CAMPAIGNS ===== */}
      <section id="section-campaign" className="px-4 md:px-12 lg:px-20 py-8 section-warm">
        <h2 className="text-xl md:text-2xl font-black mb-4">📣 特集・キャンペーン</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {campaigns.map((c) => (
            <div
              key={c.title}
              className={`rounded-xl border-2 p-4 cursor-pointer hover:shadow-medium transition-all hover:-translate-y-1 ${c.color}`}
            >
              <h3 className="text-sm font-bold mb-1">{c.title}</h3>
              <p className="text-[11px] text-muted-foreground">{c.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ===== GENRE BROWSING ===== */}
      <section id="section-genre" className="px-4 md:px-12 lg:px-20 py-8">
        <h2 className="text-xl md:text-2xl font-black mb-2">🍽 ジャンルで探す</h2>
        <p className="text-xs text-muted-foreground mb-4">食べたいジャンルをタップ</p>
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 mb-8">
          {genres.map(({ icon: Icon, label, count }) => (
            <button
              key={label}
              className="flex flex-col items-center gap-1.5 p-3 bg-card rounded-xl shadow-soft hover:shadow-medium hover:-translate-y-1 transition-all cursor-pointer active:scale-95"
            >
              <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                <Icon className="w-5 h-5 text-foreground" />
              </div>
              <span className="text-xs font-bold">{label}</span>
              <span className="text-[9px] text-muted-foreground">{count}件</span>
            </button>
          ))}
        </div>

        <h2 className="text-xl md:text-2xl font-black mb-2">✨ こだわりで探す</h2>
        <p className="text-xs text-muted-foreground mb-4">あなたの希望に合ったお店を見つけよう</p>
        <div className="flex flex-wrap gap-2">
          {featureFilters.map(({ icon: Icon, label }) => (
            <button
              key={label}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-card rounded-full shadow-soft hover:shadow-medium hover:bg-primary/10 transition-all text-xs font-semibold active:scale-95"
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>
      </section>

      {/* ===== ALL RESTAURANTS ===== */}
      <section className="px-4 md:px-12 lg:px-20 py-8 section-warm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl md:text-2xl font-black">すべてのお店</h2>
          <button className="text-xs font-bold text-accent flex items-center gap-0.5 hover:underline">
            すべて見る <ChevronRight className="w-3 h-3" />
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {restaurants.map((r) => (
            <div
              key={r.id}
              className="bg-card rounded-xl overflow-hidden shadow-soft hover:shadow-medium transition-all duration-300 hover:-translate-y-1 cursor-pointer group"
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
      </section>
    </div>
  );
};

export default VisitorTab;
