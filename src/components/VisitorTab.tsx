import { useState, useRef, useEffect, useMemo } from "react";
import { ChevronDown, ChevronRight, Volume2, VolumeX, Play, MapPin, Heart, Clock, User, Users as UsersIcon, CalendarCheck, Star, Sun, Moon, Search } from "lucide-react";
import QuickReservationModal from "@/components/QuickReservationModal";
import LocationStoriesModal from "@/components/LocationStoriesModal";
import { useLikes } from "@/hooks/useLikes";
import { useViewHistory } from "@/hooks/useViewHistory";
import type { Restaurant } from "@/components/RankingStack";
import RestaurantDetailModal from "@/components/RestaurantDetailModal";
import BottomNav from "@/components/BottomNav";
import MobileFilterOverlay from "@/components/MobileFilterOverlay";
import { useShops, ShopRow } from "@/hooks/useShops";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

import foodThumb1 from "@/assets/food-thumb-1.jpg";
import goroichiThumb from "@/assets/goroichi-thumbnail.png";
import foodThumb2 from "@/assets/food-thumb-2.jpg";
import foodThumb3 from "@/assets/food-thumb-3.jpg";
import foodThumb4 from "@/assets/food-thumb-4.jpg";
import foodThumb5 from "@/assets/food-thumb-5.jpg";
import foodThumb6 from "@/assets/food-thumb-6.jpg";
import iconPopular from "@/assets/icon-popular.png";
import iconCospa from "@/assets/icon-cospa.png";
import iconCharging from "@/assets/icon-charging.png";
import iconCouple from "@/assets/icon-couple.png";
import iconBudget from "@/assets/icon-budget.png";
import iconFamily from "@/assets/icon-family.png";
import iconStaff from "@/assets/icon-staff.png";

// Fallback images by name pattern
const fallbackImages: Record<string, string> = {
  "Goroichi": goroichiThumb,
};

const imageCycle = [foodThumb1, foodThumb2, foodThumb3, foodThumb4, foodThumb5, foodThumb6];

function getShopImage(shop: ShopRow, index: number): string {
  if (shop.image_url) return shop.image_url;
  if (fallbackImages[shop.name]) return fallbackImages[shop.name];
  return imageCycle[index % imageCycle.length];
}

function shopToRestaurant(shop: ShopRow, index: number): Restaurant {
  return {
    id: index, // numeric id for backward compat
    name: shop.name,
    image: getShopImage(shop, index),
    area: shop.area || "",
    rating: Number(shop.rating) || 4.0,
    price: shop.price_display || "",
    videoUrl: shop.video_url || undefined,
    shopId: shop.id,
  };
}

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
    id: "benthanh", label: "Bến Thành",
    children: [
      { id: "bt-vietnamese", label: "Vietnamese" },
      { id: "bt-international", label: "International" },
      { id: "bt-dining-bar", label: "Dining Bar" },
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

// Build ranking groups from DB shops grouped by sub_area
function buildRankingGroups(
  shopsBySubArea: Record<string, Restaurant[]>,
  allShops: Restaurant[],
  shopMap: Map<string, ShopRow>,
) {
  const get = (subArea: string) => shopsBySubArea[subArea] || [];
  const others = (exclude: string) => allShops.filter(s => !get(exclude).some(g => g.shopId === s.shopId));

  const makeRankings = (primary: Restaurant[], fill: Restaurant[]) => {
    const pad = (arr: Restaurant[]) => {
      const result = [...arr];
      for (const f of fill) {
        if (result.length >= 10) break;
        if (!result.some(r => r.shopId === f.shopId)) result.push(f);
      }
      return result.slice(0, 10);
    };

    const sorted = [...primary].sort((a, b) => b.rating - a.rating);
    const byCost = [...primary].sort((a, b) => (a.price || "").localeCompare(b.price || ""));

    // Filter by real DB boolean flags
    const withFlag = (list: Restaurant[], flag: keyof ShopRow) =>
      list.filter(r => r.shopId && shopMap?.get(r.shopId)?.[flag] === true);

    const privateRoom = withFlag(allShops, "has_private_room");
    const familyFriendly = withFlag(allShops, "is_family_friendly");
    const coupleFriendly = withFlag(allShops, "is_couple_friendly");
    const powerOutlets = withFlag(allShops, "has_power_outlets");

    // Budget ≤ 3000 yen
    const budget3000 = allShops.filter(r => {
      const shop = r.shopId ? shopMap?.get(r.shopId) : null;
      return shop && shop.average_budget_min != null && shop.average_budget_min <= 3000;
    });

    // Staff-rich: sort by staff_count/total_seats ratio (higher = better)
    const staffRich = [...allShops]
      .filter(r => {
        const shop = r.shopId ? shopMap?.get(r.shopId) : null;
        return shop && shop.staff_count && shop.total_seats && shop.total_seats > 0;
      })
      .sort((a, b) => {
        const sa = shopMap?.get(a.shopId!)!;
        const sb = shopMap?.get(b.shopId!)!;
        const ratioA = (sa.staff_count || 0) / (sa.total_seats || 1);
        const ratioB = (sb.staff_count || 0) / (sb.total_seats || 1);
        return ratioB - ratioA;
      });

    // Force specific ordering: put named restaurants first, then the rest
    const forceOrder = (list: Restaurant[], topNames: string[]) => {
      const top: Restaurant[] = [];
      const rest: Restaurant[] = [];
      for (const name of topNames) {
        const found = list.find(r => r.name === name);
        if (found) top.push(found);
      }
      for (const r of list) {
        if (!top.some(t => t.shopId === r.shopId)) rest.push(r);
      }
      return [...top, ...rest];
    };

    const availableNow = forceOrder(pad(primary), ["Goroichi", "Cafe Apartment"]);
    const privateRoomOrdered = forceOrder(pad(privateRoom), ["Goroichi", "Gyu-Kaku"]);

    return [
      { label: "今すぐ入れるお店 🔥", restaurants: availableNow },
      { label: "コスパ最強 💰", restaurants: pad(byCost) },
      { label: "人気ランキング 👑", restaurants: pad(sorted) },
      { label: "充電コンセント 🔌", restaurants: pad(powerOutlets) },
      { label: "カップルに人気 💑", restaurants: pad(coupleFriendly) },
      { label: "個室あり 🚪", restaurants: privateRoomOrdered },
      { label: "3,000円で満足 🍽️", restaurants: pad(budget3000) },
      { label: "家族に人気 👨‍👩‍👧‍👦", restaurants: pad(familyFriendly) },
      { label: "安心の\"店員多め\" 🧑‍🍳", restaurants: pad(staffRich.length > 0 ? staffRich : allShops) },
    ];
  };

  const groups: Record<string, { label: string; restaurants: Restaurant[] }[]> = {};
  
  for (const subArea of ["ltt-japanese", "ltt-local", "ltt-bar", "bt-vietnamese", "bt-international", "bt-dining-bar", "pvc-street", "pvc-restaurant"]) {
    const primary = get(subArea);
    const fill = others(subArea);
    groups[subArea] = makeRankings(primary, fill);
  }

  return groups;
}

const flatAreas = areaTree.map(a => ({ id: a.id, label: a.label }));

// ===== THUMBNAIL CARD =====
const ShopThumbnail = ({
  restaurant,
  rank,
  onClick,
  large = false,
}: {
  restaurant: Restaurant;
  rank?: number;
  onClick: () => void;
  large?: boolean;
}) => (
  <button
    onClick={onClick}
    className="flex flex-col items-center transition-all shrink-0"
    style={{ width: large ? 220 : 160 }}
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
          className={`absolute top-1 left-1 rounded-full flex items-center justify-center font-black text-white ${large ? 'w-6 h-6 text-[11px]' : 'w-5 h-5 text-[9px]'}`}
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
        <p className={`font-bold text-white leading-tight line-clamp-2 ${large ? 'text-[11px]' : 'text-[9px]'}`}>{restaurant.name}</p>
        <p className={`text-white/60 mt-0.5 ${large ? 'text-[10px]' : 'text-[8px]'}`}>{restaurant.price}</p>
      </div>
    </div>
  </button>
);

// ===== MAIN COMPONENT =====
interface VisitorTabProps {
  onBottomTabChange?: (tab: "home" | "genre" | "mypage") => void;
}

const VisitorTab = ({ onBottomTabChange }: VisitorTabProps) => {
  const [selectedParent, setSelectedParent] = useState("lethanhtôn");
  const [selectedChild, setSelectedChild] = useState("ltt-japanese");
  const [expandedAreas, setExpandedAreas] = useState<Record<string, boolean>>({ "lethanhtôn": true });
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [muted, setMuted] = useState(true);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [highlightRanking, setHighlightRanking] = useState<string | null>(null);
  const [historyModal, setHistoryModal] = useState<"everyone" | "popular" | "favorites_history" | null>(null);
  const [favHistoryTab, setFavHistoryTab] = useState<"likes" | "history">("likes");
  const [quickReserveOpen, setQuickReserveOpen] = useState(false);
  const [mealMode, setMealMode] = useState<"lunch" | "dinner" | null>(null);
  const [locationPickerOpen, setLocationPickerOpen] = useState(false);
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [storyLocation, setStoryLocation] = useState<{ id: string; label: string } | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeOptions, setActiveOptions] = useState<Set<string>>(new Set());
  const [quickFilterModal, setQuickFilterModal] = useState<{ label: string; restaurants: Restaurant[] } | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const rankingRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const { likes } = useLikes();
  const { history: viewHistory, addView } = useViewHistory();

  const { data: shops, isLoading } = useShops();

  // Convert DB shops to Restaurant objects grouped by sub_area
  const { shopsBySubArea, allShops, rankingGroups } = useMemo(() => {
    if (!shops || shops.length === 0) return { shopsBySubArea: {}, allShops: [], rankingGroups: {} };

    const bySubArea: Record<string, Restaurant[]> = {};
    const all: Restaurant[] = [];
    const sMap = new Map<string, ShopRow>();

    shops.forEach((shop, i) => {
      const r = shopToRestaurant(shop, i);
      all.push(r);
      sMap.set(shop.id, shop);
      const sa = shop.sub_area || "ltt-japanese";
      if (!bySubArea[sa]) bySubArea[sa] = [];
      bySubArea[sa].push(r);
    });

    return {
      shopsBySubArea: bySubArea,
      allShops: all,
      rankingGroups: buildRankingGroups(bySubArea, all, sMap),
    };
  }, [shops]);

  // Apply time filter + meal mode filter
  const currentRankings = useMemo(() => {
    const base = rankingGroups[selectedChild] || rankingGroups["ltt-japanese"] || [];
    if (!mealMode || !shops) return base;

    // Filter restaurants by open_time/close_time for lunch (before 15:00) or dinner (after 17:00)
    const lunchShopIds = new Set(
      shops
        .filter(s => {
          if (!s.open_time) return true;
          const hour = parseInt(s.open_time.split(":")[0], 10);
          return hour <= 14;
        })
        .map(s => s.id)
    );
    const dinnerShopIds = new Set(
      shops
        .filter(s => {
          if (!s.close_time) return true;
          const hour = parseInt(s.close_time.split(":")[0], 10);
          return hour >= 20;
        })
        .map(s => s.id)
    );

    const filterIds = mealMode === "lunch" ? lunchShopIds : dinnerShopIds;
    let filtered = base.map(ranking => ({
      ...ranking,
      restaurants: ranking.restaurants.filter(r => !r.shopId || filterIds.has(r.shopId)),
    }));

    // Apply options filter
    if (activeOptions.size > 0 && shops) {
      const shopMap = new Map(shops.map(s => [s.id, s]));
      filtered = filtered.map(ranking => ({
        ...ranking,
        restaurants: ranking.restaurants.filter(r => {
          if (!r.shopId) return true;
          const s = shopMap.get(r.shopId);
          if (!s) return true;
          if (activeOptions.has("個室") && !s.has_private_room) return false;
          if (activeOptions.has("1人") && s.total_seats != null && s.total_seats > 20) return false;
          if (activeOptions.has("会食") && !s.has_private_room && (s.total_seats == null || s.total_seats < 10)) return false;
          if (activeOptions.has("家族") && !s.is_family_friendly) return false;
          if (activeOptions.has("カップル") && !s.is_couple_friendly) return false;
          if (activeOptions.has("充電") && !s.has_power_outlets) return false;
          if (activeOptions.has("人気") && (s.rating ?? 0) < 4.0) return false;
          if (activeOptions.has("コスパ") && (s.average_budget_min == null || s.average_budget_min > 3000)) return false;
          return true;
        }),
      }));
    }

    return filtered;
  }, [rankingGroups, selectedChild, mealMode, shops, activeOptions]);

  const isLunchMode = mealMode === "lunch";

  // Background video
  // Prioritize Goroichi video, then first shop with video, then fallback
  const goroichiShop = allShops.find(r => r.name === "Goroichi");
  const firstWithVideo = currentRankings
    .flatMap(rk => rk.restaurants)
    .find(r => r.videoUrl);
  const videoSrc = goroichiShop?.videoUrl || firstWithVideo?.videoUrl || "https://videos.pexels.com/video-files/3195394/3195394-sd_640_360_25fps.mp4";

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

  const handleThumbnailClick = (restaurant: Restaurant) => {
    setSelectedRestaurant(restaurant);
    addView({
      shopId: restaurant.shopId || String(restaurant.id),
      name: restaurant.name,
      image: restaurant.image,
      area: restaurant.area,
      rating: restaurant.rating,
      price: restaurant.price,
    });
  };

  // "みんなの履歴" - pick up to 10 random restaurants from allShops
  const everyoneHistory = useMemo(() => {
    if (allShops.length === 0) return [];
    const shuffled = [...allShops].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 10);
  }, [allShops]);

  // Build genre circles from DB genre field - only genres that have restaurants
  // Also apply activeOptions filter
  const genreCircles = useMemo(() => {
    if (!shops) return [];
    const emojiMap: Record<string, string> = {
      "焼き鳥": "🍗", "焼肉": "🥩", "寿司": "🍣", "居酒屋": "🍶",
      "ベトナム料理": "🇻🇳", "ラーメン": "🍜", "うどん": "🍜", "カレー": "🍛",
      "カフェ": "☕", "バー": "🍸", "海鮮": "🐟", "鉄板焼き": "🔥",
      "フォー": "🍜", "バインミー": "🥖", "Pho": "🍜", "Phở": "🍜",
      "Cơm Tấm": "🍚", "Com tam": "🍚", "Cafe": "☕", "Bánh Mì": "🥖",
      "Bánh Xèo": "🥞", "BBQ": "🔥", "和食": "🇯🇵",
      "Bar": "🍸", "American": "🍔",
    };

    // Filter shops by active options
    let filteredShops = shops;
    if (activeOptions.size > 0) {
      filteredShops = shops.filter(s => {
        if (activeOptions.has("個室") && !s.has_private_room) return false;
        if (activeOptions.has("1人") && s.total_seats != null && s.total_seats > 20) return false; // small / solo-friendly
        if (activeOptions.has("会食") && !s.has_private_room && (s.total_seats == null || s.total_seats < 10)) return false;
        if (activeOptions.has("家族") && !s.is_family_friendly) return false;
        return true;
      });
    }

    const genreCount = new Map<string, number>();
    const genreEmoji = new Map<string, string>();
    filteredShops.forEach(s => {
      if (s.genre) {
        genreCount.set(s.genre, (genreCount.get(s.genre) || 0) + 1);
        if (!genreEmoji.has(s.genre)) {
          genreEmoji.set(s.genre, emojiMap[s.genre] || "🍽️");
        }
      }
    });
    return Array.from(genreCount.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([genre, count]) => ({
        id: genre.toLowerCase().replace(/\s+/g, ""),
        label: genre,
        emoji: genreEmoji.get(genre) || "🍽️",
        count,
      }));
  }, [shops, activeOptions]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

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
      <main className="flex-1 overflow-y-auto pb-20 lg:pb-0 transition-colors duration-300" style={{ background: isLunchMode ? "hsl(40, 30%, 96%)" : "hsl(0, 0%, 7%)" }}>
        <div className="max-w-[500px] mx-auto">
        {/* Mobile filter buttons moved below primary rankings */}

          {/* ===== 今すぐ予約 SECTION ===== */}
          <div className="px-3 mt-3">
            <h2 className="text-base font-black" style={{ color: isLunchMode ? "hsl(0, 0%, 15%)" : "hsl(0, 0%, 100%)" }}>今すぐ予約</h2>
            <div className="flex items-center gap-2 mt-2">
              <button onClick={() => setQuickReserveOpen(true)} className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-full text-xs font-black transition-all" style={{ background: isLunchMode ? "hsla(40, 100%, 50%, 0.15)" : "hsla(45, 100%, 50%, 0.15)", color: isLunchMode ? "hsl(40, 80%, 40%)" : "hsl(45, 100%, 50%)", border: `1px solid ${isLunchMode ? "hsla(40, 80%, 40%, 0.3)" : "hsla(45, 100%, 50%, 0.3)"}` }}>
                <MapPin className="w-3.5 h-3.5" />
                場所・日時・人数
              </button>
              <button onClick={() => setSearchOpen(true)} className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-black transition-all" style={{ background: isLunchMode ? "hsla(0, 0%, 0%, 0.06)" : "hsla(0, 0%, 100%, 0.08)", color: isLunchMode ? "hsla(0, 0%, 0%, 0.7)" : "hsla(0, 0%, 100%, 0.7)", border: `1px solid ${isLunchMode ? "hsla(0, 0%, 0%, 0.12)" : "hsla(0, 0%, 100%, 0.12)"}` }}>
                <Search className="w-3.5 h-3.5" />
                検索
              </button>
            </div>
          </div>

          {/* ===== LOCATION PICKER BOTTOM SHEET ===== */}
          {locationPickerOpen && (
            <div className="fixed inset-0 z-50 flex items-end justify-center" onClick={() => setLocationPickerOpen(false)}>
              <div className="absolute inset-0" style={{ background: "hsla(0, 0%, 0%, 0.5)" }} />
              <div className="relative w-full max-w-[500px] rounded-t-2xl p-5 pb-8 animate-in slide-in-from-bottom" style={{ background: "hsl(0, 0%, 10%)" }} onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-black text-white">場所を選択</h3>
                  <button onClick={() => setLocationPickerOpen(false)} className="text-white/50 text-sm font-bold">✕</button>
                </div>
                <div className="flex flex-col gap-2">
                  {areaTree.map(area => {
                    const isActive = selectedParent === area.id;
                    return (
                      <button key={area.id} onClick={() => { handleParentClick(area.id); setLocationPickerOpen(false); }} className="w-full text-left px-4 py-3 rounded-xl text-sm font-bold transition-all" style={{ background: isActive ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.08)", color: isActive ? "hsl(0, 0%, 7%)" : "hsla(0, 0%, 100%, 0.8)" }}>
                        {area.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ===== AREA SELECTOR + GENRE RECOMMENDATION CIRCLES ===== */}
          <div className="px-3 mt-3">
            {/* Area selector */}
            <div className="flex items-center gap-1.5 mb-2 overflow-x-auto no-scrollbar">
              <button
                onClick={() => setSelectedParent("")}
                className="shrink-0 px-3 py-1.5 rounded-full text-[10px] font-bold transition-all"
                style={{
                  background: !selectedParent ? "hsl(45, 100%, 50%)" : isLunchMode ? "hsla(0, 0%, 0%, 0.06)" : "hsla(0, 0%, 100%, 0.08)",
                  color: !selectedParent ? "hsl(0, 0%, 7%)" : isLunchMode ? "hsla(0, 0%, 0%, 0.6)" : "hsla(0, 0%, 100%, 0.6)",
                  border: `1px solid ${!selectedParent ? "hsl(45, 100%, 50%)" : isLunchMode ? "hsla(0, 0%, 0%, 0.1)" : "hsla(0, 0%, 100%, 0.1)"}`,
                }}
              >
                All Areas
              </button>
              {areaTree.map(area => {
                const isActive = selectedParent === area.id;
                return (
                  <button
                    key={area.id}
                    onClick={() => handleParentClick(area.id)}
                    className="shrink-0 px-3 py-1.5 rounded-full text-[10px] font-bold transition-all"
                    style={{
                      background: isActive ? "hsl(45, 100%, 50%)" : isLunchMode ? "hsla(0, 0%, 0%, 0.06)" : "hsla(0, 0%, 100%, 0.08)",
                      color: isActive ? "hsl(0, 0%, 7%)" : isLunchMode ? "hsla(0, 0%, 0%, 0.6)" : "hsla(0, 0%, 100%, 0.6)",
                      border: `1px solid ${isActive ? "hsl(45, 100%, 50%)" : isLunchMode ? "hsla(0, 0%, 0%, 0.1)" : "hsla(0, 0%, 100%, 0.1)"}`,
                    }}
                  >
                    {area.label}
                  </button>
                );
              })}
            </div>
            {/* Options filter row */}
            <div className="flex items-center gap-1.5 mb-2 overflow-x-auto no-scrollbar">
              <span className="text-[10px] font-bold shrink-0" style={{ color: isLunchMode ? "hsla(0, 0%, 0%, 0.4)" : "hsla(0, 0%, 100%, 0.4)" }}>Options</span>
              {[
                { key: "個室", emoji: "🚪" },
                { key: "1人", emoji: "🧑" },
                { key: "会食", emoji: "🍻" },
                { key: "家族", emoji: "👨‍👩‍👧‍👦" },
              ].map(opt => {
                const isActive = activeOptions.has(opt.key);
                return (
                  <button
                    key={opt.key}
                    onClick={() => {
                      setActiveOptions(prev => {
                        const next = new Set(prev);
                        if (next.has(opt.key)) next.delete(opt.key);
                        else next.add(opt.key);
                        return next;
                      });
                    }}
                    className="shrink-0 px-3 py-1.5 rounded-full text-[10px] font-bold transition-all flex items-center gap-1"
                    style={{
                      background: isActive ? "hsla(45, 100%, 50%, 0.2)" : isLunchMode ? "hsla(0, 0%, 0%, 0.06)" : "hsla(0, 0%, 100%, 0.08)",
                      color: isActive ? "hsl(45, 100%, 50%)" : isLunchMode ? "hsla(0, 0%, 0%, 0.6)" : "hsla(0, 0%, 100%, 0.6)",
                      border: `1px solid ${isActive ? "hsla(45, 100%, 50%, 0.4)" : isLunchMode ? "hsla(0, 0%, 0%, 0.1)" : "hsla(0, 0%, 100%, 0.1)"}`,
                    }}
                  >
                    <span>{opt.emoji}</span>
                    {opt.key}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-4 overflow-x-auto no-scrollbar pb-1">
              {/* 個室 (private room) button */}
              <button
                onClick={() => setStoryLocation({ id: "koshitsu", label: "個室" })}
                className="flex flex-col items-center gap-1.5 shrink-0"
              >
                <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: "linear-gradient(135deg, hsl(330, 80%, 55%), hsl(45, 100%, 50%), hsl(280, 80%, 55%))", padding: "2.5px" }}>
                  <div className="w-full h-full rounded-full flex items-center justify-center text-xl" style={{ background: isLunchMode ? "hsl(40, 30%, 96%)" : "hsl(0, 0%, 7%)" }}>
                    🚪
                  </div>
                </div>
                <span className="text-[10px] font-bold text-center leading-tight max-w-[72px]" style={{ color: isLunchMode ? "hsla(0, 0%, 0%, 0.6)" : "hsla(0, 0%, 100%, 0.6)" }}>個室</span>
              </button>
              {/* Genre circles from DB */}
              {genreCircles.map(genre => (
                <button key={genre.id} onClick={() => setStoryLocation({ id: genre.id, label: genre.label })} className="flex flex-col items-center gap-1.5 shrink-0">
                  <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: "linear-gradient(135deg, hsl(330, 80%, 55%), hsl(45, 100%, 50%), hsl(280, 80%, 55%))", padding: "2.5px" }}>
                    <div className="w-full h-full rounded-full flex items-center justify-center text-xl" style={{ background: isLunchMode ? "hsl(40, 30%, 96%)" : "hsl(0, 0%, 7%)" }}>
                      {genre.emoji}
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-center leading-tight max-w-[72px]" style={{ color: isLunchMode ? "hsla(0, 0%, 0%, 0.6)" : "hsla(0, 0%, 100%, 0.6)" }}>{genre.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* ===== GOROICHI QUICK BOOKING RANKING ===== */}
          {(() => {
            const goroichi = allShops.find(r => r.name === "Goroichi");
            if (!goroichi) return null;
            return (
              <div className="px-3 mt-3">
                <h3 className="text-sm font-black mb-2" style={{ color: isLunchMode ? "hsl(0, 0%, 15%)" : "hsl(0, 0%, 100%)" }}>
                  今すぐ五郎一を予約 🔥
                </h3>
                <button
                  onClick={() => handleThumbnailClick(goroichi)}
                  className="w-full rounded-xl overflow-hidden relative"
                  style={{ height: 120 }}
                >
                  <img src={goroichi.image} alt={goroichi.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-3 flex items-end justify-between">
                    <div>
                      <p className="text-white text-sm font-black">{goroichi.name}</p>
                      <p className="text-white/60 text-[10px]">{goroichi.area}</p>
                    </div>
                    <div className="flex items-center gap-1 px-2.5 py-1 rounded-full" style={{ background: "hsla(0, 80%, 55%, 0.9)" }}>
                      <CalendarCheck className="w-3 h-3 text-white" />
                      <span className="text-[10px] font-bold text-white">予約する</span>
                    </div>
                  </div>
                </button>
              </div>
            );
          })()}

          {/* ===== HISTORY & FAVORITES BUTTONS ===== */}
          <div className="flex items-center gap-1.5 px-3 mt-2">
            <button onClick={() => setHistoryModal("everyone")} className="flex items-center justify-center gap-1 py-2 rounded-full text-[10px] font-bold transition-all whitespace-nowrap" style={{ flex: "1 1 0", background: isLunchMode ? "hsla(0, 0%, 0%, 0.06)" : "hsla(0, 0%, 100%, 0.08)", color: isLunchMode ? "hsla(0, 0%, 0%, 0.7)" : "hsla(0, 0%, 100%, 0.7)", border: `1px solid ${isLunchMode ? "hsla(0, 0%, 0%, 0.12)" : "hsla(0, 0%, 100%, 0.12)"}` }}>
              <UsersIcon className="w-3 h-3" />
              みんなの履歴
            </button>
            <button onClick={() => { setFavHistoryTab("likes"); setHistoryModal("favorites_history"); }} className="flex items-center justify-center gap-1 py-2 rounded-full text-[10px] font-bold transition-all whitespace-nowrap" style={{ flex: "1 1 0", background: isLunchMode ? "hsla(0, 0%, 0%, 0.06)" : "hsla(0, 0%, 100%, 0.08)", color: isLunchMode ? "hsla(0, 0%, 0%, 0.7)" : "hsla(0, 0%, 100%, 0.7)", border: `1px solid ${isLunchMode ? "hsla(0, 0%, 0%, 0.12)" : "hsla(0, 0%, 100%, 0.12)"}` }}>
              <Heart className="w-3 h-3" />
              関心・履歴
            </button>
            <button onClick={() => setMealMode(mealMode === "lunch" ? null : "lunch")} className="w-9 h-9 shrink-0 rounded-full flex items-center justify-center transition-all" style={{ background: mealMode === "lunch" ? "hsl(45, 100%, 85%)" : isLunchMode ? "hsla(0, 0%, 0%, 0.06)" : "hsla(0, 0%, 100%, 0.08)", border: `1.5px solid ${mealMode === "lunch" ? "hsl(40, 90%, 50%)" : isLunchMode ? "hsla(0, 0%, 0%, 0.12)" : "hsla(0, 0%, 100%, 0.12)"}`, color: mealMode === "lunch" ? "hsl(35, 90%, 40%)" : isLunchMode ? "hsla(0, 0%, 0%, 0.5)" : "hsla(0, 0%, 100%, 0.5)" }} title="Lunch">
              <Sun className="w-4 h-4" />
            </button>
            <button onClick={() => setMealMode(mealMode === "dinner" ? null : "dinner")} className="w-9 h-9 shrink-0 rounded-full flex items-center justify-center transition-all" style={{ background: mealMode === "dinner" ? "hsla(230, 60%, 30%, 0.3)" : isLunchMode ? "hsla(0, 0%, 0%, 0.06)" : "hsla(0, 0%, 100%, 0.08)", border: `1.5px solid ${mealMode === "dinner" ? "hsl(230, 60%, 50%)" : isLunchMode ? "hsla(0, 0%, 0%, 0.12)" : "hsla(0, 0%, 100%, 0.12)"}`, color: mealMode === "dinner" ? "hsl(230, 80%, 70%)" : isLunchMode ? "hsla(0, 0%, 0%, 0.5)" : "hsla(0, 0%, 100%, 0.5)" }} title="Dinner">
              <Moon className="w-4 h-4" />
            </button>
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

          {/* ===== QUICK FILTER CIRCLES (below video) ===== */}
          <div className="px-3 mt-3">
            <div className="flex items-center gap-4 overflow-x-auto no-scrollbar pb-1">
              {/* 今すぐ入れるお店 button */}
              {(() => {
                const availableShops = shops ? shops.filter(s => {
                  if (!s.open_time || !s.close_time) return true;
                  const now = new Date();
                  const h = now.getHours();
                  const openH = parseInt(s.open_time.split(":")[0], 10);
                  const closeH = parseInt(s.close_time.split(":")[0], 10);
                  return h >= openH && h < closeH;
                }) : [];
                const count = availableShops.length;
                return (
                  <button
                    onClick={() => {
                      const results = availableShops.map((s, i) => shopToRestaurant(s, i));
                      setQuickFilterModal({ label: "今すぐ入れるお店 🔥", restaurants: results });
                    }}
                    className="flex flex-col items-center gap-1.5 shrink-0"
                  >
                    <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: "linear-gradient(135deg, hsl(0, 80%, 55%), hsl(45, 100%, 50%), hsl(30, 100%, 50%))", padding: "2.5px" }}>
                      <div className="w-full h-full rounded-full flex items-center justify-center text-xl" style={{ background: isLunchMode ? "hsl(40, 30%, 96%)" : "hsl(0, 0%, 7%)" }}>
                        🔥
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-center leading-tight max-w-[72px]" style={{ color: isLunchMode ? "hsla(0, 0%, 0%, 0.6)" : "hsla(0, 0%, 100%, 0.6)" }}>今すぐ</span>
                    <span className="text-[8px] font-bold -mt-1" style={{ color: isLunchMode ? "hsla(0, 0%, 0%, 0.3)" : "hsla(0, 0%, 100%, 0.3)" }}>{count}件</span>
                  </button>
                );
              })()}
              {[
                { label: "1人", emoji: "🧑", filterFn: (s: ShopRow) => s.total_seats != null && s.total_seats <= 20 },
                { label: "家族", emoji: "👨‍👩‍👧‍👦", filterFn: (s: ShopRow) => s.is_family_friendly === true },
                { label: "カップル", emoji: "💑", filterFn: (s: ShopRow) => s.is_couple_friendly === true },
                { label: "充電", emoji: "🔌", filterFn: (s: ShopRow) => s.has_power_outlets === true },
                { label: "人気", emoji: "👑", filterFn: (s: ShopRow) => (s.rating ?? 0) >= 4.0 },
                { label: "コスパ", emoji: "💰", filterFn: (s: ShopRow) => s.average_budget_min != null && s.average_budget_min <= 3000 },
              ].map(({ label, emoji, filterFn }) => {
                const filtered = shops ? shops.filter(filterFn) : [];
                const count = filtered.length;
                return (
                  <button
                    key={label}
                    onClick={() => {
                      const results = filtered.map((s, i) => shopToRestaurant(s, i));
                      setQuickFilterModal({ label, restaurants: results });
                    }}
                    className="flex flex-col items-center gap-1.5 shrink-0"
                  >
                    <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: "linear-gradient(135deg, hsl(330, 80%, 55%), hsl(45, 100%, 50%), hsl(280, 80%, 55%))", padding: "2.5px" }}>
                      <div className="w-full h-full rounded-full flex items-center justify-center text-xl" style={{ background: isLunchMode ? "hsl(40, 30%, 96%)" : "hsl(0, 0%, 7%)" }}>
                        {emoji}
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-center leading-tight max-w-[72px]" style={{ color: isLunchMode ? "hsla(0, 0%, 0%, 0.6)" : "hsla(0, 0%, 100%, 0.6)" }}>{label}</span>
                    <span className="text-[8px] font-bold -mt-1" style={{ color: isLunchMode ? "hsla(0, 0%, 0%, 0.3)" : "hsla(0, 0%, 100%, 0.3)" }}>{count}件</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ===== PRIMARY RANKINGS (今すぐ入れるお店, 個室あり) ===== */}
          {currentRankings
            .filter(r => r.label.includes("今すぐ") || r.label.includes("個室あり"))
            .sort((a, b) => {
              const order = ["今すぐ", "個室あり"];
              const ai = order.findIndex(o => a.label.includes(o));
              const bi = order.findIndex(o => b.label.includes(o));
              return ai - bi;
            })
            .map((ranking, ri) => {
              const refKey = ranking.label;
              return (
                <div
                  key={refKey}
                  ref={el => { rankingRefs.current[refKey] = el; }}
                  className={`${ri === 0 ? 'mt-3' : 'mt-2'} px-3 transition-all`}
                  style={{
                    outline: highlightRanking && refKey.includes(highlightRanking) ? "2px solid hsla(45, 100%, 50%, 0.5)" : "none",
                    borderRadius: highlightRanking && refKey.includes(highlightRanking) ? "12px" : undefined,
                  }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-base font-black" style={{ color: isLunchMode ? "hsl(0, 0%, 15%)" : "hsl(0, 0%, 100%)" }}>{ranking.label}</h3>
                  </div>
                  <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
                    {ranking.restaurants.slice(0, 10).map((restaurant, idx) => (
                      <ShopThumbnail
                        key={restaurant.shopId || restaurant.id}
                        restaurant={restaurant}
                        rank={idx}
                        large
                        onClick={() => handleThumbnailClick(restaurant)}
                      />
                    ))}
                  </div>
                </div>
              );
            })}

          {/* ===== CATEGORY BUTTONS with image icons (between primary & secondary) ===== */}
          <div className="px-3 mt-4">
            <div className="grid grid-cols-4 gap-2">
              {[
                { img: iconPopular, label: "人気", ranking: "人気ランキング" },
                { img: iconCospa, label: "コスパ", ranking: "コスパ最強" },
                { img: iconCharging, label: "充電", ranking: "充電コンセント" },
                { img: iconCouple, label: "カップル", ranking: "カップルに人気" },
                { img: iconBudget, label: "3000円", ranking: "3,000円で満足" },
                { img: iconFamily, label: "家族", ranking: "家族に人気" },
                { img: iconStaff, label: "店員多め", ranking: "安心の\"店員多め\"" },
              ].map(({ img, label, ranking }) => {
                const isActive = highlightRanking === ranking;
                return (
                  <button
                    key={label}
                    onClick={() => {
                      const newVal = isActive ? null : ranking;
                      setHighlightRanking(newVal);
                      if (newVal) {
                        const matchKey = Object.keys(rankingRefs.current).find(k => k.includes(newVal));
                        const el = matchKey ? rankingRefs.current[matchKey] : null;
                        if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
                      }
                    }}
                    className="flex flex-col items-center gap-1 py-2.5 rounded-xl transition-all"
                    style={{
                      background: isActive ? "hsla(45, 100%, 50%, 0.2)" : isLunchMode ? "hsla(0, 0%, 0%, 0.05)" : "hsla(0, 0%, 100%, 0.06)",
                      border: `1px solid ${isActive ? "hsla(45, 100%, 50%, 0.4)" : isLunchMode ? "hsla(0, 0%, 0%, 0.1)" : "hsla(0, 0%, 100%, 0.1)"}`,
                    }}
                  >
                    <img src={img} alt={label} className="w-8 h-8 object-contain" loading="lazy" />
                    <span
                      className="text-[10px] font-bold"
                      style={{ color: isActive ? "hsl(45, 100%, 60%)" : isLunchMode ? "hsla(0, 0%, 0%, 0.6)" : "hsla(0, 0%, 100%, 0.6)" }}
                    >
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ===== SECONDARY RANKINGS (all others) ===== */}
          {currentRankings
            .filter(r => !r.label.includes("今すぐ") && !r.label.includes("個室あり"))
            .map((ranking) => {
              const refKey = ranking.label;
              return (
                <div
                  key={refKey}
                  ref={el => { rankingRefs.current[refKey] = el; }}
                  className="mt-1 px-3 transition-all"
                  style={{
                    outline: highlightRanking && refKey.includes(highlightRanking) ? "2px solid hsla(45, 100%, 50%, 0.5)" : "none",
                    borderRadius: highlightRanking && refKey.includes(highlightRanking) ? "12px" : undefined,
                  }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-black" style={{ color: isLunchMode ? "hsl(0, 0%, 15%)" : "hsl(0, 0%, 100%)" }}>{ranking.label}</h3>
                  </div>
                  <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                    {ranking.restaurants.slice(0, 10).map((restaurant, idx) => (
                      <ShopThumbnail
                        key={restaurant.shopId || restaurant.id}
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
            <span className="text-[10px] font-bold px-3 py-1.5 rounded-full" style={{ background: isLunchMode ? "hsla(0, 0%, 0%, 0.05)" : "hsla(0, 0%, 100%, 0.06)", color: isLunchMode ? "hsla(0, 0%, 0%, 0.4)" : "hsla(0, 0%, 100%, 0.35)" }}>
              Tap thumbnail to view details & reserve
            </span>
          </div>
        </div>
      </main>

      {/* Bottom navigation (mobile) */}
      <BottomNav activeTab="home" onTabChange={onBottomTabChange} />

      {/* Restaurant detail modal */}
      <RestaurantDetailModal
        restaurant={selectedRestaurant}
        open={!!selectedRestaurant}
        onOpenChange={open => { if (!open) setSelectedRestaurant(null); }}
        key={selectedRestaurant?.shopId || 'none'}
      />

      {/* History & Favorites Modals */}
      <Dialog open={historyModal !== null} onOpenChange={(open) => { if (!open) setHistoryModal(null); }}>
        <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto animate-scale-in" style={{ background: "hsl(0, 0%, 10%)", border: "1px solid hsla(0, 0%, 100%, 0.1)" }}>
          <DialogHeader>
            <DialogTitle className="text-white text-base font-black">
              {historyModal === "everyone" && "みんなの履歴"}
              {historyModal === "popular" && "人気店"}
              {historyModal === "favorites_history" && "関心・履歴"}
            </DialogTitle>
          </DialogHeader>

          {/* Tabs for favorites_history modal */}
          {historyModal === "favorites_history" && (
            <div className="flex gap-2 mt-1">
              <button
                onClick={() => setFavHistoryTab("likes")}
                className="flex-1 py-2 rounded-lg text-xs font-bold transition-all"
                style={{
                  background: favHistoryTab === "likes" ? "hsla(45, 100%, 50%, 0.2)" : "hsla(0, 0%, 100%, 0.06)",
                  color: favHistoryTab === "likes" ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.5)",
                  border: `1px solid ${favHistoryTab === "likes" ? "hsla(45, 100%, 50%, 0.4)" : "hsla(0, 0%, 100%, 0.1)"}`,
                }}
              >
                関心
              </button>
              <button
                onClick={() => setFavHistoryTab("history")}
                className="flex-1 py-2 rounded-lg text-xs font-bold transition-all"
                style={{
                  background: favHistoryTab === "history" ? "hsla(45, 100%, 50%, 0.2)" : "hsla(0, 0%, 100%, 0.06)",
                  color: favHistoryTab === "history" ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.5)",
                  border: `1px solid ${favHistoryTab === "history" ? "hsla(45, 100%, 50%, 0.4)" : "hsla(0, 0%, 100%, 0.1)"}`,
                }}
              >
                履歴
              </button>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 mt-2">
            {historyModal === "everyone" && everyoneHistory.map((r, idx) => (
              <ShopThumbnail
                key={r.shopId || idx}
                restaurant={r}
                onClick={() => { setHistoryModal(null); handleThumbnailClick(r); }}
              />
            ))}
            {historyModal === "popular" && allShops.sort((a, b) => b.rating - a.rating).slice(0, 10).map((r, idx) => (
              <ShopThumbnail
                key={r.shopId || idx}
                restaurant={r}
                onClick={() => { setHistoryModal(null); handleThumbnailClick(r); }}
              />
            ))}
            {historyModal === "favorites_history" && favHistoryTab === "likes" && (likes.length > 0 ? likes.sort((a, b) => b.likedAt - a.likedAt).map((liked, idx) => (
              <ShopThumbnail
                key={liked.shopId}
                restaurant={{ id: idx, name: liked.name, image: liked.image, area: liked.area, rating: liked.rating, price: liked.price, shopId: liked.shopId }}
                onClick={() => { setHistoryModal(null); handleThumbnailClick({ id: idx, name: liked.name, image: liked.image, area: liked.area, rating: liked.rating, price: liked.price, shopId: liked.shopId }); }}
              />
            )) : historyModal === "favorites_history" && favHistoryTab === "likes" && (
              <p className="col-span-2 text-center text-sm py-8" style={{ color: "hsla(0, 0%, 100%, 0.4)" }}>まだお気に入りがありません</p>
            ))}
            {historyModal === "favorites_history" && favHistoryTab === "history" && (viewHistory.length > 0 ? viewHistory.map((h, idx) => (
              <ShopThumbnail
                key={h.shopId}
                restaurant={{ id: idx, name: h.name, image: h.image, area: h.area, rating: h.rating, price: h.price, shopId: h.shopId }}
                onClick={() => { setHistoryModal(null); handleThumbnailClick({ id: idx, name: h.name, image: h.image, area: h.area, rating: h.rating, price: h.price, shopId: h.shopId }); }}
              />
            )) : historyModal === "favorites_history" && favHistoryTab === "history" && (
              <p className="col-span-2 text-center text-sm py-8" style={{ color: "hsla(0, 0%, 100%, 0.4)" }}>まだ閲覧履歴がありません</p>
            ))}
          </div>
        </DialogContent>
      </Dialog>
      <QuickReservationModal open={quickReserveOpen} onOpenChange={setQuickReserveOpen} />
      <LocationStoriesModal
        open={!!storyLocation}
        onOpenChange={(open) => { if (!open) setStoryLocation(null); }}
        locationId={storyLocation?.id || "yakitori"}
        locationLabel={storyLocation?.label || ""}
        shops={shops || []}
        selectedArea={selectedParent || ""}
        onRestaurantClick={(name) => {
          const match = allShops.find(s => s.name === name);
          if (match) handleThumbnailClick(match);
        }}
      />

      {/* ===== QUICK FILTER RESULTS MODAL ===== */}
      <Dialog open={!!quickFilterModal} onOpenChange={(open) => { if (!open) setQuickFilterModal(null); }}>
        <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto animate-scale-in p-0 gap-0 border-none [&>button]:hidden" style={{ background: "hsl(0, 0%, 7%)" }}>
          <div className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-black text-white">{quickFilterModal?.label}</h3>
              <button onClick={() => setQuickFilterModal(null)} className="w-7 h-7 rounded-full flex items-center justify-center" style={{ background: "hsla(0, 0%, 100%, 0.1)" }}>
                <span className="text-white/60 text-xs font-bold">✕</span>
              </button>
            </div>
            <p className="text-[10px] font-bold mb-3" style={{ color: "hsla(0, 0%, 100%, 0.4)" }}>
              {quickFilterModal?.restaurants.length || 0}件のおすすめ
            </p>
            <div className="flex flex-col gap-2">
              {quickFilterModal?.restaurants.map((r, idx) => {
                const shop = shops?.find(sh => sh.id === r.shopId);
                return (
                  <button key={r.shopId || idx} onClick={() => { setQuickFilterModal(null); handleThumbnailClick(r); }} className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all hover:scale-[1.01]" style={{ background: "hsla(0, 0%, 100%, 0.06)" }}>
                    <img src={r.image} alt={r.name} className="w-12 h-12 rounded-lg object-cover" />
                    <div className="text-left flex-1 min-w-0">
                      <p className="text-sm font-bold text-white truncate">{r.name}</p>
                      <p className="text-[10px] mt-0.5" style={{ color: "hsla(0, 0%, 100%, 0.5)" }}>
                        {r.area}{shop?.genre ? ` · ${shop.genre}` : ""}{r.price ? ` · ${r.price}` : ""}
                      </p>
                      {shop?.rating && (
                        <div className="flex items-center gap-1 mt-0.5">
                          <Star className="w-3 h-3" style={{ color: "hsl(45, 100%, 50%)" }} />
                          <span className="text-[10px] font-bold" style={{ color: "hsl(45, 100%, 50%)" }}>{Number(shop.rating).toFixed(1)}</span>
                        </div>
                      )}
                    </div>
                    <ChevronRight className="w-4 h-4 shrink-0" style={{ color: "hsla(0, 0%, 100%, 0.3)" }} />
                  </button>
                );
              })}
              {quickFilterModal?.restaurants.length === 0 && (
                <p className="text-center text-sm py-8" style={{ color: "hsla(0, 0%, 100%, 0.4)" }}>該当するお店がありません</p>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent className="max-w-md p-0 gap-0 rounded-2xl border-none overflow-hidden [&>button]:hidden" style={{ background: "hsl(0, 0%, 7%)" }}>
          <div className="flex flex-col p-5 pb-8" style={{ maxHeight: "85vh", overflowY: "auto" }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-black text-white">レストランを検索</h3>
              <button onClick={() => setSearchOpen(false)} className="w-7 h-7 rounded-full flex items-center justify-center" style={{ background: "hsla(0, 0%, 100%, 0.1)" }}>
                <span className="text-white/60 text-xs font-bold">✕</span>
              </button>
            </div>
            <div className="flex items-center gap-2 rounded-xl px-3 py-2" style={{ background: "hsla(0, 0%, 100%, 0.08)", border: "1px solid hsla(0, 0%, 100%, 0.12)" }}>
              <Search className="w-3.5 h-3.5 shrink-0" style={{ color: "hsla(0, 0%, 100%, 0.4)" }} />
              <input
                type="text"
                placeholder="店名、ジャンル、キーワード..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="flex-1 bg-transparent text-xs text-white outline-none placeholder:text-white/40"
                autoFocus
              />
            </div>
            {/* Live search results */}
            {searchQuery && (() => {
              const query = searchQuery.toLowerCase();
              const results = allShops.filter(s => {
                const shop = shops?.find(sh => sh.id === s.shopId);
                return (
                  s.name.toLowerCase().includes(query) ||
                  s.area.toLowerCase().includes(query) ||
                  (shop?.genre && shop.genre.toLowerCase().includes(query)) ||
                  (shop?.categories && shop.categories.some(c => c.toLowerCase().includes(query)))
                );
              });
              return (
                <div className="mt-4 flex flex-col gap-2">
                  {results.length > 0 && (
                    <p className="text-[10px] font-bold mb-1" style={{ color: "hsla(0, 0%, 100%, 0.4)" }}>
                      {results.length}件のおすすめ
                    </p>
                  )}
                  {results.slice(0, 8).map((r, idx) => {
                    const shop = shops?.find(sh => sh.id === r.shopId);
                    return (
                      <button key={r.shopId || idx} onClick={() => { setSearchOpen(false); setSearchQuery(""); handleThumbnailClick(r); }} className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all hover:scale-[1.01]" style={{ background: "hsla(0, 0%, 100%, 0.06)" }}>
                        <img src={r.image} alt={r.name} className="w-12 h-12 rounded-lg object-cover" />
                        <div className="text-left flex-1 min-w-0">
                          <p className="text-sm font-bold text-white truncate">{r.name}</p>
                          <p className="text-[10px] mt-0.5" style={{ color: "hsla(0, 0%, 100%, 0.5)" }}>
                            {r.area}{shop?.genre ? ` · ${shop.genre}` : ""}{r.price ? ` · ${r.price}` : ""}
                          </p>
                          {shop?.rating && (
                            <div className="flex items-center gap-1 mt-0.5">
                              <Star className="w-3 h-3" style={{ color: "hsl(45, 100%, 50%)" }} />
                              <span className="text-[10px] font-bold" style={{ color: "hsl(45, 100%, 50%)" }}>{Number(shop.rating).toFixed(1)}</span>
                            </div>
                          )}
                        </div>
                        <ChevronRight className="w-4 h-4 shrink-0" style={{ color: "hsla(0, 0%, 100%, 0.3)" }} />
                      </button>
                    );
                  })}
                  {results.length === 0 && (
                    <p className="text-center text-sm py-4" style={{ color: "hsla(0, 0%, 100%, 0.4)" }}>見つかりませんでした</p>
                  )}
                </div>
              );
            })()}
            {/* Suggestions when no query */}
            {!searchQuery && allShops.length > 0 && (
              <div className="mt-4">
                <p className="text-[10px] font-bold mb-2" style={{ color: "hsla(0, 0%, 100%, 0.4)" }}>人気のお店</p>
                <div className="flex flex-col gap-2">
                  {allShops.sort((a, b) => b.rating - a.rating).slice(0, 4).map((r, idx) => {
                    const shop = shops?.find(sh => sh.id === r.shopId);
                    return (
                      <button key={r.shopId || idx} onClick={() => { setSearchOpen(false); setSearchQuery(""); handleThumbnailClick(r); }} className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all" style={{ background: "hsla(0, 0%, 100%, 0.06)" }}>
                        <img src={r.image} alt={r.name} className="w-10 h-10 rounded-lg object-cover" />
                        <div className="text-left flex-1 min-w-0">
                          <p className="text-sm font-bold text-white truncate">{r.name}</p>
                          <p className="text-[10px]" style={{ color: "hsla(0, 0%, 100%, 0.5)" }}>{r.area}{shop?.genre ? ` · ${shop.genre}` : ""}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default VisitorTab;
