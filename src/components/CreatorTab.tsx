import { MapPin, DollarSign, Calendar, Users, Video, Languages, Award } from "lucide-react";
import { useState } from "react";

const areas = ["全エリア", "羽田空港", "青物横丁", "大井町", "大井町横丁"];
const budgetRanges = ["予算指定なし", "¥10,000〜30,000", "¥30,000〜80,000", "¥80,000〜150,000", "¥150,000+"];
const videoTypes = ["すべて", "リール / TikTok", "YouTube Short", "ロング動画", "シネマティック"];

const projects = [
  {
    restaurant: "空港食堂 天空",
    location: "羽田空港 第1ターミナル",
    description: "到着した外国人観光客向けに、空港内レストランのランチ体験を60秒リールで紹介してください。",
    compensation: "¥50,000 + お食事無料",
    deadline: "2026年4月15日",
    videoType: "リール / TikTok",
    creatorType: "フードブロガー / 多言語対応",
    language: "英語 + 日本語",
  },
  {
    restaurant: "麺屋 翔",
    location: "羽田空港 第2ターミナル",
    description: "カジュアルなラーメンレビュー動画。一人でサクッと食べられる魅力を伝えてください。",
    compensation: "¥30,000",
    deadline: "2026年4月10日",
    videoType: "YouTube Short",
    creatorType: "フードブロガー / カジュアル",
    language: "日本語",
  },
  {
    restaurant: "大井町横丁 酒場巡り",
    location: "大井町横丁エリア",
    description: "大井町横丁のはしご酒体験を3本のショート動画で撮影。ローカルの雰囲気を伝えてください。",
    compensation: "¥80,000",
    deadline: "2026年4月20日",
    videoType: "リール / TikTok",
    creatorType: "エネルギッシュ / ストリート系",
    language: "日本語 + 字幕",
  },
  {
    restaurant: "寿司処 羽田鮨",
    location: "羽田空港 第1ターミナル",
    description: "プレミアムな江戸前寿司体験をシネマティックに撮影。高品質な映像制作が必要です。",
    compensation: "¥120,000",
    deadline: "2026年5月1日",
    videoType: "シネマティック",
    creatorType: "プロフェッショナル / シネマティック",
    language: "英語 + 字幕",
  },
];

const CreatorTab = () => {
  const [area, setArea] = useState("全エリア");
  const [budget, setBudget] = useState("予算指定なし");

  return (
    <div>
      {/* Hero */}
      <section className="px-4 md:px-12 lg:px-20 pt-8 pb-12">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent text-sm font-semibold mb-4">
            <Video className="w-4 h-4" /> クリエイター向け
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-tight mb-3">
            近くのレストラン案件を
            <br />
            <span className="text-accent">見つけよう</span>
          </h1>
          <p className="text-muted-foreground text-base md:text-lg max-w-xl mx-auto">
            飲食店の動画制作依頼を探して、応募して、グルメコンテンツで稼ごう。
          </p>
        </div>
      </section>

      {/* Filters */}
      <section className="px-4 md:px-12 lg:px-20 pb-6">
        <div className="flex flex-wrap gap-2">
          <select value={area} onChange={(e) => setArea(e.target.value)} className="bg-card rounded-lg px-4 py-2.5 text-sm font-medium shadow-soft outline-none cursor-pointer">
            {areas.map((a) => <option key={a}>{a}</option>)}
          </select>
          <select value={budget} onChange={(e) => setBudget(e.target.value)} className="bg-card rounded-lg px-4 py-2.5 text-sm font-medium shadow-soft outline-none cursor-pointer">
            {budgetRanges.map((b) => <option key={b}>{b}</option>)}
          </select>
          <select className="bg-card rounded-lg px-4 py-2.5 text-sm font-medium shadow-soft outline-none cursor-pointer">
            {videoTypes.map((v) => <option key={v}>{v}</option>)}
          </select>
        </div>
      </section>

      {/* Project listings */}
      <section className="px-4 md:px-12 lg:px-20 pb-16">
        <div className="space-y-4">
          {projects.map((project, i) => (
            <div key={i} className="bg-card rounded-2xl p-6 shadow-soft hover:shadow-medium transition-shadow">
              <div className="flex flex-col md:flex-row md:items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-lg font-bold">{project.restaurant}</h3>
                  </div>
                  <div className="flex items-center gap-1.5 text-sm text-muted-foreground mb-3">
                    <MapPin className="w-3.5 h-3.5" /> {project.location}
                  </div>
                  <p className="text-sm text-foreground/80 mb-4 leading-relaxed">{project.description}</p>
                  <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" /> {project.compensation}</span>
                    <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {project.deadline}</span>
                    <span className="flex items-center gap-1"><Video className="w-3.5 h-3.5" /> {project.videoType}</span>
                    <span className="flex items-center gap-1"><Languages className="w-3.5 h-3.5" /> {project.language}</span>
                    <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {project.creatorType}</span>
                  </div>
                </div>
                <button className="bg-accent text-accent-foreground px-6 py-3 rounded-xl text-sm font-bold hover:opacity-90 transition-opacity whitespace-nowrap self-start">
                  この案件に応募
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Creator features */}
      <section className="px-4 md:px-12 lg:px-20 py-16 section-warm">
        <div className="max-w-3xl mx-auto text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-black mb-2">クリエイタープロフィール</h2>
          <p className="text-muted-foreground">あなたの実績をアピールして、飲食店とのコラボを獲得しよう。</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mx-auto">
          {[
            { icon: Video, label: "ポートフォリオ", desc: "過去の作品をリンク" },
            { icon: Languages, label: "対応言語", desc: "英語、日本語 など" },
            { icon: Users, label: "フォロワー数", desc: "リーチ力をアピール" },
            { icon: Award, label: "実績", desc: "過去のコラボ歴" },
          ].map(({ icon: Icon, label, desc }) => (
            <div key={label} className="bg-card rounded-xl p-5 text-center shadow-soft">
              <Icon className="w-8 h-8 mx-auto mb-3 text-accent" />
              <h3 className="font-bold text-sm mb-1">{label}</h3>
              <p className="text-xs text-muted-foreground">{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default CreatorTab;
