import { useState, useRef, useEffect } from "react";
import { ChevronDown, ChevronRight, Volume2, VolumeX, Play } from "lucide-react";
import type { Restaurant } from "@/components/RankingStack";
import RestaurantDetailModal from "@/components/RestaurantDetailModal";
import BottomNav from "@/components/BottomNav";
import MobileFilterOverlay from "@/components/MobileFilterOverlay";
import foodThumb1 from "@/assets/food-thumb-1.jpg";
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
    id: "haneda", label: "羽田空港",
    children: [
      { id: "haneda-t1", label: "ターミナル1" },
      { id: "haneda-t2", label: "ターミナル2" },
      { id: "haneda-t3", label: "ターミナル3" },
    ],
  },
  {
    id: "oimachi", label: "大井町",
    children: [
      { id: "oimachi-west", label: "西口" },
      { id: "oimachi-east", label: "東口" },
      { id: "oimachi-food", label: "飲食街" },
    ],
  },
  {
    id: "aomono", label: "青物横丁",
    children: [
      { id: "aomono-east", label: "青物横丁" },
    ],
  },
];

const genres = [
  { id: "yakiniku", label: "焼肉" },
  { id: "sushi", label: "寿司" },
  { id: "izakaya", label: "居酒屋" },
  { id: "ramen", label: "ラーメン" },
  { id: "italian", label: "イタリアン" },
  { id: "cafe", label: "カフェ" },
];

const VIDEO_BASE = "https://hqnsakexmqjtsewymbgk.supabase.co/storage/v1/object/public/videos/shops";

const t1: Restaurant[] = [
  { id: 101, name: "カレーうどん専門店 cuud", image: foodThumb1, area: "羽田空港T1", rating: 4.3, price: "¥1,000〜", shopId: "8ee7f07e-4ac5-4e36-ba9b-c36f587240e3", videoUrl: `${VIDEO_BASE}/cuud.mp4` },
  { id: 102, name: "焼肉 新宿幸永", image: foodThumb2, area: "羽田空港T1", rating: 4.5, price: "¥1,500〜", videoUrl: `${VIDEO_BASE}/yakiniku.mp4` },
  { id: 103, name: "ラーメン ずんどう屋", image: foodThumb3, area: "羽田空港T1", rating: 4.2, price: "¥900〜", shopId: "8ee7f07e-4ac5-4e36-ba9b-c36f587240e3", videoUrl: `${VIDEO_BASE}/zundouya.mp4` },
  { id: 104, name: "吉野家 羽田空港第1ターミナル店", image: foodThumb4, area: "羽田空港T1", rating: 3.8, price: "¥500〜", videoUrl: `${VIDEO_BASE}/yosinoya-t1.mp4` },
  { id: 105, name: "てんや 羽田空港第1ターミナル店", image: foodThumb5, area: "羽田空港T1", rating: 4.0, price: "¥600〜", videoUrl: `${VIDEO_BASE}/tenya_haneda_t1.mp4` },
  { id: 106, name: "リンガーハットプレミアム", image: foodThumb6, area: "羽田空港T1", rating: 4.1, price: "¥950〜", videoUrl: `${VIDEO_BASE}/ringarhat.mp4` },
];

const t2: Restaurant[] = [
  { id: 201, name: "エアポートグリル＆バール", image: foodThumb2, area: "羽田空港T2", rating: 4.4, price: "¥1,300〜" },
  { id: 202, name: "ミセスイスタンブール", image: foodThumb3, area: "羽田空港T2", rating: 4.3, price: "¥1,200〜" },
  { id: 203, name: "餃子とタンメン 天", image: foodThumb1, area: "羽田空港T2", rating: 4.1, price: "¥850〜" },
];

const t3: Restaurant[] = [
  { id: 301, name: "人形町今半 羽田空港店", image: foodThumb4, area: "羽田空港T3", rating: 4.7, price: "¥2,500〜" },
  { id: 302, name: "お好み焼き 町や。", image: foodThumb2, area: "羽田空港T3", rating: 4.2, price: "¥1,000〜" },
  { id: 303, name: "せたが屋 羽田国際線店", image: foodThumb3, area: "羽田空港T3", rating: 4.4, price: "¥950〜" },
];

const aomonoEast: Restaurant[] = [
  { id: 401, name: "まこと家", image: foodThumb1, area: "青物横丁", rating: 4.3, price: "¥900〜" },
  { id: 402, name: "なぎちゃんラーメン", image: foodThumb2, area: "青物横丁", rating: 4.1, price: "¥950〜" },
  { id: 403, name: "餃子酒場", image: foodThumb3, area: "青物横丁", rating: 4.2, price: "¥600〜" },
];

const oimachiData: Restaurant[] = [
  { id: 501, name: "魚箱 大井町店", image: foodThumb4, area: "大井町", rating: 4.5, price: "¥1,200〜" },
  { id: 502, name: "土間土間 大井町店", image: foodThumb2, area: "大井町", rating: 4.0, price: "¥900〜" },
  { id: 503, name: "大井町バル横丁", image: foodThumb3, area: "大井町", rating: 4.3, price: "¥800〜" },
];

const rankingGroups: Record<string, { label: string; restaurants: Restaurant[] }[]> = {
  "haneda-t1": [
    { label: "今すぐ空席あり🔥", restaurants: [t1[0], t1[2], t1[4]] },
    { label: "コスパ最強💰", restaurants: [t1[3], t1[1], t1[5]] },
    { label: "人気ランキング👑", restaurants: [t1[1], t1[0], t1[2]] },
  ],
  "haneda-t2": [
    { label: "今すぐ空席あり🔥", restaurants: [t2[0], t2[1], t2[2]] },
    { label: "人気ランキング👑", restaurants: [t2[1], t2[2], t2[0]] },
  ],
  "haneda-t3": [
    { label: "今すぐ空席あり🔥", restaurants: [t3[0], t3[1], t3[2]] },
    { label: "人気ランキング👑", restaurants: [t3[2], t3[0], t3[1]] },
  ],
  "aomono-east": [
    { label: "今すぐ空席あり🔥", restaurants: [aomonoEast[0], aomonoEast[1], aomonoEast[2]] },
  ],
  "oimachi-west": [
    { label: "今すぐ空席あり🔥", restaurants: [oimachiData[0], oimachiData[1], oimachiData[2]] },
  ],
  "oimachi-east": [
    { label: "今すぐ空席あり🔥", restaurants: [oimachiData[0], oimachiData[1], oimachiData[2]] },
  ],
  "oimachi-food": [
    { label: "今すぐ空席あり🔥", restaurants: [oimachiData[0], oimachiData[1], oimachiData[2]] },
  ],
};

const flatAreas = areaTree.map(a => ({ id: a.id, label: a.label }));

// ===== THUMBNAIL CARD =====
const ShopThumbnail = ({
  restaurant,
  isActive,
  rank,
  onClick,
}: {
  restaurant: Restaurant;
  isActive: boolean;
  rank?: number;
  onClick: () => void;
}) => (
  <button
    onClick={onClick}
    className="flex flex-col items-center gap-1 transition-all"
    style={{ minWidth: 90 }}
  >
    <div
      className="relative w-20 h-20 rounded-xl overflow-hidden transition-all"
      style={{
        border: isActive
          ? "2.5px solid hsl(145, 63%, 42%)"
          : "2px solid hsla(0, 0%, 100%, 0.1)",
        boxShadow: isActive
          ? "0 0 12px hsla(145, 63%, 42%, 0.4)"
          : "0 2px 8px hsla(0, 0%, 0%, 0.3)",
      }}
    >
      <img src={restaurant.image} alt={restaurant.name} className="w-full h-full object-cover" />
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
    </div>
    <span
      className="text-[10px] font-bold text-center leading-tight max-w-[80px] truncate"
      style={{
        color: isActive ? "hsl(145, 63%, 55%)" : "hsla(0, 0%, 100%, 0.7)",
      }}
    >
      {restaurant.name}
    </span>
  </button>
);

// ===== MAIN COMPONENT =====
const VisitorTab = () => {
  const [selectedParent, setSelectedParent] = useState("haneda");
  const [selectedChild, setSelectedChild] = useState("haneda-t1");
  const [expandedAreas, setExpandedAreas] = useState<Record<string, boolean>>({ haneda: true });
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [activeShopId, setActiveShopId] = useState<number | null>(null);
  const [muted, setMuted] = useState(true);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const currentRankings = rankingGroups[selectedChild] || rankingGroups["haneda-t1"];

  // Get all unique restaurants for current area
  const allRestaurants = currentRankings.flatMap(rk => rk.restaurants);
  const uniqueRestaurants = allRestaurants.filter(
    (r, i, self) => self.findIndex(s => s.id === r.id) === i
  );

  // Current video restaurant
  const activeRestaurant = activeShopId
    ? uniqueRestaurants.find(r => r.id === activeShopId)
    : uniqueRestaurants[0];

  const videoSrc = activeRestaurant?.videoUrl || "https://videos.pexels.com/video-files/3195394/3195394-sd_640_360_25fps.mp4";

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
    setActiveShopId(null);
  };

  const handleChildClick = (childId: string) => {
    setSelectedChild(childId);
    setActiveShopId(null);
  };

  const handleThumbnailClick = (restaurant: Restaurant) => {
    setActiveShopId(restaurant.id);
  };

  const handleShopTap = (restaurant: Restaurant) => {
    setSelectedRestaurant(restaurant);
  };

  return (
    <div className="flex flex-col lg:flex-row" style={{ minHeight: "calc(100vh - 56px)" }}>
      {/* Left sidebar: hierarchical area nav (desktop) */}
      <aside className="hidden lg:flex flex-col gap-5 w-64 shrink-0 p-5 overflow-y-auto section-dark">
        <div>
          <h3 className="text-xs font-black tracking-wider mb-3" style={{ color: "hsla(0, 0%, 100%, 0.4)" }}>エリアを選択</h3>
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
          <h3 className="text-xs font-black tracking-wider mb-3" style={{ color: "hsla(0, 0%, 100%, 0.4)" }}>ジャンル</h3>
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
          {/* Mobile filter overlay */}
          <div className="relative">
            <div className="lg:hidden px-3 pt-3">
              <MobileFilterOverlay
                areas={flatAreas}
                selectedArea={selectedParent}
                subLocations={currentSubLocations}
                selectedSubLocation={selectedChild}
                genres={genres}
                onAreaChange={handleParentClick}
                onSubLocationChange={handleChildClick}
              />
            </div>
          </div>

          {/* Filter chips (mobile) */}
          <div className="lg:hidden px-3 pt-3 flex gap-2 overflow-x-auto no-scrollbar">
            {currentSubLocations.map(sub => (
              <button
                key={sub.id}
                onClick={() => handleChildClick(sub.id)}
                className="shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition-all"
                style={{
                  background: selectedChild === sub.id ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.08)",
                  color: selectedChild === sub.id ? "hsl(0, 0%, 7%)" : "hsla(0, 0%, 100%, 0.6)",
                }}
              >
                {sub.label}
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
              onClick={() => activeRestaurant && handleShopTap(activeRestaurant)}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

            {/* Play indicator */}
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

            {/* Shop name overlay */}
            {activeRestaurant && (
              <div className="absolute bottom-3 left-3 right-3 pointer-events-none">
                <p className="text-sm font-black text-white drop-shadow-lg">{activeRestaurant.name}</p>
                <p className="text-[10px] text-white/60">{activeRestaurant.area} · {activeRestaurant.price}</p>
              </div>
            )}
          </div>

          {/* ===== RANKING SECTIONS (thumbnail grids) ===== */}
          {currentRankings.map((ranking, ri) => (
            <div key={ri} className="mt-5 px-3">
              {/* Section header */}
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-black text-white">{ranking.label}</h3>
              </div>

              {/* Thumbnail grid - horizontal scroll */}
              <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
                {ranking.restaurants.slice(0, 3).map((restaurant, idx) => (
                  <ShopThumbnail
                    key={restaurant.id}
                    restaurant={restaurant}
                    isActive={activeShopId === restaurant.id}
                    rank={idx}
                    onClick={() => handleThumbnailClick(restaurant)}
                  />
                ))}
              </div>
            </div>
          ))}

          {/* Tap hint */}
          <div className="flex justify-center mt-6 mb-4">
            <span className="text-[10px] font-bold px-3 py-1.5 rounded-full" style={{ background: "hsla(0, 0%, 100%, 0.06)", color: "hsla(0, 0%, 100%, 0.35)" }}>
              サムネイルをタップ → 動画再生 → タップで予約
            </span>
          </div>
        </div>
      </main>

      {/* Bottom navigation (mobile) */}
      <BottomNav />

      {/* Restaurant detail modal (opens on video/thumbnail double-tap) */}
      <RestaurantDetailModal
        restaurant={selectedRestaurant}
        open={!!selectedRestaurant}
        onOpenChange={open => { if (!open) setSelectedRestaurant(null); }}
      />
    </div>
  );
};

export default VisitorTab;
