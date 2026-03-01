import Navbar from "@/components/Navbar";
import JapanMapHero from "@/components/JapanMapHero";
import VideoCard from "@/components/VideoCard";
import DiscoveryCategories from "@/components/DiscoveryCategories";
import TrendingRanking from "@/components/TrendingRanking";
import PopularCreators from "@/components/PopularCreators";
import FoodPhotoGrid from "@/components/FoodPhotoGrid";
import HowItWorks from "@/components/HowItWorks";
import { Video, Store, ArrowRight, Sparkles } from "lucide-react";
import { useState } from "react";
import RegistrationModal from "@/components/RegistrationModal";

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
  const [regModal, setRegModal] = useState<{ open: boolean; type: "creator" | "restaurant" }>({ open: false, type: "creator" });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <JapanMapHero />

      {/* Activity signal */}
      <div className="px-6 md:px-12 lg:px-20 py-4 flex items-center justify-center gap-4 text-sm font-bold text-primary">
        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10">
          <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
          本日 3件の動画が追加されました
        </span>
        <span className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10">
          <Sparkles className="w-3.5 h-3.5 text-accent" />
          今週 12店舗が参加しました
        </span>
      </div>

      {/* Discovery Categories */}
      <DiscoveryCategories />

      {/* Trending Videos Section */}
      <section id="trending-videos" className="px-6 md:px-12 lg:px-20 py-16 section-cream">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl md:text-4xl font-black text-primary tracking-tight">
            今<span className="text-accent">話題</span>の動画
          </h2>
          <a href="#" className="text-sm text-primary font-bold hover:text-accent transition-colors uppercase tracking-wide">
            すべて見る →
          </a>
        </div>

        {/* Category pills */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2 scrollbar-hide">
          {categoryPills.map((cat, i) => (
            <button
              key={i}
              className={`whitespace-nowrap px-5 py-2.5 rounded-full text-sm font-bold transition-all ${
                cat.active
                  ? "bg-primary text-primary-foreground shadow-bold"
                  : "bg-card text-card-foreground hover:bg-card/80 shadow-sm"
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

      {/* How It Works */}
      <HowItWorks />

      {/* Join Section */}
      <section id="join-section" className="px-6 md:px-12 lg:px-20 py-20">
        <div className="text-center mb-10">
          <h2 className="text-4xl md:text-5xl font-black text-primary tracking-tight">
            あなたも<span className="text-accent">TasteClip</span>に参加しよう
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
          {/* Creator CTA */}
          <div className="rounded-2xl bg-card p-8 shadow-bold hover:-translate-y-1 transition-all duration-300">
            <div className="text-4xl mb-4">🎬</div>
            <h3 className="text-xl font-black text-card-foreground mb-2">クリエイターとして参加</h3>
            <p className="text-sm text-card-foreground/60 mb-4 leading-relaxed font-medium">
              動画制作で収益を得て、お店とつながる。
            </p>
            <div className="flex items-center gap-2 mb-6 text-xs text-card-foreground/60 font-bold">
              <span className="px-3 py-1 rounded-full bg-accent text-accent-foreground">登録</span>
              <ArrowRight className="w-3 h-3" />
              <span className="px-3 py-1 rounded-full bg-accent text-accent-foreground">動画を投稿</span>
              <ArrowRight className="w-3 h-3" />
              <span className="px-3 py-1 rounded-full bg-accent text-accent-foreground">コラボ</span>
            </div>
            <button onClick={() => setRegModal({ open: true, type: "creator" })} className="bg-primary text-primary-foreground px-8 py-3 rounded-full text-sm font-black hover:bg-primary/90 transition-all shadow-bold w-full uppercase tracking-wide">
              クリエイター登録
            </button>
          </div>

          {/* Restaurant CTA */}
          <div className="rounded-2xl bg-card p-8 shadow-bold hover:-translate-y-1 transition-all duration-300">
            <div className="text-4xl mb-4">🍽️</div>
            <h3 className="text-xl font-black text-card-foreground mb-2">飲食店として参加</h3>
            <p className="text-sm text-card-foreground/60 mb-4 leading-relaxed font-medium">
              来店型の動画で魅力を自然に発信。
            </p>
            <div className="flex items-center gap-2 mb-6 text-xs text-card-foreground/60 font-bold">
              <span className="px-3 py-1 rounded-full bg-success text-success-foreground">登録</span>
              <ArrowRight className="w-3 h-3" />
              <span className="px-3 py-1 rounded-full bg-success text-success-foreground">店ページ作成</span>
              <ArrowRight className="w-3 h-3" />
              <span className="px-3 py-1 rounded-full bg-success text-success-foreground">マッチ</span>
            </div>
            <button onClick={() => setRegModal({ open: true, type: "restaurant" })} className="bg-success text-success-foreground px-8 py-3 rounded-full text-sm font-black hover:bg-success/90 transition-all shadow-bold w-full uppercase tracking-wide">
              レストラン登録
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="section-dark px-6 md:px-12 lg:px-20 py-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-accent flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path d="M8 5v14l11-7z" fill="currentColor" className="text-accent-foreground" />
              </svg>
            </div>
            <span className="text-sm font-black text-card tracking-tight">
              Taste<span className="text-accent">Clip</span>
            </span>
          </div>
          <div className="flex items-center gap-6 text-xs text-card/60 font-medium">
            <a href="#" className="hover:text-card transition-colors">利用規約</a>
            <a href="#" className="hover:text-card transition-colors">プライバシー</a>
            <a href="#" className="hover:text-card transition-colors">お問い合わせ</a>
          </div>
          <p className="text-xs text-card/60 font-medium">© 2026 TasteClip. All rights reserved.</p>
        </div>
      </footer>

      <RegistrationModal
        open={regModal.open}
        onOpenChange={(open) => setRegModal((prev) => ({ ...prev, open }))}
        type={regModal.type}
      />
    </div>
  );
};

export default Index;
