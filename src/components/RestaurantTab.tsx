import { Store, ArrowRight, CheckCircle, Video, Users, Globe, Send, Utensils, MapPin, Target, DollarSign, Calendar, Languages, ArrowLeft } from "lucide-react";
import { useState } from "react";

const videoStyles = [
  { id: "viral", label: "バズるショート動画", desc: "60秒のSNS向けリール" },
  { id: "story", label: "ストーリーテリング", desc: "2〜5分のドキュメンタリー風" },
  { id: "hidden", label: "隠れ家紹介", desc: "発見型のリアルなコンテンツ" },
  { id: "experience", label: "体験型", desc: "調理体験、接客、文化体験" },
];

const flowSteps = [
  { icon: Store, label: "依頼を投稿", desc: "動画の内容を記載" },
  { icon: Users, label: "応募が届く", desc: "クリエイターを確認" },
  { icon: Video, label: "動画制作", desc: "クリエイターが撮影" },
  { icon: CheckCircle, label: "承認", desc: "動画を確認・承認" },
  { icon: Globe, label: "公開", desc: "お客様向けに公開" },
  { icon: Target, label: "集客", desc: "新しいお客様が来店" },
];

const RestaurantTab = ({ onBack }: { onBack?: () => void }) => {
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);

  return (
    <div>
      {/* Hero */}
      <section className="px-4 md:px-12 lg:px-20 pt-8 pb-12 relative">
        <div className="absolute top-4 right-4 md:right-12 lg:right-20 flex items-center gap-2">
          {onBack && (
            <button
              onClick={onBack}
              className="px-3 py-2 rounded-full text-sm font-bold inline-flex items-center gap-1.5 transition-opacity hover:opacity-80"
              style={{ background: "hsla(0, 0%, 100%, 0.1)", color: "hsla(0, 0%, 100%, 0.8)" }}
            >
              <ArrowLeft className="w-4 h-4" />
              戻る
            </button>
          )}
          <a
            href="/admin/login"
            className="bg-success text-success-foreground px-4 py-2 rounded-full text-sm font-bold hover:opacity-90 transition-opacity inline-flex items-center gap-1.5"
          >
            <Store className="w-4 h-4" />
            店舗ログイン
          </a>
        </div>
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-success/10 text-success text-sm font-semibold mb-4">
            <Store className="w-4 h-4" /> 飲食店オーナー向け
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-tight mb-3">
            あなたのお店を
            <br />
            <span className="text-success">動画で届けよう</span>
          </h1>
          <p className="text-muted-foreground text-base md:text-lg max-w-xl mx-auto">
            動画制作を依頼して、クリエイターとマッチング。新しいお客様にお店を発見してもらおう。
          </p>
        </div>
      </section>

      {/* Content Flow */}
      <section className="px-4 md:px-12 lg:px-20 pb-16">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-xl font-bold text-center mb-8">ご利用の流れ</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {flowSteps.map(({ icon: Icon, label, desc }, i) => (
              <div key={label} className="relative flex flex-col items-center text-center">
                <div className="w-14 h-14 rounded-2xl bg-card shadow-soft flex items-center justify-center mb-3">
                  <Icon className="w-6 h-6 text-success" />
                </div>
                <h3 className="text-xs font-bold mb-0.5">{label}</h3>
                <p className="text-[10px] text-muted-foreground leading-snug">{desc}</p>
                {i < flowSteps.length - 1 && (
                  <ArrowRight className="hidden lg:block absolute -right-3 top-5 w-4 h-4 text-muted-foreground/40" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Posting Form */}
      <section className="px-4 md:px-12 lg:px-20 pb-16">
        <div className="max-w-2xl mx-auto bg-card rounded-2xl p-6 md:p-8 shadow-medium">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Send className="w-5 h-5 text-success" /> 動画制作を依頼する
          </h2>
          <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
            <div>
              <label className="block text-sm font-semibold mb-1.5">店舗名</label>
              <div className="flex items-center gap-2 bg-background rounded-xl border border-border px-4 py-3">
                <Utensils className="w-4 h-4 text-muted-foreground" />
                <input type="text" placeholder="例: 空港食堂 天空" className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-1.5">エリア</label>
                <div className="flex items-center gap-2 bg-background rounded-xl border border-border px-4 py-3">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <select className="flex-1 bg-transparent text-sm outline-none cursor-pointer">
                    <option>羽田空港</option><option>青物横丁</option><option>大井町</option><option>大井町横丁</option><option>その他</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1.5">ジャンル</label>
                <div className="flex items-center gap-2 bg-background rounded-xl border border-border px-4 py-3">
                  <Utensils className="w-4 h-4 text-muted-foreground" />
                  <select className="flex-1 bg-transparent text-sm outline-none cursor-pointer">
                    <option>和食</option><option>ラーメン</option><option>居酒屋</option><option>焼肉</option><option>カフェ</option><option>その他</option>
                  </select>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1.5">ターゲット</label>
              <div className="flex gap-2">
                {["観光客", "地元の方", "両方"].map((a) => (
                  <button key={a} type="button" className="px-4 py-2 rounded-lg text-sm font-medium border border-border hover:border-success hover:text-success transition-colors">
                    {a}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">動画のスタイル</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {videoStyles.map((style) => (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => setSelectedStyle(style.id)}
                    className={`text-left p-4 rounded-xl border-2 transition-all ${
                      selectedStyle === style.id
                        ? "border-success bg-success/5"
                        : "border-border hover:border-success/50"
                    }`}
                  >
                    <h4 className="text-sm font-bold">{style.label}</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">{style.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-1.5">予算</label>
                <div className="flex items-center gap-2 bg-background rounded-xl border border-border px-4 py-3">
                  <DollarSign className="w-4 h-4 text-muted-foreground" />
                  <input type="text" placeholder="¥50,000" className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1.5">対応言語</label>
                <div className="flex items-center gap-2 bg-background rounded-xl border border-border px-4 py-3">
                  <Languages className="w-4 h-4 text-muted-foreground" />
                  <input type="text" placeholder="日本語" className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1.5">期限</label>
                <div className="flex items-center gap-2 bg-background rounded-xl border border-border px-4 py-3">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <input type="date" className="flex-1 bg-transparent text-sm outline-none" />
                </div>
              </div>
            </div>

            <button type="submit" className="w-full bg-success text-success-foreground py-3.5 rounded-xl text-sm font-bold hover:opacity-90 transition-opacity">
              動画制作を依頼する
            </button>
          </form>
        </div>
      </section>

      {/* After posting */}
      <section className="px-4 md:px-12 lg:px-20 py-16 section-warm">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-2xl font-black mb-4">投稿後の流れ</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { emoji: "📋", title: "応募を確認", desc: "クリエイターのプロフィールをチェック" },
              { emoji: "✅", title: "承認・確定", desc: "お気に入りのクリエイターを選択" },
              { emoji: "🌍", title: "動画公開", desc: "承認された動画がお客様ページに掲載" },
            ].map((step) => (
              <div key={step.title} className="bg-card rounded-xl p-5 shadow-soft">
                <div className="text-3xl mb-3">{step.emoji}</div>
                <h3 className="font-bold text-sm mb-1">{step.title}</h3>
                <p className="text-xs text-muted-foreground">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default RestaurantTab;
