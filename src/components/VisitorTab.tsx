import { useState, useCallback } from "react";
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

// ===== AREAS & SUB-LOCATIONS =====
const areas = [
  { id: "haneda", label: "羽田空港" },
  { id: "aomono", label: "青物横丁" },
  { id: "oimachi", label: "大井町" },
];

const areaSubLocations: Record<string, { id: string; label: string }[]> = {
  haneda: [
    { id: "haneda-t1", label: "ターミナル1" },
    { id: "haneda-t2", label: "ターミナル2" },
    { id: "haneda-t3", label: "ターミナル3" },
  ],
  aomono: [{ id: "aomono-east", label: "青物横丁" }],
  oimachi: [{ id: "oimachi-east", label: "大井町" }],
};

const genres = [
  { id: "yakiniku", label: "焼肉" },
  { id: "sushi", label: "寿司" },
  { id: "izakaya", label: "居酒屋" },
  { id: "ramen", label: "ラーメン" },
  { id: "italian", label: "イタリアン" },
  { id: "cafe", label: "カフェ" },
];

// ===== REAL VIDEO URLs =====
const VIDEO_BASE = "https://hqnsakexmqjtsewymbgk.supabase.co/storage/v1/object/public/videos/shops";

// ===== RESTAURANT DATA =====
const t1: Restaurant[] = [
  { id: 101, name: "カレーうどん専門店 cuud", image: foodThumb1, area: "羽田空港T1", rating: 4.3, price: "¥1,000〜", shopId: "8ee7f07e-4ac5-4e36-ba9b-c36f587240e3", videoUrl: `${VIDEO_BASE}/cuud.mp4` },
  { id: 102, name: "焼肉 新宿幸永", image: foodThumb2, area: "羽田空港T1", rating: 4.5, price: "¥1,500〜" },
  { id: 103, name: "ラーメン ずんどう屋", image: foodThumb3, area: "羽田空港T1", rating: 4.2, price: "¥900〜", shopId: "8ee7f07e-4ac5-4e36-ba9b-c36f587240e3", videoUrl: `${VIDEO_BASE}/zundouya.mp4` },
  { id: 104, name: "吉野家 羽田空港第1ターミナル店", image: foodThumb4, area: "羽田空港T1", rating: 3.8, price: "¥500〜" },
  { id: 105, name: "てんや 羽田空港第1ターミナル店", image: foodThumb5, area: "羽田空港T1", rating: 4.0, price: "¥600〜", videoUrl: `${VIDEO_BASE}/tenya_haneda_t1.mp4` },
  { id: 106, name: "リンガーハットプレミアム", image: foodThumb6, area: "羽田空港T1", rating: 4.1, price: "¥950〜" },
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

const oimachiEast: Restaurant[] = [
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
  "oimachi-east": [
    { label: "今すぐ空席あり🔥", restaurants: [oimachiEast[0], oimachiEast[1], oimachiEast[2]] },
  ],
};

const VisitorTab = () => {
  const [selectedArea, setSelectedArea] = useState("haneda");
  const [selectedSubLocation, setSelectedSubLocation] = useState("haneda-t1");
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [activeRankingIdx, setActiveRankingIdx] = useState(0);

  const currentSubLocations = areaSubLocations[selectedArea] || [];
  const currentRankings = rankingGroups[selectedSubLocation] || rankingGroups["haneda-t1"];
  const currentGroup = currentRankings[activeRankingIdx % currentRankings.length];

  const handleAreaChange = (areaId: string) => {
    setSelectedArea(areaId);
    const subs = areaSubLocations[areaId];
    if (subs?.length) setSelectedSubLocation(subs[0].id);
    setActiveRankingIdx(0);
  };

  const handleSubLocationChange = (subId: string) => {
    setSelectedSubLocation(subId);
    setActiveRankingIdx(0);
  };

  const nextRanking = useCallback(() => {
    setActiveRankingIdx((prev) => (prev + 1) % currentRankings.length);
  }, [currentRankings.length]);

  const prevRanking = useCallback(() => {
    setActiveRankingIdx((prev) => (prev - 1 + currentRankings.length) % currentRankings.length);
  }, [currentRankings.length]);

  return (
    <div className="flex flex-col lg:flex-row" style={{ height: "calc(100vh - 56px)" }}>
      {/* Left sidebar: filters (desktop only) */}
      <aside className="hidden lg:flex flex-col gap-6 w-64 shrink-0 p-5 overflow-y-auto section-dark">
        <div>
          <h3 className="text-sm font-black text-white/60 mb-3 tracking-wider">場所を選択</h3>
          <div className="flex flex-col gap-1.5">
            {areas.map((area) => (
              <button
                key={area.id}
                onClick={() => handleAreaChange(area.id)}
                className="text-left px-4 py-2.5 rounded-xl text-sm font-bold transition-all"
                style={{
                  background: selectedArea === area.id ? "hsl(45 100% 50%)" : "transparent",
                  color: selectedArea === area.id ? "hsl(0 0% 7%)" : "hsl(0 0% 80%)",
                  border: selectedArea === area.id ? "none" : "1px solid hsla(0, 0%, 100%, 0.1)",
                }}
              >
                {area.label}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-1 mt-2 ml-3">
            {currentSubLocations.map((sub) => (
              <button
                key={sub.id}
                onClick={() => handleSubLocationChange(sub.id)}
                className="text-left px-3 py-2 rounded-lg text-xs font-bold transition-all"
                style={{
                  background: selectedSubLocation === sub.id ? "hsla(0, 0%, 100%, 0.15)" : "transparent",
                  color: selectedSubLocation === sub.id ? "hsl(0 0% 100%)" : "hsl(0 0% 60%)",
                }}
              >
                {sub.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <h3 className="text-sm font-black text-white/60 mb-3 tracking-wider">ジャンル</h3>
          <div className="flex flex-col gap-1.5">
            {genres.map((g) => (
              <button
                key={g.id}
                className="text-left px-4 py-2.5 rounded-xl text-sm font-bold transition-all text-white/70 hover:text-white hover:bg-white/10"
                style={{ border: "1px solid hsla(0, 0%, 100%, 0.1)" }}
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
          {/* Mobile filter overlay */}
          <MobileFilterOverlay
            areas={areas}
            selectedArea={selectedArea}
            subLocations={currentSubLocations}
            selectedSubLocation={selectedSubLocation}
            genres={genres}
            onAreaChange={handleAreaChange}
            onSubLocationChange={handleSubLocationChange}
          />

          <VideoFeed
            restaurants={currentGroup.restaurants}
            onRestaurantClick={(r) => setSelectedRestaurant(r)}
            rankingLabel={currentGroup.label}
            onNextRanking={nextRanking}
            onPrevRanking={prevRanking}
            allRankings={currentRankings}
            activeRankingIdx={activeRankingIdx % currentRankings.length}
            onRankingSelect={setActiveRankingIdx}
          />
        </div>
      </main>

      {/* Creator strip (mobile) */}
      <div className="lg:hidden">
        <CreatorStrip />
      </div>

      <RecommendPopup />

      <RestaurantDetailModal
        restaurant={selectedRestaurant}
        open={!!selectedRestaurant}
        onOpenChange={(open) => { if (!open) setSelectedRestaurant(null); }}
      />
    </div>
  );
};

export default VisitorTab;
