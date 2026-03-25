import { useState, useRef, useEffect } from "react";
import { ChevronDown, ChevronRight, Volume2, VolumeX, Play, Sun, Moon, Users, MapPin, Zap, Heart, Coins, Baby } from "lucide-react";
import type { Restaurant } from "@/components/RankingStack";
import RestaurantDetailModal from "@/components/RestaurantDetailModal";
import BottomNav from "@/components/BottomNav";
import MobileFilterOverlay from "@/components/MobileFilterOverlay";
import foodThumb1 from "@/assets/food-thumb-1.jpg";
import goroichiThumb from "@/assets/goroichi-thumbnail.png";
import foodThumb2 from "@/assets/food-thumb-2.jpg";
import foodThumb3 from "@/assets/food-thumb-3.jpg";
import foodThumb4 from "@/assets/food-thumb-4.jpg";
import foodThumb5 from "@/assets/food-thumb-5.jpg";
import foodThumb6 from "@/assets/food-thumb-6.jpg";

// ===== HIERARCHICAL AREAS =====
interface AreaNode {
  id: string;
  label: string;
  children?: AreaNode[];
}

const areaTree: AreaNode[] = [
  {
    id: "lethanhtôn", label: "Lê Thánh Tôn",
    children: [
      { id: "ltt-japanese", label: "Japanese Town" },
      { id: "ltt-local", label: "Local Food" },
      { id: "ltt-bar", label: "Bar & Cafe" },
    ],
  },
  {
    id: "phamvietchanh", label: "Phạm Viết Chánh",
    children: [
      { id: "pvc-street", label: "Street Food" },
      { id: "pvc-restaurant", label: "Restaurants" },
    ],
  },
];

const genres = [
  { id: "yakitori", label: "焼き鳥" },
  { id: "yakiniku", label: "焼肉" },
  { id: "sushi", label: "寿司" },
  { id: "izakaya", label: "居酒屋" },
  { id: "vietnamese", label: "ベトナム料理" },
  { id: "ramen", label: "ラーメン" },
  { id: "udon", label: "うどん" },
  { id: "curry", label: "カレー" },
  { id: "cafe", label: "カフェ" },
  { id: "bar", label: "バー" },
  { id: "seafood", label: "海鮮" },
  { id: "teppanyaki", label: "鉄板焼き" },
  { id: "pho", label: "フォー" },
  { id: "banhmi", label: "バインミー" },
];

const VIDEO_BASE = "https://hqnsakexmqjtsewymbgk.supabase.co/storage/v1/object/public/videos/shops";

// ===== Lê Thánh Tôn restaurants =====
const lttJapanese: Restaurant[] = [
  { id: 101, name: "Gyu-Kaku Japanese BBQ", image: foodThumb1, area: "Lê Thánh Tôn", rating: 4.5, price: "¥2,100〜 / 350,000₫〜", videoUrl: `${VIDEO_BASE}/yakiniku.mp4` },
  { id: 102, name: "Fujiro Japanese Restaurant", image: foodThumb2, area: "Lê Thánh Tôn", rating: 4.3, price: "¥2,400〜 / 400,000₫〜", videoUrl: `${VIDEO_BASE}/cuud.mp4` },
  { id: 103, name: "Yoshinoya Lê Thánh Tôn", image: foodThumb3, area: "Lê Thánh Tôn", rating: 4.0, price: "¥720〜 / 120,000₫〜", videoUrl: `${VIDEO_BASE}/yosinoya-t1.mp4` },
  { id: 104, name: "Ichiban Sushi", image: foodThumb4, area: "Lê Thánh Tôn", rating: 4.2, price: "¥1,500〜 / 250,000₫〜", videoUrl: `${VIDEO_BASE}/zundouya.mp4` },
  { id: 105, name: "Marukame Udon", image: foodThumb5, area: "Lê Thánh Tôn", rating: 4.4, price: "¥540〜 / 90,000₫〜", videoUrl: `${VIDEO_BASE}/tenya_haneda_t1.mp4` },
  { id: 106, name: "Tokyo Deli", image: foodThumb6, area: "Lê Thánh Tôn", rating: 4.1, price: "¥1,080〜 / 180,000₫〜", videoUrl: `${VIDEO_BASE}/ringarhat.mp4` },
];

const lttLocal: Restaurant[] = [
  { id: 201, name: "Bếp Mẹ Ỉn", image: foodThumb2, area: "Lê Thánh Tôn", rating: 4.6, price: "¥480〜 / 80,000₫〜" },
  { id: 202, name: "Phở Hùng", image: foodThumb3, area: "Lê Thánh Tôn", rating: 4.2, price: "¥360〜 / 60,000₫〜" },
  { id: 203, name: "Cơm Tấm Bụi Sài Gòn", image: foodThumb1, area: "Lê Thánh Tôn", rating: 4.3, price: "¥300〜 / 50,000₫〜" },
];

const lttBar: Restaurant[] = [
  { id: 301, name: "The Racha Room", image: foodThumb4, area: "Lê Thánh Tôn", rating: 4.5, price: "¥1,200〜 / 200,000₫〜" },
  { id: 302, name: "Cafe Apartment", image: foodThumb5, area: "Lê Thánh Tôn", rating: 4.4, price: "¥480〜 / 80,000₫〜" },
  { id: 303, name: "Saigon Saigon Bar", image: foodThumb6, area: "Lê Thánh Tôn", rating: 4.3, price: "¥900〜 / 150,000₫〜" },
];

// ===== Phạm Viết Chánh restaurants =====
const pvcGoroichi: Restaurant = { id: 600, name: "Goroichi", image: goroichiThumb, area: "Phạm Viết Chánh", rating: 4.8, price: "¥1,800〜 / 300,000₫〜", videoUrl: `${VIDEO_BASE}/yakiniku.mp4` };

const pvcStreet: Restaurant[] = [
  { id: 401, name: "Captain Phook", image: foodThumb1, area: "Phạm Viết Chánh", rating: 4.4, price: "¥420〜 / 70,000₫〜" },
  { id: 402, name: "Bánh Mì Phú Duy", image: foodThumb2, area: "Phạm Viết Chánh", rating: 4.7, price: "¥150〜 / 25,000₫〜" },
  { id: 403, name: "Cơm Gà Tam Kỳ Hồng Nga", image: foodThumb3, area: "Phạm Viết Chánh", rating: 4.5, price: "¥270〜 / 45,000₫〜" },
];

const pvcRestaurant: Restaurant[] = [
  { id: 501, name: "Quán Bụi Garden", image: foodThumb4, area: "Phạm Viết Chánh", rating: 4.5, price: "¥900〜 / 150,000₫〜" },
  { id: 502, name: "Hủ Tiếu Nam Vang Liến", image: foodThumb5, area: "Phạm Viết Chánh", rating: 4.3, price: "¥300〜 / 50,000₫〜" },
  { id: 503, name: "Bún Bò Huế Đông Ba", image: foodThumb6, area: "Phạm Viết Chánh", rating: 4.4, price: "¥330〜 / 55,000₫〜" },
];

const rankingGroups: Record<string, { label: string; restaurants: Restaurant[] }[]> = {
  "ltt-japanese": [
    { label: "今すぐ入れるお店 🔥", restaurants: [lttJapanese[0], lttJapanese[2], lttJapanese[4], lttJapanese[1], lttJapanese[5], lttJapanese[3], ...lttLocal.slice(0, 2), ...lttBar.slice(0, 2)] },
    { label: "コスパ最強 💰", restaurants: [lttJapanese[2], lttJapanese[4], lttJapanese[5], lttJapanese[0], lttJapanese[3], lttJapanese[1], ...lttLocal.slice(0, 2), ...pvcStreet.slice(0, 2)] },
    { label: "人気ランキング 👑", restaurants: [lttJapanese[0], lttJapanese[1], lttJapanese[3], lttJapanese[4], lttJapanese[2], lttJapanese[5], ...lttBar.slice(0, 2), ...pvcRestaurant.slice(0, 2)] },
    { label: "充電コンセント 🔌", restaurants: [lttBar[1], lttJapanese[3], lttBar[0], lttJapanese[1], lttLocal[0], lttJapanese[0], ...pvcRestaurant.slice(0, 2), lttBar[2], lttJapanese[5]] },
    { label: "カップルに人気 💑", restaurants: [lttBar[0], lttBar[2], lttJapanese[0], lttJapanese[1], lttBar[1], lttLocal[0], lttJapanese[3], ...pvcRestaurant.slice(0, 2), lttJapanese[5]] },
    { label: "個室あり 🚪", restaurants: [lttJapanese[1], lttJapanese[0], lttBar[0], lttJapanese[3], lttJapanese[5], ...pvcRestaurant, ...lttLocal.slice(0, 2), ...lttBar.slice(1, 3)] },
    { label: "3,000円で満足 🍽️", restaurants: [lttJapanese[0], lttJapanese[3], lttJapanese[1], lttLocal[0], lttBar[0], lttJapanese[5], lttJapanese[4], lttLocal[2], ...pvcRestaurant.slice(0, 2)] },
    { label: "家族に人気 👨‍👩‍👧‍👦", restaurants: [lttJapanese[2], lttJapanese[4], lttJapanese[0], lttLocal[0], lttLocal[2], lttJapanese[1], ...pvcStreet.slice(0, 2), ...lttBar.slice(0, 2)] },
  ],
  "ltt-local": [
    { label: "今すぐ入れるお店 🔥", restaurants: [...lttLocal, ...lttJapanese.slice(0, 4), ...pvcStreet.slice(0, 3)] },
    { label: "人気ランキング 👑", restaurants: [lttLocal[0], lttLocal[2], lttLocal[1], ...lttBar, ...pvcRestaurant.slice(0, 2), ...lttJapanese.slice(0, 2)] },
    { label: "充電コンセント 🔌", restaurants: [lttBar[1], lttLocal[0], ...lttJapanese.slice(0, 3), lttBar[0], ...pvcRestaurant.slice(0, 2), lttLocal[1], lttLocal[2]] },
    { label: "カップルに人気 💑", restaurants: [lttBar[0], lttBar[2], lttLocal[0], ...lttJapanese.slice(0, 3), ...pvcRestaurant.slice(0, 2), lttLocal[2], lttBar[1]] },
    { label: "個室あり 🚪", restaurants: [lttLocal[0], ...lttJapanese.slice(0, 3), ...lttBar.slice(0, 2), ...pvcRestaurant.slice(0, 2), lttLocal[1], lttLocal[2]] },
    { label: "家族に人気 👨‍👩‍👧‍👦", restaurants: [lttLocal[2], lttLocal[0], ...lttJapanese.slice(0, 4), ...pvcStreet.slice(0, 2), lttLocal[1], lttBar[1]] },
  ],
  "ltt-bar": [
    { label: "今すぐ入れるお店 🔥", restaurants: [...lttBar, ...lttLocal, ...lttJapanese.slice(0, 4)] },
    { label: "人気ランキング 👑", restaurants: [lttBar[2], lttBar[0], lttBar[1], ...lttLocal, ...pvcStreet, ...lttJapanese.slice(0, 1)] },
    { label: "充電コンセント 🔌", restaurants: [lttBar[1], lttBar[0], ...lttLocal, lttBar[2], ...lttJapanese.slice(0, 3), ...pvcStreet.slice(0, 2)] },
    { label: "カップルに人気 💑", restaurants: [lttBar[0], lttBar[2], lttBar[1], ...lttLocal, ...lttJapanese.slice(0, 3), ...pvcRestaurant.slice(0, 2)] },
    { label: "3,000円で満足 🍽️", restaurants: [lttBar[1], lttBar[2], ...lttLocal, lttBar[0], ...lttJapanese.slice(2, 5), ...pvcStreet.slice(0, 2)] },
  ],
  "pvc-street": [
    { label: "今すぐ入れるお店 🔥", restaurants: [pvcGoroichi, ...pvcStreet, ...pvcRestaurant, ...lttLocal, ...lttJapanese.slice(0, 1)] },
    { label: "コスパ最強 💰", restaurants: [pvcStreet[1], pvcStreet[2], pvcGoroichi, pvcStreet[0], ...pvcRestaurant, ...lttJapanese.slice(2, 5), ...lttLocal.slice(0, 1)] },
    { label: "充電コンセント 🔌", restaurants: [pvcRestaurant[0], pvcGoroichi, ...pvcStreet, ...lttBar.slice(0, 2), ...lttJapanese.slice(0, 3), pvcRestaurant[1]] },
    { label: "カップルに人気 💑", restaurants: [pvcRestaurant[0], pvcGoroichi, ...pvcStreet.slice(0, 2), ...lttBar, ...lttJapanese.slice(0, 2), pvcRestaurant[2]] },
    { label: "個室あり 🚪", restaurants: [pvcGoroichi, pvcRestaurant[0], ...pvcStreet, ...lttJapanese.slice(0, 3), ...lttLocal.slice(0, 2), pvcRestaurant[1]] },
    { label: "家族に人気 👨‍👩‍👧‍👦", restaurants: [pvcGoroichi, pvcStreet[2], pvcRestaurant[0], ...pvcStreet.slice(0, 2), ...lttLocal, ...lttJapanese.slice(0, 2)] },
  ],
  "pvc-restaurant": [
    { label: "今すぐ入れるお店 🔥", restaurants: [pvcGoroichi, ...pvcRestaurant, ...pvcStreet, ...lttLocal, ...lttJapanese.slice(0, 1)] },
    { label: "人気ランキング 👑", restaurants: [pvcGoroichi, pvcRestaurant[0], pvcRestaurant[2], pvcRestaurant[1], ...pvcStreet, ...lttBar, ...lttJapanese.slice(0, 1)] },
    { label: "充電コンセント 🔌", restaurants: [pvcRestaurant[0], pvcGoroichi, ...pvcStreet.slice(0, 2), ...lttBar.slice(0, 2), ...lttJapanese.slice(0, 2), pvcRestaurant[1], pvcRestaurant[2]] },
    { label: "カップルに人気 💑", restaurants: [pvcRestaurant[0], pvcGoroichi, ...pvcStreet.slice(0, 2), ...lttBar, ...lttJapanese.slice(0, 2), pvcRestaurant[2]] },
    { label: "3,000円で満足 🍽️", restaurants: [pvcRestaurant[1], pvcRestaurant[2], pvcGoroichi, ...pvcStreet, pvcRestaurant[0], ...lttLocal, ...lttJapanese.slice(2, 4)] },
    { label: "個室あり 🚪", restaurants: [pvcGoroichi, pvcRestaurant[0], ...pvcStreet.slice(0, 2), ...lttJapanese.slice(0, 3), ...lttBar.slice(0, 2), pvcRestaurant[2]] },
  ],
};

const flatAreas = areaTree.map(a => ({ id: a.id, label: a.label }));

// ===== THUMBNAIL CARD =====
const ShopThumbnail = ({
  restaurant,
  rank,
  onClick,
}: {
  restaurant: Restaurant;
  rank?: number;
  onClick: () => void;
}) => (
  <button
    onClick={onClick}
    className="flex flex-col items-center transition-all shrink-0"
    style={{ width: 100 }}
  >
    <div
      className="relative w-full rounded-xl overflow-hidden transition-all"
      style={{
        aspectRatio: "16/9",
        border: "2px solid hsla(0, 0%, 100%, 0.1)",
        boxShadow: "0 2px 8px hsla(0, 0%, 0%, 0.3)",
      }}
    >
      <img src={restaurant.image} alt={restaurant.name} className="w-full h-full object-contain bg-black" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none" />
      {rank !== undefined && (
        <span
          className="absolute top-1 left-1 w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-black text-white"
          style={{
            background:
              rank === 0
                ? "linear-gradient(135deg, hsl(43, 96%, 56%), hsl(30, 100%, 50%))"
                : rank === 1
                ? "linear-gradient(135deg, hsl(0, 0%, 75%), hsl(0, 0%, 63%))"
                : "linear-gradient(135deg, hsl(25, 57%, 50%), hsl(15, 50%, 35%))",
          }}
        >
          {rank + 1}
        </span>
      )}
      <div className="absolute bottom-0 left-0 right-0 px-1.5 pb-1.5">
        <p className="text-[9px] font-bold text-white leading-tight line-clamp-2">{restaurant.name}</p>
        <p className="text-[8px] text-white/60 mt-0.5">{restaurant.price}</p>
      </div>
    </div>
  </button>
);

// ===== MAIN COMPONENT =====
const VisitorTab = () => {
  const [selectedParent, setSelectedParent] = useState("lethanhtôn");
  const [selectedChild, setSelectedChild] = useState("ltt-japanese");
  const [expandedAreas, setExpandedAreas] = useState<Record<string, boolean>>({ "lethanhtôn": true });
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [muted, setMuted] = useState(true);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [timeFilter, setTimeFilter] = useState<"lunch" | "dinner">("lunch");
  const [peopleCount, setPeopleCount] = useState(2);
  const [highlightRanking, setHighlightRanking] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const rankingRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Apply time filter: shuffle "Available Now" ranking based on lunch/dinner
  const currentRankings = (rankingGroups[selectedChild] || rankingGroups["ltt-japanese"]).map(ranking => {
    if (ranking.label.includes("今すぐ")) {
      // Reorder based on time filter to simulate availability changes
      const restaurants = [...ranking.restaurants];
      if (timeFilter === "dinner") {
        // Move izakaya/yakiniku-type restaurants up for dinner
        restaurants.sort((a, b) => {
          const dinnerNames = ["Goroichi", "Gyu-Kaku", "The Racha Room", "Saigon Saigon", "Quán Bụi"];
          const aScore = dinnerNames.some(n => a.name.includes(n)) ? -1 : 0;
          const bScore = dinnerNames.some(n => b.name.includes(n)) ? -1 : 0;
          return aScore - bScore;
        });
      }
      return { ...ranking, restaurants };
    }
    return ranking;
  });

  // Background video: use the first restaurant with a video
  const firstWithVideo = currentRankings
    .flatMap(rk => rk.restaurants)
    .find(r => r.videoUrl);
  const videoSrc = firstWithVideo?.videoUrl || "https://videos.pexels.com/video-files/3195394/3195394-sd_640_360_25fps.mp4";

  const currentParentNode = areaTree.find(a => a.id === selectedParent);
  const currentSubLocations = currentParentNode?.children?.map(c => ({ id: c.id, label: c.label })) || [];

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.load();
      videoRef.current.play().catch(() => {});
      setVideoPlaying(true);
    }
  }, [videoSrc]);

  const toggleExpand = (areaId: string) => {
    setExpandedAreas(prev => ({ ...prev, [areaId]: !prev[areaId] }));
  };

  const handleParentClick = (areaId: string) => {
    setSelectedParent(areaId);
    setExpandedAreas(prev => ({ ...prev, [areaId]: true }));
    const node = areaTree.find(a => a.id === areaId);
    if (node?.children?.length) {
      setSelectedChild(node.children[0].id);
    }
  };

  const handleChildClick = (childId: string) => {
    setSelectedChild(childId);
  };

  // Thumbnail tap → open restaurant detail modal directly
  const handleThumbnailClick = (restaurant: Restaurant) => {
    setSelectedRestaurant(restaurant);
  };

  return (
    <div className="flex flex-col lg:flex-row" style={{ minHeight: "calc(100vh - 56px)" }}>
      {/* Left sidebar: hierarchical area nav (desktop) */}
      <aside className="hidden lg:flex flex-col gap-5 w-64 shrink-0 p-5 overflow-y-auto section-dark">
        <div>
          <h3 className="text-xs font-black tracking-wider mb-3" style={{ color: "hsla(0, 0%, 100%, 0.4)" }}>Select Area</h3>
          <div className="flex flex-col gap-0.5">
            {areaTree.map(area => {
              const isParentActive = selectedParent === area.id;
              const isExpanded = expandedAreas[area.id];
              return (
                <div key={area.id}>
                  <button
                    onClick={() => { toggleExpand(area.id); handleParentClick(area.id); }}
                    className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-bold flex items-center justify-between transition-all"
                    style={{
                      background: isParentActive ? "hsl(45, 100%, 50%)" : "transparent",
                      color: isParentActive ? "hsl(0, 0%, 7%)" : "hsla(0, 0%, 100%, 0.7)",
                    }}
                  >
                    <span>{area.label}</span>
                    {area.children && area.children.length > 1 && (
                      <span className="transition-transform" style={{ transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)", transitionDuration: "200ms" }}>
                        <ChevronDown className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </button>
                  {area.children && area.children.length > 1 && (
                    <div
                      className="overflow-hidden transition-all"
                      style={{
                        maxHeight: isExpanded ? `${area.children.length * 40}px` : "0",
                        opacity: isExpanded ? 1 : 0,
                        transitionDuration: "200ms",
                      }}
                    >
                      <div className="ml-3 mt-0.5 flex flex-col gap-0.5 border-l pl-2" style={{ borderColor: "hsla(0, 0%, 100%, 0.1)" }}>
                        {area.children.map(child => {
                          const isChildActive = selectedChild === child.id;
                          return (
                            <button
                              key={child.id}
                              onClick={() => handleChildClick(child.id)}
                              className="text-left px-3 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5"
                              style={{
                                background: isChildActive ? "hsla(0, 0%, 100%, 0.12)" : "transparent",
                                color: isChildActive ? "hsl(0, 0%, 100%)" : "hsla(0, 0%, 100%, 0.45)",
                              }}
                            >
                              <ChevronRight className="w-3 h-3 shrink-0" style={{ opacity: isChildActive ? 1 : 0.4 }} />
                              {child.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Genres */}
        <div>
          <h3 className="text-xs font-black tracking-wider mb-3" style={{ color: "hsla(0, 0%, 100%, 0.4)" }}>Genre</h3>
          <div className="flex flex-col gap-1">
            {genres.map(g => (
              <button key={g.id}
                className="text-left px-3 py-2.5 rounded-xl text-sm font-bold transition-all"
                style={{ color: "hsla(0, 0%, 100%, 0.6)", border: "1px solid hsla(0, 0%, 100%, 0.08)" }}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Center: main content */}
      <main className="flex-1 overflow-y-auto pb-20 lg:pb-0" style={{ background: "hsl(0, 0%, 7%)" }}>
        <div className="max-w-[500px] mx-auto">
          {/* Mobile: ジャンル + quick icon buttons */}
          <div className="lg:hidden px-3 pt-2 flex gap-1.5 items-center overflow-x-auto no-scrollbar">
            <MobileFilterOverlay
              areas={flatAreas}
              selectedArea={selectedParent}
              subLocations={currentSubLocations}
              selectedSubLocation={selectedChild}
              genres={genres}
              onAreaChange={handleParentClick}
              onSubLocationChange={handleChildClick}
            />
            {/* Quick icon buttons */}
            {[
              { icon: Zap, label: "充電", ranking: "充電コンセント" },
              { icon: Heart, label: "カップル", ranking: "カップルに人気" },
              { icon: Coins, label: "コスパ", ranking: "コスパ最強" },
              { icon: Baby, label: "家族", ranking: "家族に人気" },
            ].map(({ icon: Icon, label, ranking }) => {
              const isActive = highlightRanking === ranking;
              return (
                <button
                  key={label}
                  onClick={() => {
                    const newVal = isActive ? null : ranking;
                    setHighlightRanking(newVal);
                    if (newVal) {
                      // Find and scroll to matching ranking
                      const matchKey = Object.keys(rankingRefs.current).find(k => k.includes(newVal));
                      const el = matchKey ? rankingRefs.current[matchKey] : null;
                      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
                    }
                  }}
                  className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-all"
                  style={{
                    background: isActive ? "hsla(45, 100%, 50%, 0.25)" : "hsla(0, 0%, 100%, 0.08)",
                    color: isActive ? "hsl(45, 100%, 60%)" : "hsla(0, 0%, 100%, 0.5)",
                    border: `1px solid ${isActive ? "hsla(45, 100%, 50%, 0.4)" : "hsla(0, 0%, 100%, 0.12)"}`,
                  }}
                  title={label}
                >
                  <Icon className="w-3.5 h-3.5" />
                </button>
              );
            })}
          </div>

          {/* ===== AREA BUTTONS (row 1) ===== */}
          <div className="flex items-center gap-2 px-3 mt-2">
            {areaTree.map(area => {
              const isActive = selectedParent === area.id;
              return (
                <button
                  key={area.id}
                  onClick={() => handleParentClick(area.id)}
                  className="flex-1 px-4 py-2.5 rounded-full text-xs font-black transition-all text-center"
                  style={{
                    background: isActive ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.08)",
                    color: isActive ? "hsl(0, 0%, 7%)" : "hsla(0, 0%, 100%, 0.6)",
                    border: `1px solid ${isActive ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.12)"}`,
                  }}
                >
                  {area.label}
                </button>
              );
            })}
          </div>

          {/* ===== TIME + PEOPLE FILTERS (row 2) ===== */}
          <div className="flex items-center gap-2 px-3 mt-1.5">
            <button
              onClick={() => setTimeFilter("lunch")}
              className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center transition-all"
              style={{
                background: timeFilter === "lunch" ? "hsla(45, 100%, 50%, 0.2)" : "hsla(0, 0%, 100%, 0.08)",
                color: timeFilter === "lunch" ? "hsl(45, 100%, 60%)" : "hsla(0, 0%, 100%, 0.5)",
                border: `1px solid ${timeFilter === "lunch" ? "hsla(45, 100%, 50%, 0.3)" : "hsla(0, 0%, 100%, 0.12)"}`,
              }}
            >
              <Sun className="w-4 h-4" />
            </button>
            <button
              onClick={() => setTimeFilter("dinner")}
              className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center transition-all"
              style={{
                background: timeFilter === "dinner" ? "hsla(220, 80%, 50%, 0.2)" : "hsla(0, 0%, 100%, 0.08)",
                color: timeFilter === "dinner" ? "hsl(220, 80%, 70%)" : "hsla(0, 0%, 100%, 0.5)",
                border: `1px solid ${timeFilter === "dinner" ? "hsla(220, 80%, 50%, 0.3)" : "hsla(0, 0%, 100%, 0.12)"}`,
              }}
            >
              <Moon className="w-4 h-4" />
            </button>

            <div className="w-px h-6 mx-0.5 shrink-0" style={{ background: "hsla(0, 0%, 100%, 0.12)" }} />

            {[1, 2, 3, 4].map(n => (
              <button
                key={n}
                onClick={() => setPeopleCount(n)}
                className="shrink-0 flex items-center gap-0.5 px-2.5 py-1.5 rounded-full text-[11px] font-bold transition-all"
                style={{
                  background: peopleCount === n ? "hsla(0, 0%, 100%, 0.18)" : "hsla(0, 0%, 100%, 0.08)",
                  color: peopleCount === n ? "hsl(0, 0%, 100%)" : "hsla(0, 0%, 100%, 0.5)",
                  border: `1px solid hsla(0, 0%, 100%, ${peopleCount === n ? '0.25' : '0.12'})`,
                }}
              >
                <Users className="w-3 h-3" />
                {n === 4 ? "4+" : n}
              </button>
            ))}
          </div>



          {/* ===== VIDEO PLAYBACK AREA ===== */}
          <div className="relative mx-3 mt-3 rounded-2xl overflow-hidden" style={{ aspectRatio: "16/9" }}>
            <video
              ref={videoRef}
              src={videoSrc}
              autoPlay
              loop
              muted={muted}
              playsInline
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

            {!videoPlaying && (
              <button
                onClick={() => {
                  videoRef.current?.play();
                  setVideoPlaying(true);
                }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <div className="w-14 h-14 rounded-full flex items-center justify-center" style={{ background: "hsla(0, 0%, 0%, 0.5)", backdropFilter: "blur(4px)" }}>
                  <Play className="w-6 h-6 text-white fill-white" />
                </div>
              </button>
            )}

            {/* Mute toggle */}
            <button
              onClick={() => setMuted(!muted)}
              className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center z-10"
              style={{ background: "hsla(0, 0%, 0%, 0.4)", backdropFilter: "blur(4px)" }}
            >
              {muted ? <VolumeX className="w-4 h-4 text-white" /> : <Volume2 className="w-4 h-4 text-white" />}
            </button>

            {/* Area label overlay */}
            <div className="absolute bottom-3 left-3 right-3 pointer-events-none">
              <p className="text-xs font-bold text-white/60">
                {currentParentNode?.label} · Ho Chi Minh City
              </p>
            </div>
          </div>

          {/* ===== RANKING SECTIONS (thumbnail grids) ===== */}
          {currentRankings.map((ranking, ri) => {
            // Extract ranking keyword for ref matching
            const refKey = ranking.label;
            return (
              <div
                key={ri}
                ref={el => { rankingRefs.current[refKey] = el; }}
                className={`${ri === 0 ? 'mt-3' : 'mt-1'} px-3 transition-all`}
                style={{
                  outline: highlightRanking && refKey.includes(highlightRanking) ? "2px solid hsla(45, 100%, 50%, 0.5)" : "none",
                  borderRadius: highlightRanking && refKey.includes(highlightRanking) ? "12px" : undefined,
                }}
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-black text-white">{ranking.label}</h3>
                </div>

                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                  {ranking.restaurants.slice(0, 10).map((restaurant, idx) => (
                    <ShopThumbnail
                      key={restaurant.id}
                      restaurant={restaurant}
                      rank={idx}
                      onClick={() => handleThumbnailClick(restaurant)}
                    />
                  ))}
                </div>
              </div>
            );
          })}

          {/* Tap hint */}
          <div className="flex justify-center mt-6 mb-4">
            <span className="text-[10px] font-bold px-3 py-1.5 rounded-full" style={{ background: "hsla(0, 0%, 100%, 0.06)", color: "hsla(0, 0%, 100%, 0.35)" }}>
              Tap thumbnail to view details & reserve
            </span>
          </div>
        </div>
      </main>

      {/* Bottom navigation (mobile) */}
      <BottomNav />

      {/* Restaurant detail modal */}
      <RestaurantDetailModal
        restaurant={selectedRestaurant}
        open={!!selectedRestaurant}
        onOpenChange={open => { if (!open) setSelectedRestaurant(null); }}
      />
    </div>
  );
};

export default VisitorTab;
