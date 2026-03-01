import Navbar from "@/components/Navbar";
import JapanMapHero from "@/components/JapanMapHero";
import VideoCard from "@/components/VideoCard";
import HowItWorks from "@/components/HowItWorks";
import { Video, Store } from "lucide-react";

import foodThumb1 from "@/assets/food-thumb-1.jpg";
import foodThumb2 from "@/assets/food-thumb-2.jpg";
import foodThumb3 from "@/assets/food-thumb-3.jpg";
import foodThumb4 from "@/assets/food-thumb-4.jpg";
import foodThumb5 from "@/assets/food-thumb-5.jpg";
import foodThumb6 from "@/assets/food-thumb-6.jpg";

const videos = [
  { image: foodThumb1, title: "職人技が光る握り寿司", creator: "sushi_master", location: "銀座", views: "12.3万回", tags: ["Date Night", "Hidden Gem"] },
  { image: foodThumb2, title: "外カリ中トロ！絶品たこ焼き", creator: "osaka_gourmet", location: "大阪", views: "8.7万回", tags: ["Cheap Eats", "食べ歩き"] },
  { image: foodThumb3, title: "至福の抹茶ラテアート", creator: "cafe_lover", location: "京都", views: "5.2万回", tags: ["Relaxing Atmosphere"] },
  { image: foodThumb4, title: "炎の和牛焼肉ショー", creator: "wagyu_king", location: "渋谷", views: "23.1万回", tags: ["Date Night", "人気店"] },
  { image: foodThumb5, title: "映えパフェの裏側を公開", creator: "sweets_diary", location: "原宿", views: "15.8万回", tags: ["Solo Friendly"] },
  { image: foodThumb6, title: "コシが命！手打ちうどん", creator: "udon_artisan", location: "香川", views: "9.4万回", tags: ["Hidden Gem", "Cheap Eats"] },
];

const categories = [
  { label: "🔥 トレンド", active: true },
  { label: "🍣 寿司", active: false },
  { label: "🍜 ラーメン", active: false },
  { label: "🥩 焼肉", active: false },
  { label: "☕ カフェ", active: false },
  { label: "🍰 スイーツ", active: false },
  { label: "🍕 イタリアン", active: false },
];

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <JapanMapHero />

      {/* Trending Videos Section */}
      <section className="px-6 md:px-12 lg:px-20 py-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground">
            今<span className="text-gradient">話題</span>の動画
          </h2>
          <a href="#" className="text-sm text-primary hover:text-primary/80 transition-colors">
            すべて見る →
          </a>
        </div>

        {/* Category pills */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map((cat, i) => (
            <button
              key={i}
              className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-all ${
                cat.active
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Video grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {videos.map((video, i) => (
            <VideoCard key={i} {...video} delay={i * 100} />
          ))}
        </div>
      </section>

      {/* How It Works */}
      <HowItWorks />

      {/* CTA Section */}
      <section className="px-6 md:px-12 lg:px-20 py-20">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-black text-foreground">
            あなたも<span className="text-gradient">TasteClip</span>に参加しよう
          </h2>
          <p className="text-muted-foreground mt-2 text-sm max-w-md mx-auto">
            クリエイターとして動画を発信するか、レストランとして魅力を届けるか。あなたに合った方法で始めましょう。
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
          {/* Creator CTA */}
          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-8 text-center hover:shadow-md transition-shadow duration-300">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-5">
              <Video className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg font-bold text-foreground mb-2">クリエイターとして参加</h3>
            <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
              あなたの動画作品を発信し、レストランとコラボレーションしましょう。
            </p>
            <button className="bg-primary text-primary-foreground px-8 py-3 rounded-xl text-sm font-semibold hover:bg-primary/90 transition-all shadow-md w-full">
              クリエイター登録
            </button>
          </div>

          {/* Restaurant CTA */}
          <div className="rounded-2xl border border-border bg-card p-8 text-center hover:shadow-md transition-shadow duration-300">
            <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center mx-auto mb-5">
              <Store className="w-6 h-6 text-secondary-foreground" />
            </div>
            <h3 className="text-lg font-bold text-foreground mb-2">レストランとして参加</h3>
            <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
              動画を通じてお店の魅力を発信し、新しいお客様を集めましょう。
            </p>
            <button className="bg-secondary text-secondary-foreground px-8 py-3 rounded-xl text-sm font-semibold hover:bg-secondary/80 transition-all w-full">
              レストラン登録
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border px-6 md:px-12 lg:px-20 py-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" className="text-primary-foreground">
                <path d="M8 5v14l11-7z" fill="currentColor" />
              </svg>
            </div>
            <span className="text-sm font-bold text-foreground">
              Taste<span className="text-primary">Clip</span>
            </span>
          </div>
          <div className="flex items-center gap-6 text-xs text-muted-foreground">
            <a href="#" className="hover:text-foreground transition-colors">利用規約</a>
            <a href="#" className="hover:text-foreground transition-colors">プライバシー</a>
            <a href="#" className="hover:text-foreground transition-colors">お問い合わせ</a>
          </div>
          <p className="text-xs text-muted-foreground">© 2026 TasteClip. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
