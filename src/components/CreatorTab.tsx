import { MapPin, DollarSign, Calendar, Users, Video, Languages, Filter, ChevronRight, Star, Award } from "lucide-react";
import { useState } from "react";

const areas = ["All Areas", "Tokyo", "Osaka", "Kyoto", "Fukuoka", "Hokkaido", "Nagoya"];
const budgetRanges = ["All Budgets", "¥10,000–30,000", "¥30,000–80,000", "¥80,000–150,000", "¥150,000+"];
const videoTypes = ["All Types", "Reel / TikTok", "YouTube Short", "Long-form", "Cinematic"];
const audiences = ["All", "Tourists", "Locals", "Both"];

const projects = [
  {
    restaurant: "Sushi Saito",
    location: "Roppongi, Tokyo",
    description: "We need a 60-second cinematic reel showing our omakase experience for international audience.",
    compensation: "¥80,000 + free dinner",
    deadline: "Mar 30, 2026",
    videoType: "Reel / TikTok",
    creatorType: "Cinematic / Multilingual",
    audience: "Tourists",
    language: "English + Japanese",
  },
  {
    restaurant: "Ichiran Ramen HQ",
    location: "Hakata, Fukuoka",
    description: "Looking for a casual food vlogger to capture the solo ramen booth experience. Fun, authentic vibe.",
    compensation: "¥40,000",
    deadline: "Apr 10, 2026",
    videoType: "YouTube Short",
    creatorType: "Food Vlogger / Casual",
    audience: "Tourists",
    language: "English",
  },
  {
    restaurant: "Nishiki Market Shop",
    location: "Nishiki, Kyoto",
    description: "Showcase our street food stall and the surrounding market atmosphere. 3 short clips needed.",
    compensation: "¥60,000",
    deadline: "Apr 5, 2026",
    videoType: "Reel / TikTok",
    creatorType: "Casual / Energetic",
    audience: "Both",
    language: "English",
  },
  {
    restaurant: "Wagyu Kaiseki Roku",
    location: "Ginza, Tokyo",
    description: "Premium storytelling video highlighting our wagyu kaiseki course. High production quality required.",
    compensation: "¥150,000",
    deadline: "Apr 20, 2026",
    videoType: "Cinematic",
    creatorType: "Cinematic / Professional",
    audience: "Tourists",
    language: "English + Subtitles",
  },
];

const CreatorTab = () => {
  const [area, setArea] = useState("All Areas");
  const [budget, setBudget] = useState("All Budgets");

  return (
    <div>
      {/* Hero */}
      <section className="px-4 md:px-12 lg:px-20 pt-8 pb-12">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent text-sm font-semibold mb-4">
            <Video className="w-4 h-4" /> For Creators
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-foreground tracking-tight leading-tight mb-3">
            Find Restaurant Projects
            <br />
            <span className="text-accent">Near You</span>
          </h1>
          <p className="text-muted-foreground text-base md:text-lg max-w-xl mx-auto">
            Browse restaurant video requests, apply to projects, and earn by creating food content.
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
          <select className="bg-card rounded-lg px-4 py-2.5 text-sm font-medium shadow-soft outline-none cursor-pointer">
            {audiences.map((a) => <option key={a}>{a}</option>)}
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
                    <span className="text-xs px-2 py-0.5 rounded-full bg-success/10 text-success font-semibold">{project.audience}</span>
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
                  Apply to This Project
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Creator features */}
      <section className="px-4 md:px-12 lg:px-20 py-16 section-warm">
        <div className="max-w-3xl mx-auto text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-black mb-2">Your Creator Profile</h2>
          <p className="text-muted-foreground">Showcase your work and attract restaurant collaborations.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mx-auto">
          {[
            { icon: Video, label: "Portfolio", desc: "Link your best work" },
            { icon: Languages, label: "Languages", desc: "English, Japanese, etc." },
            { icon: Users, label: "Followers", desc: "Show your reach" },
            { icon: Award, label: "Past Collabs", desc: "Build credibility" },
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
