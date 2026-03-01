import Navbar from "@/components/Navbar";
import JapanMapHero from "@/components/JapanMapHero";
import VideoCard from "@/components/VideoCard";
import DiscoveryCategories from "@/components/DiscoveryCategories";
import TrendingRanking from "@/components/TrendingRanking";
import PopularCreators from "@/components/PopularCreators";
import FoodPhotoGrid from "@/components/FoodPhotoGrid";
import HowItWorks from "@/components/HowItWorks";
import { Video, Store, ArrowRight, Sparkles } from "lucide-react";

import foodThumb1 from "@/assets/food-thumb-1.jpg";
import foodThumb2 from "@/assets/food-thumb-2.jpg";
import foodThumb3 from "@/assets/food-thumb-3.jpg";
import foodThumb4 from "@/assets/food-thumb-4.jpg";
import foodThumb5 from "@/assets/food-thumb-5.jpg";
import foodThumb6 from "@/assets/food-thumb-6.jpg";

const videos = [
  { image: foodThumb1, title: "職人技が光る握り寿司", creator: "sushi_master", location: "銀座", views: "12.3万回", saves: "2.1k", tags: ["デート向き", "隠れ家"], trending: true },
  { image: foodThumb2, title: "外カリ中トロ！絶品たこ焼き", creator: "osaka_gourmet", location: "大阪", views: "8.7万回", saves: "1.4k", tags: ["コスパ良し", "友人とワイワイ"] },
  { image: foodThumb3, title: "至福の抹茶ラテアート", creator: "cafe_lover", location: "京都", views: "5.2万回", saves: "890", tags: ["落ち着いた雰囲気"] },
  { image: foodThumb4, title: "炎の和牛焼肉ショー", creator: "wagyu_king", location: "渋谷", views: "23.1万回", saves: "4.2k", tags: ["デート向き"], trending: true },
  { image: foodThumb5, title: "映えパフェの裏側を公開", creator: "sweets_diary", location: "原宿", views: "15.8万回", saves: "3.1k", tags: ["映える"] },
  { image: foodThumb6, title: "コシが命！手打ちうどん", creator: "udon_artisan", location: "香川", views: "9.4万回", saves: "1.8k", tags: ["隠れ家", "コスパ良し"] },
];

const categoryPills = [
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

      {/* Activity signal */}
      <div className="px-6 md:px-12 lg:px-20 -mt-2 mb-4">
        <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-success/8 border border-success/15">
            <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
            本日 3件の動画が追加されました
          </span>
          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent/10 border border-accent/20">
            <Sparkles className="w-3 h-3 text-accent" />
            今週 12店舗が参加しました
          </span>
        </div>
      </div>

      {/* Discovery Categories (Denmoku-style) */}
      <DiscoveryCategories />

      {/* Trending Videos Section */}
      <section className="px-6 md:px-12 lg:px-20 py-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground">
            今<span className="text-gradient">話題</span>の動画
          </h2>
          <a href="#" className="text-sm text-primary hover:text-primary/80 transition-colors font-medium">
            すべて見る →
          </a>
        </div>

        {/* Category pills */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2 scrollbar-hide">
          {categoryPills.map((cat, i) => (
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

      {/* Trending Ranking */}
      <TrendingRanking />

      {/* Popular Creators */}
      <PopularCreators />

      {/* Food Photo Grid */}
      <FoodPhotoGrid />

      {/* How It Works / Platform Value */}
      <HowItWorks />

      {/* Participation Section */}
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
          <div className="rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/5 to-accent/5 p-8 hover:shadow-warm transition-all duration-300">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-5">
              <Video className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg font-bold text-foreground mb-2">クリエイターとして参加</h3>
            <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
              動画制作で収益を得て、お店とつながる。
            </p>
            <div className="flex items-center gap-2 mb-6 text-xs text-muted-foreground">
              <span className="px-2.5 py-1 rounded-full bg-primary/10 text-primary font-medium">登録</span>
              <ArrowRight className="w-3 h-3" />
              <span className="px-2.5 py-1 rounded-full bg-primary/10 text-primary font-medium">動画を投稿</span>
              <ArrowRight className="w-3 h-3" />
              <span className="px-2.5 py-1 rounded-full bg-primary/10 text-primary font-medium">お店とコラボ</span>
            </div>
            <button className="bg-primary text-primary-foreground px-8 py-3 rounded-xl text-sm font-semibold hover:bg-primary/90 transition-all shadow-md w-full">
              クリエイター登録
            </button>
          </div>

          {/* Restaurant CTA */}
          <div className="rounded-2xl border border-success/20 bg-gradient-to-br from-success/5 to-accent/5 p-8 hover:shadow-warm transition-all duration-300">
            <div className="w-14 h-14 rounded-2xl bg-success/10 flex items-center justify-center mb-5">
              <Store className="w-6 h-6 text-success" />
            </div>
            <h3 className="text-lg font-bold text-foreground mb-2">飲食店として参加</h3>
            <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
              来店型の動画で魅力を自然に発信。
            </p>
            <div className="flex items-center gap-2 mb-6 text-xs text-muted-foreground">
              <span className="px-2.5 py-1 rounded-full bg-success/10 text-success font-medium">登録</span>
              <ArrowRight className="w-3 h-3" />
              <span className="px-2.5 py-1 rounded-full bg-success/10 text-success font-medium">店ページ作成</span>
              <ArrowRight className="w-3 h-3" />
              <span className="px-2.5 py-1 rounded-full bg-success/10 text-success font-medium">クリエイターとマッチ</span>
            </div>
            <button className="bg-success text-success-foreground px-8 py-3 rounded-xl text-sm font-semibold hover:bg-success/90 transition-all shadow-md w-full">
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
