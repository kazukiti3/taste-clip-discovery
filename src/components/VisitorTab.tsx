import { useState, useCallback } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import type { Restaurant } from "@/components/RankingStack";
import RestaurantDetailModal from "@/components/RestaurantDetailModal";
import VideoFeed from "@/components/VideoFeed";
import CreatorStrip from "@/components/CreatorStrip";
import RecommendPopup from "@/components/RecommendPopup";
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

// Flat helpers for MobileFilterOverlay compatibility
const flatAreas = areaTree.map(a => ({ id: a.id, label: a.label }));

const VisitorTab = () => {
  const [selectedParent, setSelectedParent] = useState("haneda");
  const [selectedChild, setSelectedChild] = useState("haneda-t1");
  const [expandedAreas, setExpandedAreas] = useState<Record<string, boolean>>({ haneda: true });
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [activeRankingIdx, setActiveRankingIdx] = useState(0);

  const currentRankings = rankingGroups[selectedChild] || rankingGroups["haneda-t1"];
  const currentGroup = currentRankings[activeRankingIdx % currentRankings.length];

  const currentParentNode = areaTree.find(a => a.id === selectedParent);
  const currentSubLocations = currentParentNode?.children?.map(c => ({ id: c.id, label: c.label })) || [];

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
    setActiveRankingIdx(0);
  };

  const handleChildClick = (childId: string) => {
    setSelectedChild(childId);
    setActiveRankingIdx(0);
  };

  const handleAreaChange = (areaId: string) => handleParentClick(areaId);
  const handleSubLocationChange = (subId: string) => handleChildClick(subId);

  const nextRanking = useCallback(() => {
    setActiveRankingIdx(prev => (prev + 1) % currentRankings.length);
  }, [currentRankings.length]);

  const prevRanking = useCallback(() => {
    setActiveRankingIdx(prev => (prev - 1 + currentRankings.length) % currentRankings.length);
  }, [currentRankings.length]);

  return (
    <div className="flex flex-col lg:flex-row" style={{ height: "calc(100vh - 56px)" }}>
      {/* Left sidebar: hierarchical area nav (desktop) */}
      <aside className="hidden lg:flex flex-col gap-5 w-64 shrink-0 p-5 overflow-y-auto section-dark">
        <div>
          <h3 className="text-xs font-black tracking-wider mb-3" style={{ color: "hsla(0,0%,100%,0.4)" }}>エリアを選択</h3>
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
                      background: isParentActive ? "hsl(45 100% 50%)" : "transparent",
                      color: isParentActive ? "hsl(0 0% 7%)" : "hsla(0,0%,100%,0.7)",
                    }}
                  >
                    <span>{area.label}</span>
                    {area.children && area.children.length > 1 && (
                      <span className="transition-transform" style={{ transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)", transitionDuration: "200ms" }}>
                        <ChevronDown className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </button>
                  {/* Children */}
                  {area.children && area.children.length > 1 && (
                    <div
                      className="overflow-hidden transition-all"
                      style={{
                        maxHeight: isExpanded ? `${area.children.length * 40}px` : "0",
                        opacity: isExpanded ? 1 : 0,
                        transitionDuration: "200ms",
                      }}
                    >
                      <div className="ml-3 mt-0.5 flex flex-col gap-0.5 border-l border-white/10 pl-2">
                        {area.children.map(child => {
                          const isChildActive = selectedChild === child.id;
                          return (
                            <button
                              key={child.id}
                              onClick={() => handleChildClick(child.id)}
                              className="text-left px-3 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5"
                              style={{
                                background: isChildActive ? "hsla(0,0%,100%,0.12)" : "transparent",
                                color: isChildActive ? "hsl(0 0% 100%)" : "hsla(0,0%,100%,0.45)",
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
          <h3 className="text-xs font-black tracking-wider mb-3" style={{ color: "hsla(0,0%,100%,0.4)" }}>ジャンル</h3>
          <div className="flex flex-col gap-1">
            {genres.map(g => (
              <button key={g.id}
                className="text-left px-3 py-2.5 rounded-xl text-sm font-bold transition-all"
                style={{ color: "hsla(0,0%,100%,0.6)", border: "1px solid hsla(0,0%,100%,0.08)" }}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Center: video feed */}
      <main className="flex-1 flex items-center justify-center overflow-hidden" style={{ background: "hsl(0 0% 4%)" }}>
        <div className="relative h-full w-full max-w-[500px]" style={{ aspectRatio: "9/16", maxHeight: "100%" }}>
          <MobileFilterOverlay
            areas={flatAreas}
            selectedArea={selectedParent}
            subLocations={currentSubLocations}
            selectedSubLocation={selectedChild}
            genres={genres}
            onAreaChange={handleAreaChange}
            onSubLocationChange={handleSubLocationChange}
          />
          <VideoFeed
            restaurants={currentGroup.restaurants}
            onRestaurantClick={r => setSelectedRestaurant(r)}
            rankingLabel={currentGroup.label}
            onNextRanking={nextRanking}
            onPrevRanking={prevRanking}
            allRankings={currentRankings}
            activeRankingIdx={activeRankingIdx % currentRankings.length}
            onRankingSelect={setActiveRankingIdx}
          />
        </div>
      </main>

      <div className="lg:hidden"><CreatorStrip /></div>
      <RecommendPopup />
      <RestaurantDetailModal
        restaurant={selectedRestaurant}
        open={!!selectedRestaurant}
        onOpenChange={open => { if (!open) setSelectedRestaurant(null); }}
      />
    </div>
  );
};

export default VisitorTab;
