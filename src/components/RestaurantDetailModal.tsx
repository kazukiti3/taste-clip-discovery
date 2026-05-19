import SmartImage from "@/components/ui/SmartImage";
import { useState, useEffect, useRef } from "react";
import { X, Star, MapPin, Clock, Users, Play, Volume2, VolumeX, ExternalLink, Send, Heart, ImagePlus, Trash2 } from "lucide-react";
import { useLikes } from "@/hooks/useLikes";
import { useAuth } from "@/hooks/useAuth";
import { useFavorites } from "@/hooks/useFavorites";
import AuthModal from "@/components/AuthModal";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import ReservationModal from "@/components/ReservationModal";
import GoogleInfoModal from "@/components/GoogleInfoModal";
import { useShops, ShopRow } from "@/hooks/useShops";
import { useReviews, useAddReview, useDeleteReview } from "@/hooks/useReviews";
import { useShopPhotos, useAddShopPhoto } from "@/hooks/useShopPhotos";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";

interface Restaurant {
  id: number;
  name: string;
  image: string;
  area: string;
  rating: number;
  price: string;
  shopId?: string;
  videoUrl?: string;
}

interface RestaurantDetailModalProps {
  restaurant: Restaurant | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Local storage key for tracking user's own reviews
const MY_REVIEWS_KEY = "my_review_ids";
const getMyReviewIds = (): string[] => {
  try { return JSON.parse(localStorage.getItem(MY_REVIEWS_KEY) || "[]"); } catch { return []; }
};
const addMyReviewId = (id: string) => {
  const ids = getMyReviewIds();
  ids.push(id);
  localStorage.setItem(MY_REVIEWS_KEY, JSON.stringify(ids));
};
const removeMyReviewId = (id: string) => {
  const ids = getMyReviewIds().filter(i => i !== id);
  localStorage.setItem(MY_REVIEWS_KEY, JSON.stringify(ids));
};

// ===== PHOTO LIGHTBOX =====
const PhotoLightbox = ({ imageUrl, open, onClose }: { imageUrl: string | null; open: boolean; onClose: () => void }) => {
  if (!open || !imageUrl) return null;
  return (
    <Dialog open={open} onOpenChange={o => { if (!o) onClose(); }}>
      <DialogContent className="max-w-[95vw] max-h-[95vh] p-0 gap-0 rounded-xl border-none bg-black/95 flex items-center justify-center">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full flex items-center justify-center"
          style={{ background: "hsla(0,0%,0%,0.6)", border: "1px solid hsla(0,0%,100%,0.2)" }}
        >
          <X className="w-5 h-5 text-white" />
        </button>
        <img src={imageUrl} alt="Photo" className="max-w-full max-h-[85vh] object-contain rounded-lg" />
      </DialogContent>
    </Dialog>
  );
};

// ===== REVIEWS SECTION =====
const ReviewsSection = ({ shopId }: { shopId?: string }) => {
  const { data: reviews, isLoading } = useReviews(shopId);
  const addReview = useAddReview();
  const deleteReview = useDeleteReview();
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [addPhoto, setAddPhoto] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const myReviewIds = getMyReviewIds();

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    const url = URL.createObjectURL(file);
    setPhotoPreview(url);
  };

  const handleSubmit = async () => {
    if (!shopId || !comment.trim()) return;
    setUploading(true);
    let photoUrl: string | null = null;

    if (addPhoto && photoFile) {
      const ext = photoFile.name.split(".").pop() || "jpg";
      const rand = Math.random().toString(36).slice(2, 8);
      const filePath = `reviews/${shopId}/${Date.now()}-${rand}.${ext}`;
      const { error: uploadErr } = await supabase.storage
        .from("shop-photos")
        .upload(filePath, photoFile, { contentType: photoFile.type, upsert: false });
      if (!uploadErr) {
        const { data: urlData } = supabase.storage.from("shop-photos").getPublicUrl(filePath);
        photoUrl = urlData.publicUrl;
      }
    }

    addReview.mutate(
      { shop_id: shopId, reviewer_name: name.trim() || "匿名", rating, comment: comment.trim(), photo_url: photoUrl },
      {
        onSuccess: (data: any) => {
          if (data?.id) addMyReviewId(data.id);
          setComment(""); setName(""); setRating(5); setShowForm(false);
          setAddPhoto(false); setPhotoFile(null); setPhotoPreview(null);
          setUploading(false);
        },
        onError: () => setUploading(false),
      }
    );
  };

  const handleDelete = (reviewId: string) => {
    if (!shopId) return;
    deleteReview.mutate(
      { id: reviewId, shop_id: shopId },
      { onSuccess: () => removeMyReviewId(reviewId) }
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-black text-foreground">レビュー</h3>
        <button
          onClick={() => setShowForm(!showForm)}
          className="text-xs font-bold text-primary hover:underline"
        >
          {showForm ? "キャンセル" : "レビューを書く"}
        </button>
      </div>

      {/* Review form */}
      {showForm && (
        <div className="space-y-2 p-3 rounded-xl bg-muted/50 border border-border">
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="名前（任意）"
            className="w-full px-3 py-2 rounded-lg bg-background border border-border text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            maxLength={50}
          />
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map(s => (
              <button key={s} onClick={() => setRating(s)}>
                <Star className={`w-5 h-5 transition-colors ${s <= rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`} />
              </button>
            ))}
          </div>
          <textarea
            value={comment}
            onChange={e => setComment(e.target.value)}
            placeholder="コメントを入力..."
            className="w-full px-3 py-2 rounded-lg bg-background border border-border text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
            rows={3}
            maxLength={500}
          />

          {/* Add photo checkbox */}
          <div className="flex items-center justify-end gap-2">
            <Checkbox
              id="add-photo"
              checked={addPhoto}
              onCheckedChange={(checked) => {
                setAddPhoto(!!checked);
                if (!checked) { setPhotoFile(null); setPhotoPreview(null); }
              }}
            />
            <label htmlFor="add-photo" className="text-xs text-muted-foreground cursor-pointer">写真を追加</label>
          </div>

          {addPhoto && (
            <div className="space-y-2">
              <button
                onClick={() => photoInputRef.current?.click()}
                className="w-full py-2 rounded-lg border border-dashed border-border text-xs text-muted-foreground hover:bg-muted/30 transition-colors"
              >
                <ImagePlus className="w-4 h-4 inline mr-1.5" />
                {photoFile ? photoFile.name : "写真を選択"}
              </button>
              <input ref={photoInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoSelect} />
              {photoPreview && (
                <img src={photoPreview} alt="Preview" className="w-20 h-20 rounded-lg object-cover border border-border/50" />
              )}
            </div>
          )}

          <Button
            onClick={handleSubmit}
            disabled={!comment.trim() || addReview.isPending || uploading}
            className="w-full py-2 rounded-lg text-xs font-bold"
            size="sm"
          >
            <Send className="w-3.5 h-3.5 mr-1.5" />
            {uploading ? "アップロード中..." : addReview.isPending ? "送信中..." : "投稿する"}
          </Button>
        </div>
      )}

      {/* Reviews list */}
      {isLoading ? (
        <div className="flex justify-center py-4">
          <div className="animate-spin w-5 h-5 border-2 border-primary border-t-transparent rounded-full" />
        </div>
      ) : reviews && reviews.length > 0 ? (
        <div className="space-y-2">
          {reviews.map(review => (
            <div key={review.id} className="p-3 rounded-xl bg-muted/30 border border-border/50">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-bold text-foreground">{review.reviewer_name}</span>
                <div className="flex items-center gap-2">
                  <span className="text-[9px] text-muted-foreground">
                    {new Date(review.created_at).toLocaleDateString("ja-JP")}
                  </span>
                  {myReviewIds.includes(review.id) && (
                    <button
                      onClick={() => handleDelete(review.id)}
                      className="text-destructive hover:text-destructive/80 transition-colors"
                      title="削除"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-0.5 mb-1.5">
                {[1, 2, 3, 4, 5].map(s => (
                  <Star key={s} className={`w-3 h-3 ${s <= review.rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30"}`} />
                ))}
              </div>
              <p className="text-[11px] text-muted-foreground leading-relaxed">{review.comment}</p>
              {review.photo_url && (
                <img src={review.photo_url} alt="Review photo" className="mt-2 w-20 h-20 rounded-lg object-cover border border-border/30" />
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground text-center py-4">まだレビューがありません</p>
      )}
    </div>
  );
};

const RestaurantDetailModal = ({ restaurant, open, onOpenChange }: RestaurantDetailModalProps) => {
  const { t } = useLanguage();
  const [heroPlaying, setHeroPlaying] = useState(false);
  const [heroMuted, setHeroMuted] = useState(true);
  const [foodPlaying, setFoodPlaying] = useState(false);
  const [reservationOpen, setReservationOpen] = useState(false);
  const [googleInfoOpen, setGoogleInfoOpen] = useState(false);
  const [heroMode, setHeroMode] = useState<'image' | 'video'>('image');
  const [authOpen, setAuthOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [activeDetailTab, setActiveDetailTab] = useState<"overview" | "menu" | "reviews">("overview");
  const heroTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { isLiked, toggleLike } = useLikes();
  const { user } = useAuth();
  const { isFavorited, toggleFavorite } = useFavorites(user?.id);

  const { data: shops } = useShops();

  const shopData: ShopRow | undefined = shops?.find(s =>
    (restaurant?.shopId && s.id === restaurant.shopId) ||
    s.name === restaurant?.name
  );

  const effectiveShopId = shopData?.id || restaurant?.shopId;
  const { data: shopPhotos } = useShopPhotos(effectiveShopId);
  const addPhoto = useAddShopPhoto();

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !effectiveShopId) return;
    setUploading(true);
    try {
      await addPhoto.mutateAsync({ shopId: effectiveShopId, file });
    } catch {
      // silent fail
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const description = shopData?.description || "";
  const hours = shopData?.open_time && shopData?.close_time
    ? `${shopData.open_time}〜${shopData.close_time}${shopData.last_order_time ? `（L.O. ${shopData.last_order_time}）` : ""}`
    : "";
  const phone = shopData?.phone || "";
  const seats = shopData?.total_seats || 0;
  const avgPrice = shopData?.price_display || restaurant?.price || "";
  const categories: string[] = (shopData?.categories as string[]) || [];
  const heroVideo = shopData?.video_url || restaurant?.videoUrl || "";
  const rating = Number(shopData?.rating) || restaurant?.rating || 4.0;
  const area = shopData?.area || restaurant?.area || "";

  const isGoroichi = restaurant?.name === "Goroichi";

  useEffect(() => {
    if (!open || !restaurant) return;
    if (!heroVideo) return;

    if (isGoroichi) {
      setHeroMode('video');
      setHeroPlaying(true);
    } else {
      setHeroMode('image');
      setHeroPlaying(false);
    }

    if (!isGoroichi) {
      heroTimerRef.current = setInterval(() => {
        setHeroMode(prev => prev === 'image' ? 'video' : 'image');
      }, 5000);
    }

    return () => {
      if (heroTimerRef.current) clearInterval(heroTimerRef.current);
    };
  }, [open, restaurant, heroVideo, isGoroichi]);

  if (!restaurant) return null;

  return (
    <>
    <Dialog open={open} onOpenChange={(o) => { setHeroPlaying(false); setFoodPlaying(false); onOpenChange(o); }}>
      <DialogContent className="max-w-3xl max-h-[90vh] p-0 gap-0 rounded-2xl border-none overflow-hidden animate-scale-in">
        <button
          onClick={() => onOpenChange(false)}
          className="fixed top-3 right-3 z-[60] w-10 h-10 rounded-full flex items-center justify-center transition-colors"
          style={{
            background: "hsla(0, 0%, 0%, 0.6)",
            backdropFilter: "blur(8px)",
            border: "1px solid hsla(0, 0%, 100%, 0.15)",
          }}
        >
          <X className="w-5 h-5 text-white" />
        </button>

        <div className="overflow-y-auto max-h-[90vh]">
        {/* Hero video/image section */}
        <div className="relative h-64 sm:h-80 bg-black overflow-hidden">
          {(heroPlaying || heroMode === 'video') && heroVideo ? (
            <video
              src={heroVideo}
              autoPlay
              loop
              muted={heroMuted}
              playsInline
              className="w-full h-full object-cover transition-opacity duration-700"
            />
          ) : (
            <SmartImage src={restaurant.image} alt={restaurant.name} width={1200} priority loadFull className="w-full h-full transition-opacity duration-700" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent pointer-events-none" />

          {!heroPlaying && heroVideo && (
            <button
              onClick={() => setHeroPlaying(true)}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center hover:bg-white/30 transition-all hover:scale-110"
            >
              <Play className="w-7 h-7 text-white fill-white" />
            </button>
          )}

          {heroPlaying && (
            <button
              onClick={() => setHeroMuted(!heroMuted)}
              className="absolute top-4 left-4 w-9 h-9 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center hover:bg-black/60 transition-colors"
            >
              {heroMuted ? <VolumeX className="w-4 h-4 text-white" /> : <Volume2 className="w-4 h-4 text-white" />}
            </button>
          )}
          <div className="absolute bottom-0 left-0 right-0 p-6">
            <div className="flex items-center gap-2 mb-2">
              {categories.map((cat) => (
                <span key={cat} className="px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-sm text-white text-xs font-medium">
                  {cat}
                </span>
              ))}
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white mb-1">{restaurant.name}</h2>
            <div className="flex items-center gap-3 text-white/80 text-sm">
              <div className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                <span>{area}</span>
              </div>
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3.5 h-3.5 ${i < Math.floor(rating) ? "fill-yellow-400 text-yellow-400" : "text-white/30"}`}
                  />
                ))}
                <span className="font-bold text-white ml-1">{rating}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action buttons - equalized */}
        <div className="px-4 pt-4 flex gap-2">
          <Button
            onClick={() => setReservationOpen(true)}
            className="flex-1 h-12 rounded-xl text-sm font-black bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg"
          >
            {t("detail.reserveNow")}
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              if (!user) {
                setAuthOpen(true);
                return;
              }
              if (restaurant.shopId) {
                toggleFavorite.mutate(restaurant.shopId);
              }
            }}
            className="flex-1 h-12 rounded-xl text-sm font-black transition-all"
            style={{
              background: restaurant.shopId && isFavorited(restaurant.shopId) ? "hsla(0, 80%, 55%, 0.1)" : "transparent",
              borderColor: restaurant.shopId && isFavorited(restaurant.shopId) ? "hsl(0, 80%, 55%)" : "hsl(var(--border))",
              color: restaurant.shopId && isFavorited(restaurant.shopId) ? "hsl(0, 80%, 55%)" : "hsl(var(--foreground))",
            }}
          >
            <Heart
              className={`w-5 h-5 transition-all ${restaurant.shopId && isFavorited(restaurant.shopId) ? "fill-red-500 text-red-500" : "text-muted-foreground"}`}
            />
            LIKE
          </Button>
        </div>

        {/* Tab navigation */}
        <div className="px-4 pt-3">
          <div className="flex rounded-xl bg-muted/50 border border-border p-1">
            {([
              { key: "overview" as const, label: t("detail.overview") },
              { key: "menu" as const, label: t("detail.menu") },
              { key: "reviews" as const, label: t("detail.reviews") },
            ]).map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveDetailTab(tab.key)}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeDetailTab === tab.key
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab content */}
        <div className="p-4 space-y-3">
          {activeDetailTab === "overview" && (
            <>
              {description && (
                <p className="text-xs text-muted-foreground leading-relaxed">{description}</p>
              )}

              <div className="grid grid-cols-3 gap-2">
                <div className="bg-muted/50 rounded-lg p-3">
                  <Clock className="w-4 h-4 mb-1 text-primary" />
                  <p className="text-[9px] text-muted-foreground">{t("detail.hours")}</p>
                  <p className="text-[11px] font-bold text-foreground leading-tight mt-0.5">{hours || "—"}</p>
                </div>
                <div className="bg-muted/50 rounded-lg p-3">
                  <Star className="w-4 h-4 mb-1 text-primary" />
                  <p className="text-[9px] text-muted-foreground">{t("detail.budget")}</p>
                  <p className="text-[11px] font-bold text-foreground leading-tight mt-0.5">{avgPrice || "—"}</p>
                </div>
                <div className="bg-muted/50 rounded-lg p-3">
                  <Users className="w-4 h-4 mb-1 text-primary" />
                  <p className="text-[9px] text-muted-foreground">{t("detail.seats")}</p>
                  <p className="text-[11px] font-bold text-foreground leading-tight mt-0.5">{seats}{t("generic.seat")}</p>
                </div>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setGoogleInfoOpen(true);
                }}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-primary/10 hover:bg-primary/20 border border-primary/20 transition-colors text-sm font-bold text-primary"
              >
                <ExternalLink className="w-4 h-4" />
                Googleで詳細を見る
              </button>

              {/* Photos section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-foreground">写真</h3>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="flex items-center gap-1.5 text-xs font-bold text-primary hover:underline disabled:opacity-50"
                  >
                    <ImagePlus className="w-3.5 h-3.5" />
                    {uploading ? "アップロード中..." : "写真を追加"}
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handlePhotoUpload}
                  />
                </div>
                {shopPhotos && shopPhotos.length > 0 && (
                  <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                    {shopPhotos.map(photo => (
                      <SmartImage
                        key={photo.id}
                        src={photo.image_url}
                        alt="User photo"
                        width={200}
                        className="w-24 h-24 rounded-lg shrink-0 border border-border/30 cursor-pointer hover:opacity-80 transition-opacity"
                        onClick={() => setLightboxUrl(photo.image_url)}
                      />
                    ))}
                  </div>
                )}
                {(!shopPhotos || shopPhotos.length === 0) && (
                  <p className="text-xs text-muted-foreground text-center py-3">まだ写真がありません。最初の写真を追加しましょう！</p>
                )}
              </div>
            </>
          )}

          {activeDetailTab === "menu" && (
            <>
              <div className="flex items-center gap-4 bg-accent/10 rounded-xl p-4 border border-accent/20">
                <div className="relative w-24 h-24 rounded-lg overflow-hidden shrink-0 shadow-md bg-black">
                  {foodPlaying && heroVideo ? (
                    <video
                      src={heroVideo}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <>
                      <SmartImage src={restaurant.image} alt={restaurant.name} width={300} className="w-full h-full" />
                      {heroVideo && (
                        <button
                          onClick={() => setFoodPlaying(true)}
                          className="absolute inset-0 flex items-center justify-center bg-black/30 hover:bg-black/40 transition-colors"
                        >
                          <Play className="w-6 h-6 text-white fill-white" />
                        </button>
                      )}
                    </>
                  )}
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">人気メニューの価格帯</p>
                  <p className="text-2xl font-black text-foreground">{restaurant.price}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">〜 平均 {avgPrice}</p>
                </div>
              </div>

              {/* Favorite food ranking */}
              <div className="space-y-2">
                <h3 className="text-sm font-black text-foreground">🏆 人気メニューランキング</h3>
                {[
                  { rank: 1, name: "おすすめ盛り合わせ", price: "¥1,200" },
                  { rank: 2, name: "本日の特選", price: "¥980" },
                  { rank: 3, name: "シェフのおすすめ", price: "¥1,500" },
                ].map(item => (
                  <div key={item.rank} className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 border border-border/50">
                    <span
                      className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-black text-white shrink-0"
                      style={{
                        background: item.rank === 1
                          ? "linear-gradient(135deg, hsl(43, 96%, 56%), hsl(30, 100%, 50%))"
                          : item.rank === 2
                          ? "linear-gradient(135deg, hsl(0, 0%, 75%), hsl(0, 0%, 63%))"
                          : "linear-gradient(135deg, hsl(25, 57%, 50%), hsl(15, 50%, 35%))",
                      }}
                    >
                      {item.rank}
                    </span>
                    <div className="flex-1">
                      <p className="text-xs font-bold text-foreground">{item.name}</p>
                    </div>
                    <span className="text-xs font-bold text-primary">{item.price}</span>
                  </div>
                ))}
              </div>
            </>
          )}

          {activeDetailTab === "reviews" && (
            <ReviewsSection shopId={shopData?.id || restaurant.shopId} />
          )}
        </div>
        </div>
      </DialogContent>
    </Dialog>

    {/* Photo lightbox */}
    <PhotoLightbox imageUrl={lightboxUrl} open={!!lightboxUrl} onClose={() => setLightboxUrl(null)} />

    {/* Reservation modal */}
    <ReservationModal
      restaurantName={restaurant.name}
      shopId={restaurant.shopId}
      open={reservationOpen}
      onOpenChange={setReservationOpen}
    />

    {/* Google info modal */}
    <GoogleInfoModal
      open={googleInfoOpen}
      onOpenChange={setGoogleInfoOpen}
      shopName={restaurant.name}
      rating={rating}
      description={description}
      phone={phone}
      hours={hours}
    />
    <AuthModal open={authOpen} onOpenChange={setAuthOpen} />
    </>
  );
};

export default RestaurantDetailModal;
