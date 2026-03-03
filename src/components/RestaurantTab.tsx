import { Store, ArrowDown, ArrowRight, CheckCircle, Video, Users, Globe, Send, Utensils, MapPin, Target, DollarSign, Calendar, Languages } from "lucide-react";
import { useState } from "react";

const videoStyles = [
  { id: "viral", label: "Short Viral Video", desc: "60s high-energy reel for social media" },
  { id: "story", label: "Storytelling Documentary", desc: "2–5 min narrative piece about your restaurant" },
  { id: "hidden", label: "Hidden Gem Introduction", desc: "Authentic 'discovery' style content" },
  { id: "experience", label: "Experience-Based", desc: "Cooking, interaction, cultural immersion" },
];

const flowSteps = [
  { icon: Store, label: "Post Request", desc: "Describe the video you want" },
  { icon: Users, label: "Creators Apply", desc: "Review applications" },
  { icon: Video, label: "Video Produced", desc: "Creator makes your video" },
  { icon: CheckCircle, label: "You Approve", desc: "Review and confirm" },
  { icon: Globe, label: "Published", desc: "Video goes live for tourists" },
  { icon: Target, label: "Tourists Visit", desc: "New customers discover you" },
];

const RestaurantTab = () => {
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);

  return (
    <div>
      {/* Hero */}
      <section className="px-4 md:px-12 lg:px-20 pt-8 pb-12">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-success/10 text-success text-sm font-semibold mb-4">
            <Store className="w-4 h-4" /> For Restaurant Owners
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-foreground tracking-tight leading-tight mb-3">
            Get Your Restaurant
            <br />
            <span className="text-success">Discovered by Travelers</span>
          </h1>
          <p className="text-muted-foreground text-base md:text-lg max-w-xl mx-auto">
            Post a video request, match with a creator, and reach millions of foreign tourists visiting Japan.
          </p>
        </div>
      </section>

      {/* Content Flow Diagram */}
      <section className="px-4 md:px-12 lg:px-20 pb-16">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-xl font-bold text-center mb-8">How It Works</h2>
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
            <Send className="w-5 h-5 text-success" /> Post a Video Request
          </h2>
          <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
            {/* Restaurant name */}
            <div>
              <label className="block text-sm font-semibold mb-1.5">Restaurant Name</label>
              <div className="flex items-center gap-2 bg-background rounded-xl border border-border px-4 py-3">
                <Utensils className="w-4 h-4 text-muted-foreground" />
                <input type="text" placeholder="e.g. Sushi Dai" className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
              </div>
            </div>

            {/* Area + Cuisine */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-1.5">Area</label>
                <div className="flex items-center gap-2 bg-background rounded-xl border border-border px-4 py-3">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <select className="flex-1 bg-transparent text-sm outline-none cursor-pointer">
                    <option>Tokyo</option><option>Osaka</option><option>Kyoto</option><option>Fukuoka</option><option>Other</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1.5">Cuisine Type</label>
                <div className="flex items-center gap-2 bg-background rounded-xl border border-border px-4 py-3">
                  <Utensils className="w-4 h-4 text-muted-foreground" />
                  <select className="flex-1 bg-transparent text-sm outline-none cursor-pointer">
                    <option>Sushi</option><option>Ramen</option><option>Izakaya</option><option>Wagyu</option><option>Street Food</option><option>Other</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Target audience */}
            <div>
              <label className="block text-sm font-semibold mb-1.5">Target Audience</label>
              <div className="flex gap-2">
                {["Tourists", "Locals", "Both"].map((a) => (
                  <button key={a} type="button" className="px-4 py-2 rounded-lg text-sm font-medium border border-border hover:border-success hover:text-success transition-colors">
                    {a}
                  </button>
                ))}
              </div>
            </div>

            {/* Video style */}
            <div>
              <label className="block text-sm font-semibold mb-2">What Kind of Video?</label>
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

            {/* Budget + Language + Deadline */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-1.5">Budget</label>
                <div className="flex items-center gap-2 bg-background rounded-xl border border-border px-4 py-3">
                  <DollarSign className="w-4 h-4 text-muted-foreground" />
                  <input type="text" placeholder="¥50,000" className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1.5">Languages</label>
                <div className="flex items-center gap-2 bg-background rounded-xl border border-border px-4 py-3">
                  <Languages className="w-4 h-4 text-muted-foreground" />
                  <input type="text" placeholder="English" className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1.5">Deadline</label>
                <div className="flex items-center gap-2 bg-background rounded-xl border border-border px-4 py-3">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <input type="date" className="flex-1 bg-transparent text-sm outline-none" />
                </div>
              </div>
            </div>

            <button type="submit" className="w-full bg-success text-success-foreground py-3.5 rounded-xl text-sm font-bold hover:opacity-90 transition-opacity">
              Post Video Request
            </button>
          </form>
        </div>
      </section>

      {/* After posting info */}
      <section className="px-4 md:px-12 lg:px-20 py-16 section-warm">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-2xl font-black mb-4">After Posting</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { emoji: "📋", title: "Review Applications", desc: "Browse creator profiles and portfolios" },
              { emoji: "✅", title: "Accept & Confirm", desc: "Choose your preferred creator" },
              { emoji: "🌍", title: "Go Live", desc: "Approved video appears on the Visitor page" },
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
