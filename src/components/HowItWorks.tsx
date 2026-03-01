import { Video, Store, Search } from "lucide-react";

const steps = [
  {
    icon: Video,
    title: "クリエイター",
    description: "あなたの動画作品を発信し、レストランとコラボレーションしましょう。",
    accent: "bg-primary/10 text-primary",
  },
  {
    icon: Store,
    title: "レストラン",
    description: "動画を通じてお店の魅力を発信し、新しいお客様にリーチしましょう。",
    accent: "bg-accent/10 text-accent-foreground",
  },
  {
    icon: Search,
    title: "ユーザー",
    description: "行く前にショート動画でレストランの雰囲気を体験しましょう。",
    accent: "bg-secondary text-secondary-foreground",
  },
];

const HowItWorks = () => {
  return (
    <section className="px-6 md:px-12 lg:px-20 py-20">
      <div className="text-center mb-12">
        <h2 className="text-2xl md:text-3xl font-bold text-foreground">
          TasteClipの<span className="text-gradient">仕組み</span>
        </h2>
        <p className="text-muted-foreground mt-2 text-sm max-w-md mx-auto">
          クリエイター・レストラン・ユーザーをつなぐ、シンプルなプラットフォーム
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
        {steps.map((step, i) => (
          <div
            key={i}
            className="rounded-2xl border border-border bg-card p-8 text-center card-shadow hover:shadow-md transition-shadow duration-300 opacity-0 animate-fade-up"
            style={{ animationDelay: `${i * 120}ms` }}
          >
            <div className={`w-14 h-14 rounded-2xl ${step.accent} flex items-center justify-center mx-auto mb-5`}>
              <step.icon className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-foreground mb-2">{step.title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default HowItWorks;
