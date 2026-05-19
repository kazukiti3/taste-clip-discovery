import SmartImage from "@/components/ui/SmartImage";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, LogOut, Diamond, Clock, Eye, Plus, MapPin, Star, Sparkles, Send, FileText } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { useFavorites } from "@/hooks/useFavorites";
import { useBrowsingHistory } from "@/hooks/useBrowsingHistory";
import { ShopRow } from "@/hooks/useShops";
import RestaurantDetailModal from "@/components/RestaurantDetailModal";
import ContributorSubmissionForm from "@/components/ContributorSubmissionForm";
import SubmissionHistory from "@/components/SubmissionHistory";
import InviteCodeUpgrade from "@/components/InviteCodeUpgrade";
import type { Restaurant } from "@/components/RankingStack";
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
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { profile, isContributor, isAdmin, isLoading: profileLoading, upgradeWithCode } = useProfile(user?.id);
  const { favoriteShops } = useFavorites(user?.id);
  const { history: browsingHistory, isLoading: historyLoading } = useBrowsingHistory(user?.id);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [submissionFormOpen, setSubmissionFormOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"favorites" | "history" | "contributor">("favorites");

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 px-6">
        <Heart className="w-12 h-12" style={{ color: "hsla(0, 0%, 100%, 0.2)" }} />
        <p className="text-sm font-bold" style={{ color: "hsla(0, 0%, 100%, 0.5)" }}>
          ログインしてお気に入りを保存しましょう
        </p>
        <div className="flex gap-3">
          <Button onClick={() => navigate("/login")} className="font-bold rounded-full px-6">
            ログイン
          </Button>
          <Button onClick={() => navigate("/signup")} variant="outline" className="font-bold rounded-full px-6">
            新規登録
          </Button>
        </div>
      </div>
    );
  }

  if (profileLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const isNormalUser = profile?.role === "normal_user";

  return (
    <div className="max-w-[500px] mx-auto px-3 pt-4 pb-20">
      {/* Profile card */}
      <div className="rounded-2xl p-4 mb-4" style={{ background: "hsla(0, 0%, 100%, 0.06)", border: "1px solid hsla(0, 0%, 100%, 0.1)" }}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-black"
              style={{ background: "hsl(var(--primary))", color: "hsl(var(--primary-foreground))" }}
            >
              {(profile?.display_name || user.email)?.[0]?.toUpperCase() || "U"}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-black text-white">{profile?.display_name || "ユーザー"}</h2>
                {isContributor && !isAdmin && (
                  <span
                    className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold"
                    style={{ background: "hsla(45, 100%, 50%, 0.15)", color: "hsl(45, 100%, 50%)", border: "1px solid hsla(45, 100%, 50%, 0.3)" }}
                  >
                    <Diamond className="w-3 h-3" />
                    DIAMOND
                  </span>
                )}
                {isAdmin && (
                  <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold" style={{ background: "hsla(280, 80%, 60%, 0.15)", color: "hsl(280, 80%, 60%)", border: "1px solid hsla(280, 80%, 60%, 0.3)" }}>
                    <Sparkles className="w-3 h-3" />
                    Admin
                  </span>
                )}
              </div>
              <p className="text-[11px] mt-0.5" style={{ color: "hsla(0, 0%, 100%, 0.4)" }}>
                {user.email}
              </p>
              {isContributor && (
                <p className="text-[10px] mt-0.5 font-semibold" style={{ color: "hsl(45, 100%, 50%)" }}>
                  Diamond Member · Contributor
                </p>
              )}
            </div>
          </div>
          <button
            onClick={handleSignOut}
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

        {/* Diamond Member benefit card */}
        {isContributor && (
          <div
            className="rounded-xl p-3 mt-2"
            style={{ background: "hsla(45, 100%, 50%, 0.08)", border: "1px solid hsla(45, 100%, 50%, 0.15)" }}
          >
            <p className="text-[11px] font-bold" style={{ color: "hsl(45, 100%, 50%)" }}>
              💎 Diamond Member 特典
            </p>
            <p className="text-[10px] mt-1" style={{ color: "hsla(0, 0%, 100%, 0.5)" }}>
              地域のレストラン情報を共有して、みんなの食体験をもっと豊かにしましょう。
            </p>
          </div>
        )}
      </div>

      {/* Diamond Member Menu - contributor only */}
      {isContributor && (
        <div
          className="rounded-2xl p-4 mb-4"
          style={{
            background: "linear-gradient(135deg, hsla(45, 100%, 50%, 0.08) 0%, hsla(45, 80%, 40%, 0.04) 100%)",
            border: "1px solid hsla(45, 100%, 50%, 0.2)",
          }}
        >
          <h3 className="text-sm font-black flex items-center gap-2 mb-1" style={{ color: "hsl(45, 100%, 50%)" }}>
            <Diamond className="w-4 h-4" />
            Diamond Member Menu
          </h3>
          <p className="text-[10px] mb-3" style={{ color: "hsla(0, 0%, 100%, 0.45)" }}>
            ローカルの知見でお店情報を充実させましょう
          </p>
          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={() => setSubmissionFormOpen(true)}
              className="flex-1 rounded-xl text-[11px] font-bold gap-1.5 h-10"
              style={{ background: "hsl(45, 100%, 50%)", color: "hsl(0, 0%, 10%)" }}
            >
              <Send className="w-3.5 h-3.5" />
              店舗情報を投稿する
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setActiveTab("contributor")}
              className="flex-1 rounded-xl text-[11px] font-bold gap-1.5 h-10"
              style={{ borderColor: "hsla(45, 100%, 50%, 0.3)", color: "hsl(45, 100%, 50%)" }}
            >
              <FileText className="w-3.5 h-3.5" />
              投稿履歴を見る
            </Button>
          </div>
        </div>
      )}

      {/* Invite code upgrade for normal users */}
      {isNormalUser && (
        <InviteCodeUpgrade upgradeWithCode={upgradeWithCode} />
      )}

      {/* Tab switcher */}
      <div className="flex gap-1 mb-4 p-1 rounded-xl" style={{ background: "hsla(0, 0%, 100%, 0.06)" }}>
        {[
          { key: "favorites" as const, label: "お気に入り", icon: Heart },
          { key: "history" as const, label: "閲覧履歴", icon: Eye },
          ...(isContributor ? [{ key: "contributor" as const, label: "投稿", icon: Diamond }] : []),
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-[11px] font-bold transition-all ${
              activeTab === tab.key
                ? "bg-primary text-primary-foreground"
                : "text-white/50 hover:text-white/70"
            }`}
          >
            <tab.icon className="w-3.5 h-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Favorites tab */}
      {activeTab === "favorites" && (
        <>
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
              <p className="text-xs" style={{ color: "hsla(0, 0%, 100%, 0.25)" }}>
                ハートをタップしてお気に入りに追加しましょう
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
                      <SmartImage src={r.image} alt={r.name} width={400} className="w-full h-full" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none" />
                      <Heart className="absolute top-1.5 right-1.5 w-4 h-4 fill-red-500 text-red-500" />
                      <div className="absolute bottom-0 left-0 right-0 px-2 pb-1.5">
                        <p className="text-[10px] font-bold text-white leading-tight line-clamp-2">{r.name}</p>
                        <p className="text-[8px] text-white/60 mt-0.5">{r.area}</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* History tab */}
      {activeTab === "history" && (
        <>
          <h3 className="text-sm font-black text-white mb-3 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-primary" />
            閲覧履歴
          </h3>
          {historyLoading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin w-5 h-5 border-2 border-primary border-t-transparent rounded-full" />
            </div>
          ) : browsingHistory.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <Eye className="w-10 h-10" style={{ color: "hsla(0, 0%, 100%, 0.15)" }} />
              <p className="text-sm font-bold" style={{ color: "hsla(0, 0%, 100%, 0.35)" }}>
                閲覧履歴はまだありません
              </p>
              <p className="text-xs" style={{ color: "hsla(0, 0%, 100%, 0.25)" }}>
                レストランを見ると履歴が保存されます
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {browsingHistory.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 p-2.5 rounded-xl transition-colors"
                  style={{ background: "hsla(0, 0%, 100%, 0.04)", border: "1px solid hsla(0, 0%, 100%, 0.08)" }}
                >
                  {item.shop?.image_url && (
                    <SmartImage src={item.shop.image_url} alt="" width={120} className="w-12 h-12 rounded-lg shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-white truncate">{item.shop?.name || "不明"}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      {item.shop?.area && (
                        <span className="flex items-center gap-0.5 text-[10px] text-white/40">
                          <MapPin className="w-3 h-3" /> {item.shop.area}
                        </span>
                      )}
                      {item.shop?.rating && (
                        <span className="flex items-center gap-0.5 text-[10px] text-white/40">
                          <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" /> {item.shop.rating}
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="text-[9px] text-white/30 shrink-0">
                    {new Date(item.viewed_at).toLocaleDateString("ja-JP")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Contributor tab */}
      {activeTab === "contributor" && isContributor && (
        <>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-black text-white flex items-center gap-1.5">
              <Diamond className="w-4 h-4" style={{ color: "hsl(45, 100%, 50%)" }} />
              投稿履歴
            </h3>
            <Button
              size="sm"
              onClick={() => setSubmissionFormOpen(true)}
              className="rounded-full text-[11px] font-bold gap-1.5 px-4"
              style={{ background: "hsl(45, 100%, 50%)", color: "hsl(0, 0%, 10%)" }}
            >
              <Plus className="w-3.5 h-3.5" />
              情報を投稿
            </Button>
          </div>
          <SubmissionHistory userId={user.id} />
        </>
      )}

      <RestaurantDetailModal
        restaurant={selectedRestaurant}
        open={!!selectedRestaurant}
        onOpenChange={(open) => { if (!open) setSelectedRestaurant(null); }}
      />

      {user && isContributor && (
        <ContributorSubmissionForm
          open={submissionFormOpen}
          onOpenChange={setSubmissionFormOpen}
          userId={user.id}
        />
      )}
    </div>
  );
};

export default MyPage;
