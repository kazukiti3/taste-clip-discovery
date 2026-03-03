import { Search, MapPin, Play, TrendingUp, Star, Grid3X3, Map, ExternalLink, ChevronRight } from "lucide-react";
import { useState } from "react";

import foodThumb1 from "@/assets/food-thumb-1.jpg";
import foodThumb2 from "@/assets/food-thumb-2.jpg";
import foodThumb3 from "@/assets/food-thumb-3.jpg";
import foodThumb4 from "@/assets/food-thumb-4.jpg";
import foodThumb5 from "@/assets/food-thumb-5.jpg";
import foodThumb6 from "@/assets/food-thumb-6.jpg";

const regions = ["All", "Tokyo", "Osaka", "Kyoto", "Fukuoka", "Hokkaido", "Okinawa"];
const categories = ["All", "Ramen", "Sushi", "Izakaya", "Street Food", "Hidden Gems", "Sweets"];
const sortOptions = ["Trending", "Most Viewed", "Editor Picks", "Only-in-Japan"];

const videos = [
  { image: foodThumb1, title: "Master Sushi Chef's Omakase", creator: "sushi_master", location: "Ginza, Tokyo", views: "123K", tags: ["Sushi", "Date Night"], trending: true },
  { image: foodThumb2, title: "Crispy Takoyaki Street Food", creator: "osaka_gourmet", location: "Dotonbori, Osaka", views: "87K", tags: ["Street Food", "Budget"], trending: false },
  { image: foodThumb3, title: "Matcha Latte Art Perfection", creator: "cafe_lover", location: "Arashiyama, Kyoto", views: "52K", tags: ["Cafe", "Aesthetic"], trending: false },
  { image: foodThumb4, title: "Wagyu Flame Show Experience", creator: "wagyu_king", location: "Shibuya, Tokyo", views: "231K", tags: ["Wagyu", "Experience"], trending: true },
  { image: foodThumb5, title: "Hidden Parfait Paradise", creator: "sweets_diary", location: "Harajuku, Tokyo", views: "158K", tags: ["Sweets", "Instagram"], trending: false },
  { image: foodThumb6, title: "Hand-Made Udon Mastery", creator: "udon_artisan", location: "Takamatsu, Kagawa", views: "94K", tags: ["Udon", "Hidden Gem"], trending: true },
];

const rankings = [
  { rank: 1, title: "Tsukiji Outer Market Sushi", area: "Tokyo", views: "450K" },
  { rank: 2, title: "Ichiran Ramen Experience", area: "Fukuoka", views: "380K" },
  { rank: 3, title: "Kobe Wagyu Teppanyaki", area: "Kobe", views: "320K" },
  { rank: 4, title: "Nishiki Market Street Food", area: "Kyoto", views: "290K" },
  { rank: 5, title: "Hakata Yatai Night Stalls", area: "Fukuoka", views: "275K" },
];

const VisitorTab = () => {
  const [selectedRegion, setSelectedRegion] = useState("All");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedSort, setSelectedSort] = useState("Trending");
  const [viewMode, setViewMode] = useState<"grid" | "map">("grid");
  const [selectedVideo, setSelectedVideo] = useState<number | null>(null);

  return (
    <div>
      {/* Hero */}
      <section className="relative px-4 md:px-12 lg:px-20 pt-8 pb-16">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-black text-foreground tracking-tight leading-[1.1] mb-4">
            What Should You
            <br />
            <span className="text-accent">Eat in Japan?</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Discover restaurants through short-form creator videos.
            <br className="hidden sm:block" />
            Watch before you go. Eat what locals love.
          </p>

          {/* Search bar */}
          <div className="max-w-2xl mx-auto flex flex-col sm:flex-row gap-2 bg-card rounded-2xl p-2 shadow-medium">
            <div className="flex-1 flex items-center gap-2 px-4">
              <Search className="w-5 h-5 text-muted-foreground shrink-0" />
              <input
                type="text"
                placeholder="Search food, area, or restaurant..."
                className="w-full bg-transparent text-sm py-3 outline-none placeholder:text-muted-foreground"
              />
            </div>
            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="bg-muted rounded-xl px-4 py-3 text-sm font-medium outline-none cursor-pointer"
            >
              {regions.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
            <button className="bg-accent text-accent-foreground px-6 py-3 rounded-xl text-sm font-bold hover:opacity-90 transition-opacity">
              Search
            </button>
          </div>

          {/* Near me */}
          <button className="mt-4 inline-flex items-center gap-1.5 text-sm text-accent font-semibold hover:underline">
            <MapPin className="w-4 h-4" /> Use my location – Near Me
          </button>
        </div>
      </section>

      {/* Filters + View toggle */}
      <section className="px-4 md:px-12 lg:px-20 pb-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                  selectedCategory === cat
                    ? "bg-foreground text-background"
                    : "bg-card text-foreground hover:bg-muted shadow-soft"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <select
              value={selectedSort}
              onChange={(e) => setSelectedSort(e.target.value)}
              className="bg-card rounded-lg px-3 py-2 text-sm font-medium outline-none shadow-soft cursor-pointer"
            >
              {sortOptions.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <div className="flex bg-card rounded-lg shadow-soft overflow-hidden">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-2 ${viewMode === "grid" ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"}`}
              >
                <Grid3X3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode("map")}
                className={`p-2 ${viewMode === "map" ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"}`}
              >
                <Map className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Video grid */}
      <section className="px-4 md:px-12 lg:px-20 pb-16">
        {viewMode === "grid" ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 md:gap-4">
            {videos.map((video, i) => (
              <div
                key={i}
                className="group relative rounded-2xl overflow-hidden bg-card cursor-pointer hover:-translate-y-1 transition-all duration-300 shadow-soft hover:shadow-medium"
                onClick={() => setSelectedVideo(selectedVideo === i ? null : i)}
              >
                <div className="aspect-[3/4] relative overflow-hidden">
                  <img src={video.image} alt={video.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-transparent to-transparent" />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center">
                      <Play className="w-5 h-5 text-accent-foreground ml-0.5" fill="currentColor" />
                    </div>
                  </div>
                  {video.trending && (
                    <span className="absolute top-2 left-2 text-[10px] px-2 py-0.5 rounded-full bg-accent text-accent-foreground font-bold">
                      🔥 Trending
                    </span>
                  )}
                  <span className="absolute bottom-12 right-2 text-[10px] bg-foreground/60 backdrop-blur-sm px-1.5 py-0.5 rounded text-background font-medium">0:45</span>
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-3">
                  <h3 className="text-xs font-bold text-background truncate">{video.title}</h3>
                  <p className="text-[10px] text-background/70 mt-0.5">@{video.creator}</p>
                  <div className="flex items-center gap-1.5 mt-1 text-[10px] text-background/60">
                    <MapPin className="w-2.5 h-2.5" /> {video.location}
                    <span>· {video.views}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-card rounded-2xl shadow-soft overflow-hidden h-[400px] md:h-[500px] flex items-center justify-center text-muted-foreground">
            <div className="text-center">
              <Map className="w-12 h-12 mx-auto mb-3 opacity-40" />
              <p className="font-medium">Map View</p>
              <p className="text-sm">Interactive map with restaurant pins coming soon</p>
            </div>
          </div>
        )}

        {/* Video detail overlay */}
        {selectedVideo !== null && (
          <div className="mt-4 bg-card rounded-2xl p-6 shadow-medium animate-fade-up-in">
            <div className="flex flex-col sm:flex-row gap-6">
              <img src={videos[selectedVideo].image} alt="" className="w-full sm:w-48 h-48 object-cover rounded-xl" />
              <div className="flex-1">
                <h3 className="text-xl font-bold mb-1">{videos[selectedVideo].title}</h3>
                <p className="text-sm text-muted-foreground mb-3">by @{videos[selectedVideo].creator}</p>
                <div className="flex flex-wrap gap-2 mb-4">
                  {videos[selectedVideo].tags.map((tag) => (
                    <span key={tag} className="text-xs px-3 py-1 rounded-full bg-muted font-medium">{tag}</span>
                  ))}
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                  <MapPin className="w-4 h-4" /> {videos[selectedVideo].location}
                </div>
                <div className="flex gap-2">
                  <button className="bg-accent text-accent-foreground px-5 py-2 rounded-lg text-sm font-bold hover:opacity-90 transition-opacity flex items-center gap-1.5">
                    <ExternalLink className="w-4 h-4" /> Google Maps
                  </button>
                  <button className="bg-muted text-foreground px-5 py-2 rounded-lg text-sm font-bold hover:bg-muted/70 transition-colors">
                    Save
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Rankings */}
      <section className="px-4 md:px-12 lg:px-20 py-16 section-warm">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="w-6 h-6 text-accent" />
            <h2 className="text-2xl md:text-3xl font-black">Top Must-Try Spots</h2>
          </div>
          <div className="space-y-3">
            {rankings.map((item) => (
              <div key={item.rank} className="flex items-center gap-4 bg-card rounded-xl px-5 py-4 shadow-soft hover:shadow-medium transition-shadow cursor-pointer group">
                <span className={`text-2xl font-black w-8 ${item.rank <= 3 ? "text-accent" : "text-muted-foreground"}`}>
                  {item.rank}
                </span>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold truncate">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.area}</p>
                </div>
                <span className="text-sm text-muted-foreground font-medium">{item.views} views</span>
                <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-accent transition-colors" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Photo strip */}
      <section className="py-12 overflow-hidden">
        <div className="flex gap-3 animate-scroll-strip" style={{ width: "200%" }}>
          {[...videos, ...videos].map((v, i) => (
            <img key={i} src={v.image} alt="" className="w-40 h-28 md:w-56 md:h-40 object-cover rounded-xl shrink-0" />
          ))}
        </div>
      </section>
    </div>
  );
};

export default VisitorTab;
