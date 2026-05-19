import SmartImage from "@/components/ui/SmartImage";
import { useState, useMemo } from "react";
import { ChevronLeft } from "lucide-react";
import { useShops, ShopRow } from "@/hooks/useShops";
import RestaurantDetailModal from "@/components/RestaurantDetailModal";
import ShopBadges from "@/components/ShopBadges";
import type { Restaurant } from "@/components/RankingStack";

import foodThumb1 from "@/assets/food-thumb-1.jpg";
import foodThumb2 from "@/assets/food-thumb-2.jpg";
import foodThumb3 from "@/assets/food-thumb-3.jpg";
import foodThumb4 from "@/assets/food-thumb-4.jpg";
import foodThumb5 from "@/assets/food-thumb-5.jpg";
import foodThumb6 from "@/assets/food-thumb-6.jpg";

const imageCycle = [foodThumb1, foodThumb2, foodThumb3, foodThumb4, foodThumb5, foodThumb6];

function shopToRestaurant(shop: ShopRow, index: number): Restaurant {
  return {
    id: index,
    name: shop.name,
    image: shop.image_url || imageCycle[index % imageCycle.length],
    area: shop.area || "",
    rating: Number(shop.rating) || 4.0,
    price: shop.price_display || "",
    videoUrl: shop.video_url || undefined,
    shopId: shop.id,
  };
}

const GenrePage = () => {
  const { data: shops } = useShops();
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);

  // Extract unique genres from all shops' categories
  const genres = useMemo(() => {
    if (!shops) return [];
    const genreSet = new Set<string>();
    shops.forEach((s) => {
      if (s.categories) {
        (s.categories as string[]).forEach((c) => genreSet.add(c));
      }
    });
    return Array.from(genreSet).sort();
  }, [shops]);

  // Filter shops by selected genre
  const filteredShops = useMemo(() => {
    if (!shops || !selectedGenre) return [];
    return shops.filter((s) =>
      s.categories && (s.categories as string[]).includes(selectedGenre)
    );
  }, [shops, selectedGenre]);

  return (
    <div className="max-w-[500px] mx-auto px-3 pt-4 pb-20">
      {selectedGenre ? (
        <>
          <button
            onClick={() => setSelectedGenre(null)}
            className="flex items-center gap-1 mb-3 text-sm font-bold transition-colors"
            style={{ color: "hsla(0, 0%, 100%, 0.6)" }}
          >
            <ChevronLeft className="w-4 h-4" />
            ジャンル一覧に戻る
          </button>
          <h2 className="text-base font-black text-white mb-3">{selectedGenre}</h2>
          {filteredShops.length === 0 ? (
            <p className="text-sm text-center py-12" style={{ color: "hsla(0, 0%, 100%, 0.35)" }}>
              該当するお店がありません
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              {filteredShops.map((shop, idx) => {
                const r = shopToRestaurant(shop, idx);
                return (
                  <button
                    key={shop.id}
                    onClick={() => setSelectedRestaurant(r)}
                    className="flex flex-col items-start text-left"
                  >
                    <div
                      className="relative w-full rounded-xl overflow-hidden"
                      style={{
                        aspectRatio: "16/9",
                        border: "2px solid hsla(0, 0%, 100%, 0.1)",
                        boxShadow: "0 2px 8px hsla(0, 0%, 0%, 0.3)",
                      }}
                    >
                      <SmartImage src={r.image} alt={r.name} width={500} className="w-full h-full" />
                      <ShopBadges shop={shop} size="sm" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none" />
                      <div className="absolute bottom-0 left-0 right-0 px-2 pb-1.5">
                        <p className="text-[10px] font-bold text-white leading-tight line-clamp-2">{r.name}</p>
                        <p className="text-[8px] text-white/60 mt-0.5">{r.area} · {r.price}</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </>
      ) : (
        <>
          <h2 className="text-base font-black text-white mb-4">ジャンルから探す</h2>
          <div className="grid grid-cols-2 gap-2">
            {genres.map((genre) => (
              <button
                key={genre}
                onClick={() => setSelectedGenre(genre)}
                className="px-4 py-4 rounded-xl text-sm font-bold text-left transition-all"
                style={{
                  background: "hsla(0, 0%, 100%, 0.06)",
                  color: "hsla(0, 0%, 100%, 0.8)",
                  border: "1px solid hsla(0, 0%, 100%, 0.1)",
                }}
              >
                {genre}
              </button>
            ))}
            {genres.length === 0 && (
              <p className="col-span-2 text-sm text-center py-12" style={{ color: "hsla(0, 0%, 100%, 0.35)" }}>
                ジャンルデータがありません
              </p>
            )}
          </div>
        </>
      )}

      <RestaurantDetailModal
        restaurant={selectedRestaurant}
        open={!!selectedRestaurant}
        onOpenChange={(open) => { if (!open) setSelectedRestaurant(null); }}
      />
    </div>
  );
};

export default GenrePage;
