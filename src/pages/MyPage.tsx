import { useState } from "react";
import { Heart, LogOut } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useFavorites } from "@/hooks/useFavorites";
import { ShopRow } from "@/hooks/useShops";
import RestaurantDetailModal from "@/components/RestaurantDetailModal";
import type { Restaurant } from "@/components/RankingStack";
import AuthModal from "@/components/AuthModal";
import { Button } from "@/components/ui/button";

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

const MyPage = () => {
  const { user, signOut } = useAuth();
  const { favoriteShops } = useFavorites(user?.id);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [authOpen, setAuthOpen] = useState(false);

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 px-6">
        <Heart className="w-12 h-12" style={{ color: "hsla(0, 0%, 100%, 0.2)" }} />
        <p className="text-sm font-bold" style={{ color: "hsla(0, 0%, 100%, 0.5)" }}>
          ログインしてお気に入りを保存しましょう
        </p>
        <Button onClick={() => setAuthOpen(true)} className="font-bold rounded-full px-6">
          ログイン / 新規登録
        </Button>
        <AuthModal open={authOpen} onOpenChange={setAuthOpen} />
      </div>
    );
  }

  return (
    <div className="max-w-[500px] mx-auto px-3 pt-4 pb-20">
      {/* User info */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base font-black text-white">マイページ</h2>
          <p className="text-[11px] mt-0.5" style={{ color: "hsla(0, 0%, 100%, 0.4)" }}>
            {user.email}
          </p>
        </div>
        <button
          onClick={() => signOut()}
          className="flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-bold transition-colors"
          style={{
            background: "hsla(0, 0%, 100%, 0.08)",
            color: "hsla(0, 0%, 100%, 0.6)",
            border: "1px solid hsla(0, 0%, 100%, 0.12)",
          }}
        >
          <LogOut className="w-3.5 h-3.5" />
          ログアウト
        </button>
      </div>

      {/* Favorites */}
      <h3 className="text-sm font-black text-white mb-3 flex items-center gap-1.5">
        <Heart className="w-4 h-4 fill-red-500 text-red-500" />
        お気に入りのお店
      </h3>

      {favoriteShops.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <Heart className="w-10 h-10" style={{ color: "hsla(0, 0%, 100%, 0.15)" }} />
          <p className="text-sm font-bold" style={{ color: "hsla(0, 0%, 100%, 0.35)" }}>
            お気に入りのお店はまだありません
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5">
          {favoriteShops.map((shop, idx) => {
            const r = shopToRestaurant(shop as unknown as ShopRow, idx);
            return (
              <button
                key={shop.id}
                onClick={() => setSelectedRestaurant(r)}
                className="flex flex-col items-start text-left transition-all"
              >
                <div
                  className="relative w-full rounded-xl overflow-hidden"
                  style={{
                    aspectRatio: "16/9",
                    border: "2px solid hsla(0, 0%, 100%, 0.1)",
                    boxShadow: "0 2px 8px hsla(0, 0%, 0%, 0.3)",
                  }}
                >
                  <img src={r.image} alt={r.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none" />
                  <Heart className="absolute top-1.5 right-1.5 w-4 h-4 fill-red-500 text-red-500" />
                  <div className="absolute bottom-0 left-0 right-0 px-2 pb-1.5">
                    <p className="text-[10px] font-bold text-white leading-tight line-clamp-2">{r.name}</p>
                    <p className="text-[8px] text-white/60 mt-0.5">{r.area}</p>
                  </div>
                </div>
                {shop.description && (
                  <p className="text-[9px] mt-1 line-clamp-1 px-0.5" style={{ color: "hsla(0, 0%, 100%, 0.4)" }}>
                    {shop.description}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      )}

      <RestaurantDetailModal
        restaurant={selectedRestaurant}
        open={!!selectedRestaurant}
        onOpenChange={(open) => { if (!open) setSelectedRestaurant(null); }}
      />
    </div>
  );
};

export default MyPage;
