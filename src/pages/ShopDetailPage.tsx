import SmartImage from "@/components/ui/SmartImage";
import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Star, MapPin, Clock, Users, Play, Volume2, VolumeX, ExternalLink, Heart, ImagePlus, Trash2, Send, CheckCircle2, Edit3, Globe, CreditCard, Settings, ChevronLeft, ChevronRight, X, Ticket, Zap, Tag, Percent } from "lucide-react";
import { useMediaCompression } from "@/hooks/useMediaCompression";
import { compressImage } from "@/lib/mediaCompression";
import CompressionStatus from "@/components/CompressionStatus";
import { useShops, ShopRow } from "@/hooks/useShops";
import { useReviews, useAddReview, useDeleteReview } from "@/hooks/useReviews";
import { useShopPhotos, useAddShopPhoto } from "@/hooks/useShopPhotos";
import { useAuth } from "@/hooks/useAuth";
import { useFavorites } from "@/hooks/useFavorites";
import { useLikes } from "@/hooks/useLikes";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ReservationModal from "@/components/ReservationModal";
import GoogleInfoModal from "@/components/GoogleInfoModal";
import AuthModal from "@/components/AuthModal";
import ShopBadges from "@/components/ShopBadges";
import ShopEditModal from "@/components/ShopEditModal";
import BottomNav from "@/components/BottomNav";
import { useLanguage } from "@/contexts/LanguageContext";
import { useShopCoupons, ShopCoupon } from "@/hooks/useShopCoupons";

// ---- local storage reviews tracking ----
const MY_REVIEWS_KEY = "my_review_ids";
const getMyReviewIds = (): string[] => {
  try { return JSON.parse(localStorage.getItem(MY_REVIEWS_KEY) || "[]"); } catch { return []; }
};
const addMyReviewId = (id: string) => {
  const ids = getMyReviewIds(); ids.push(id);
  localStorage.setItem(MY_REVIEWS_KEY, JSON.stringify(ids));
};
const removeMyReviewId = (id: string) => {
  const ids = getMyReviewIds().filter(i => i !== id);
  localStorage.setItem(MY_REVIEWS_KEY, JSON.stringify(ids));
};

// ---- Ticker ----
const tickerItems = [
  "🎉 新規登録で500円OFFクーポン配布中！",
  "🔥 本日限定キャンペーン実施中",
  "🍽️ 週末ディナー予約で10%OFF",
  "⭐ 口コミ投稿でポイント2倍！",
  "🎊 フォロワー限定メニュー公開中",
];

const Ticker = () => (
  <div className="overflow-hidden bg-primary/10 border-b border-primary/20">
    <div className="animate-marquee whitespace-nowrap py-1.5 flex">
      {[...tickerItems, ...tickerItems].map((item, i) => (
        <span key={i} className="mx-8 text-xs font-bold text-primary">{item}</span>
      ))}
    </div>
  </div>
);

// ---- Stories Lightbox with navigation ----
interface StoryPhoto { image_url: string; created_at: string; }
const StoriesLightbox = ({ photos, startIndex, onClose }: { photos: StoryPhoto[]; startIndex: number; onClose: () => void }) => {
  const [currentIndex, setCurrentIndex] = useState(startIndex);

  const goNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentIndex < photos.length - 1) setCurrentIndex(currentIndex + 1);
    else onClose();
  };
  const goPrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center" onClick={onClose}>
      <div className="absolute top-4 left-4 right-4 flex gap-1 z-10">
        {photos.map((_, i) => (
          <div key={i} className="flex-1 h-0.5 rounded-full overflow-hidden bg-white/30">
            <div className={`h-full rounded-full transition-all ${i <= currentIndex ? "bg-white w-full" : "w-0"}`} />
          </div>
        ))}
      </div>
      <button onClick={onClose} className="absolute top-10 right-4 z-10 text-white/80 hover:text-white"><X className="w-6 h-6" /></button>
      <span className="absolute top-10 left-4 z-10 text-white/70 text-xs font-bold">{currentIndex + 1} / {photos.length}</span>
      <img src={photos[currentIndex].image_url} alt="" className="max-w-[90vw] max-h-[85vh] object-contain rounded-lg" onClick={e => e.stopPropagation()} />
      {currentIndex > 0 && (
        <button onClick={goPrev} className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center">
          <ChevronLeft className="w-5 h-5 text-white" />
        </button>
      )}
      {currentIndex < photos.length - 1 && (
        <button onClick={goNext} className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center">
          <ChevronRight className="w-5 h-5 text-white" />
        </button>
      )}
      <div className="absolute inset-0 flex">
        <div className="w-1/3 h-full" onClick={goPrev} />
        <div className="w-1/3 h-full" onClick={e => e.stopPropagation()} />
        <div className="w-1/3 h-full" onClick={goNext} />
      </div>
    </div>
  );
};

import { toast } from "sonner";
// ---- Overview Settings Modal (NO LOGIN REQUIRED) ----
const OverviewSettingsModal = ({ open, onOpenChange, shopId, field, onSuccess }: { open: boolean; onOpenChange: (v: boolean) => void; shopId: string; field: "budget" | "seats" | "language" | "payment"; onSuccess?: () => void }) => {
  const [budgetMin, setBudgetMin] = useState("");
  const [seatCount, setSeatCount] = useState("");
  const [selectedLangs, setSelectedLangs] = useState<string[]>([]);
  const [hasCard, setHasCard] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [seatError, setSeatError] = useState("");

  const titles: Record<string, string> = { budget: "予算情報を追加", seats: "座席情報を追加", language: "言語情報を追加", payment: "決済情報を追加" };

  const handleSubmit = async () => {
    if (field === "seats") {
      const num = parseInt(seatCount);
      if (!seatCount || isNaN(num) || num <= 0 || !Number.isInteger(num)) {
        setSeatError("正の整数を入力してください");
        return;
      }
      setSeatError("");
    }
    setSubmitting(true);
    try {
      const deviceId = localStorage.getItem("device_id") || crypto.randomUUID();
      localStorage.setItem("device_id", deviceId);

      const payload: any = { shop_id: shopId, submitted_by: deviceId };
      if (field === "budget") payload.budget_min = parseInt(budgetMin) || null;
      if (field === "seats") payload.seat_count = parseInt(seatCount);
      if (field === "language") payload.spoken_languages = selectedLangs;
      if (field === "payment") payload.has_credit_card = hasCard;

      const { error } = await supabase.from("shop_edit_submissions").insert(payload);
      if (error) {
        console.error("Supabase insert error:", error);
        toast.error("保存に失敗しました");
        return;
      }
      toast.success(field === "seats" ? "席数を更新しました" : "情報を更新しました");
      onSuccess?.();
      onOpenChange(false);
    } catch (err) {
      console.error("Submit error:", err);
      toast.error("保存に失敗しました");
    } finally { setSubmitting(false); }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[340px] rounded-2xl">
        <DialogHeader><DialogTitle className="text-sm font-bold">{titles[field]}</DialogTitle></DialogHeader>
        <div className="space-y-3 pt-2">
          {field === "budget" && (
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">平均予算 (ドン)</label>
              <Input type="number" placeholder="例: 200000" value={budgetMin} onChange={e => setBudgetMin(e.target.value)} />
            </div>
          )}
          {field === "seats" && (
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">座席数</label>
              <Input type="number" placeholder="例: 30" value={seatCount} onChange={e => { setSeatCount(e.target.value); setSeatError(""); }} />
              {seatError && <p className="text-xs text-destructive mt-1">{seatError}</p>}
            </div>
          )}
          {field === "language" && (
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">対応言語（複数選択可）</label>
              <div className="flex flex-wrap gap-1.5">
                {["英語", "日本語", "ベトナム語", "中国語", "韓国語"].map(lang => (
                  <button
                    key={lang}
                    onClick={() => setSelectedLangs(prev => prev.includes(lang) ? prev.filter(l => l !== lang) : [...prev, lang])}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                      selectedLangs.includes(lang)
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted/50 text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>
          )}
          {field === "payment" && (
            <div className="flex items-center gap-3">
              <Checkbox id="cc" checked={hasCard} onCheckedChange={v => setHasCard(!!v)} />
              <label htmlFor="cc" className="text-xs text-foreground cursor-pointer">クレジットカード対応</label>
            </div>
          )}
          <Button onClick={handleSubmit} disabled={submitting} className="w-full text-xs font-bold" size="sm">
            {submitting ? "送信中..." : "情報を追加"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// ---- Hero Media Settings Modal ----
const HeroMediaSettingsModal = ({ open, onOpenChange, shopId, shopPhotos, onUpload }: {
  open: boolean; onOpenChange: (v: boolean) => void; shopId: string;
  shopPhotos: Array<{ id: string; image_url: string; file_path: string }>;
  onUpload: (file: File) => Promise<void>;
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const compression = useMediaCompression();
  const heroMedia = shopPhotos.slice(0, 5);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const result = await compression.compress(file);
      const compressed = new File([result.blob], file.name, { type: result.mimeType });
      setUploading(true);
      await onUpload(compressed);
    } catch {
      // compression error shown via CompressionStatus
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[360px] rounded-2xl">
        <DialogHeader><DialogTitle className="text-sm font-bold">メイン写真・動画を管理</DialogTitle></DialogHeader>
        <div className="space-y-3 pt-2">
          <p className="text-[10px] text-muted-foreground">最大5枚の写真・動画が3秒ごとに自動切り替えされます</p>
          <div className="grid grid-cols-3 gap-2">
            {heroMedia.map((m, i) => (
              <div key={m.id} className="relative aspect-square rounded-lg overflow-hidden border border-border">
                <img src={m.image_url} alt="" className="w-full h-full object-cover" />
                <span className="absolute top-1 left-1 bg-black/60 text-white text-[8px] px-1 rounded">{i + 1}</span>
              </div>
            ))}
            {heroMedia.length < 5 && (
              <button onClick={() => fileRef.current?.click()} disabled={uploading || compression.compressing}
                className="aspect-square rounded-lg border-2 border-dashed border-border flex items-center justify-center hover:bg-muted/30 transition-colors">
                <ImagePlus className="w-5 h-5 text-muted-foreground" />
              </button>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*,video/*" className="hidden" onChange={handleFile} />
          <CompressionStatus progress={compression.progress} result={compression.result} error={compression.error} compressing={compression.compressing} />
          {uploading && <p className="text-[10px] text-primary text-center">アップロード中...</p>}
          <p className="text-[9px] text-muted-foreground text-center">写真をアップロードするとメインビジュアルに表示されます</p>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// ---- Reviews Section ----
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
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async () => {
    if (!shopId || !comment.trim()) return;
    setUploading(true);
    let photoUrl: string | null = null;
    if (addPhoto && photoFile) {
      try {
        const compressed = await compressImage(photoFile);
        const ext = compressed.mimeType === "image/webp" ? "webp" : "jpg";
        const rand = Math.random().toString(36).slice(2, 8);
        const filePath = `reviews/${shopId}/${Date.now()}-${rand}.${ext}`;
        const { error: uploadErr } = await supabase.storage
          .from("shop-photos")
          .upload(filePath, compressed.blob, { contentType: compressed.mimeType, upsert: false });
        if (!uploadErr) {
          const { data: urlData } = supabase.storage.from("shop-photos").getPublicUrl(filePath);
          photoUrl = urlData.publicUrl;
        }
      } catch { /* compression failed, skip photo */ }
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
    deleteReview.mutate({ id: reviewId, shop_id: shopId }, { onSuccess: () => removeMyReviewId(reviewId) });
  };

  return (
    <div className="space-y-3 px-4 pb-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-black text-foreground">レビュー</h3>
        <button onClick={() => setShowForm(!showForm)} className="text-xs font-bold text-primary hover:underline">
          {showForm ? "キャンセル" : "レビューを書く"}
        </button>
      </div>
      {showForm && (
        <div className="space-y-2 p-3 rounded-xl bg-muted/50 border border-border">
          <input value={name} onChange={e => setName(e.target.value)} placeholder="名前（任意）" maxLength={50}
            className="w-full px-3 py-2 rounded-lg bg-background border border-border text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map(s => (
              <button key={s} onClick={() => setRating(s)}>
                <Star className={`w-5 h-5 transition-colors ${s <= rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`} />
              </button>
            ))}
          </div>
          <textarea value={comment} onChange={e => setComment(e.target.value)} placeholder="コメントを入力..." rows={3} maxLength={500}
            className="w-full px-3 py-2 rounded-lg bg-background border border-border text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none" />
          <div className="flex items-center justify-end gap-2">
            <Checkbox id="add-photo-detail" checked={addPhoto} onCheckedChange={(c) => { setAddPhoto(!!c); if (!c) { setPhotoFile(null); setPhotoPreview(null); } }} />
            <label htmlFor="add-photo-detail" className="text-xs text-muted-foreground cursor-pointer">写真を追加</label>
          </div>
          {addPhoto && (
            <div className="space-y-2">
              <button onClick={() => photoInputRef.current?.click()}
                className="w-full py-2 rounded-lg border border-dashed border-border text-xs text-muted-foreground hover:bg-muted/30 transition-colors">
                <ImagePlus className="w-4 h-4 inline mr-1.5" />{photoFile ? photoFile.name : "写真を選択"}
              </button>
              <input ref={photoInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoSelect} />
              {photoPreview && <img src={photoPreview} alt="Preview" className="w-20 h-20 rounded-lg object-cover border border-border/50" />}
            </div>
          )}
          <Button onClick={handleSubmit} disabled={!comment.trim() || addReview.isPending || uploading} className="w-full py-2 rounded-lg text-xs font-bold" size="sm">
            <Send className="w-3.5 h-3.5 mr-1.5" />{uploading ? "アップロード中..." : addReview.isPending ? "送信中..." : "投稿する"}
          </Button>
        </div>
      )}
      {isLoading ? (
        <div className="flex justify-center py-4"><div className="animate-spin w-5 h-5 border-2 border-primary border-t-transparent rounded-full" /></div>
      ) : reviews && reviews.length > 0 ? (
        <div className="space-y-2">
          {reviews.map(review => (
            <div key={review.id} className="p-3 rounded-xl bg-muted/30 border border-border/50">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-bold text-foreground">{review.reviewer_name}</span>
                <div className="flex items-center gap-2">
                  <span className="text-[9px] text-muted-foreground">{new Date(review.created_at).toLocaleDateString("ja-JP")}</span>
                  {myReviewIds.includes(review.id) && (
                    <button onClick={() => handleDelete(review.id)} className="text-destructive hover:text-destructive/80 transition-colors" title="削除">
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
              {review.photo_url && <img src={review.photo_url} alt="Review photo" className="mt-2 w-20 h-20 rounded-lg object-cover border border-border/30" />}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground text-center py-4">まだレビューがありません</p>
      )}
    </div>
  );
};

// ---- Main Page ----
const ShopDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { t } = useLanguage();
  const { data: shops, isLoading } = useShops();
  const { user } = useAuth();
  const { isFavorited, toggleFavorite } = useFavorites(user?.id);
  const { data: reviews } = useReviews(id);

  const { data: submissions } = useQuery({
    queryKey: ["shop_submissions", id],
    enabled: !!id,
    queryFn: async () => {
      const { data } = await supabase
        .from("shop_edit_submissions")
        .select("budget_min, spoken_languages, has_credit_card, seat_count, selected_categories")
        .eq("shop_id", id!);
      return data || [];
    },
  });

  const aggregatedData = useMemo(() => {
    if (!submissions || submissions.length === 0) return { languages: [] as string[], hasCreditCard: false, avgBudget: null as string | null, reportedSeats: null as number | null };
    const langCounts: Record<string, number> = {};
    submissions.forEach(s => s.spoken_languages?.forEach((l: string) => { langCounts[l] = (langCounts[l] || 0) + 1; }));
    const trustedLangs = Object.entries(langCounts).filter(([, c]) => c > submissions.length * 0.2).map(([l]) => l);
    const creditCount = submissions.filter(s => s.has_credit_card === true).length;
    const budgets = submissions.filter(s => s.budget_min).map(s => s.budget_min!);
    const seats = submissions.filter(s => s.seat_count).map(s => s.seat_count!);
    const avgBudgetVal = budgets.length > 0 ? Math.round(budgets.reduce((a, b) => a + b, 0) / budgets.length) : null;
    const avgBudgetStr = avgBudgetVal ? `${(avgBudgetVal / 1000).toFixed(0)},000ドン` : null;
    return {
      languages: trustedLangs,
      hasCreditCard: creditCount > submissions.length * 0.3,
      avgBudget: avgBudgetStr,
      reportedSeats: seats.length > 0 ? Math.round(seats.reduce((a, b) => a + b, 0) / seats.length) : null,
    };
  }, [submissions]);

  const shop = shops?.find(s => s.id === id);

  const [heroMuted, setHeroMuted] = useState(true);
  const [heroPlaying, setHeroPlaying] = useState(false);
  const [activeTab, setActiveTab] = useState<"reservation" | "overview" | "menu" | "reviews">("reservation");
  const [reservationOpen, setReservationOpen] = useState(false);
  const [googleInfoOpen, setGoogleInfoOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [isFollowing, setIsFollowing] = useState(() => {
    if (!id) return false;
    try { return JSON.parse(localStorage.getItem(`follow_${id}`) || "false"); } catch { return false; }
  });
  const [followerCount, setFollowerCount] = useState(() => {
    if (!id) return 0;
    try {
      const stored = localStorage.getItem(`followers_count_${id}`);
      return stored ? parseInt(stored) : 0;
    } catch { return 0; }
  });
  const [storyLightbox, setStoryLightbox] = useState<{ photos: StoryPhoto[]; startIndex: number } | null>(null);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [settingsField, setSettingsField] = useState<"budget" | "seats" | "language" | "payment" | null>(null);
  const [heroSettingsOpen, setHeroSettingsOpen] = useState(false);
  // Auto-rotate between shop and user data every 5 seconds
  const [overviewShowUser, setOverviewShowUser] = useState(false);
  const [couponModalOpen, setCouponModalOpen] = useState(false);
  const [guerrillaCouponModal, setGuerrillaCouponModal] = useState(false);
  const [hasCheckedIn, setHasCheckedIn] = useState(false);
  useEffect(() => {
    const iv = setInterval(() => setOverviewShowUser(prev => !prev), 5000);
    return () => clearInterval(iv);
  }, []);

  // Fetch active coupons for this shop
  const { data: activeCoupons } = useShopCoupons(id);

  // Fetch guerrilla coupons (is_auto=true with very short validity)
  const guerrillaCoupons = useMemo(() => {
    if (!activeCoupons) return [];
    return activeCoupons.filter(c => {
      // Guerrilla coupons have title containing "ゲリラ" or valid_from === valid_until (same-day flash)
      return c.title.includes("ゲリラ") || (c.valid_from === c.valid_until && c.is_auto);
    });
  }, [activeCoupons]);

  // Hero carousel state
  const [heroSlideIndex, setHeroSlideIndex] = useState(0);
  const heroTouchStartX = useRef<number | null>(null);
  const heroAutoTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  // Swipe-back state for this page
  const [swipeDx, setSwipeDx] = useState(0);
  const swipeStartX = useRef<number | null>(null);
  const swipeStartY = useRef<number | null>(null);

  const { data: shopPhotos } = useShopPhotos(id);
  const addPhoto = useAddShopPhoto();
  const photoCompression = useMediaCompression();

  const heroVideo = shop?.video_url || "";
  const reviewCount = reviews?.length || 0;
  const rating = reviewCount > 0 ? Number((reviews!.reduce((sum, r) => sum + r.rating, 0) / reviewCount).toFixed(1)) : 3.0;
  const avgPrice = shop?.price_display || "";
  const description = shop?.description || "";
  const hours = shop?.open_time && shop?.close_time
    ? `${shop.open_time}〜${shop.close_time}${shop.last_order_time ? `（L.O. ${shop.last_order_time}）` : ""}`
    : "";
  const phone = shop?.phone || "";
  const seats = shop?.total_seats || 0;
  const categories: string[] = (shop?.categories as string[]) || [];
  const heroImage = shop?.image_url || "/placeholder.svg";

  // Build hero media array: max 5 items (shop main image + uploaded photos)
  const heroMedia = useMemo(() => {
    const items: { url: string; type: "image" | "video" }[] = [];
    // Add uploaded photos/videos first (prioritize real content)
    if (shopPhotos) {
      for (const p of shopPhotos) {
        if (items.length >= 5) break;
        const isVideo = p.file_path?.startsWith("videos/") || p.image_url?.match(/\.(mp4|webm|mov)$/i);
        items.push({ url: p.image_url, type: isVideo ? "video" : "image" });
      }
    }
    // If still no items, add shop video or image (skip placeholder)
    if (items.length === 0) {
      if (heroVideo) items.push({ url: heroVideo, type: "video" });
      else if (shop?.image_url && shop.image_url !== "/placeholder.svg") items.push({ url: shop.image_url, type: "image" });
    }
    return items;
  }, [heroVideo, shop?.image_url, shopPhotos]);

  // Auto-rotate hero every 3 seconds (pause on manual swipe)
  const resetHeroTimer = useCallback(() => {
    if (heroAutoTimer.current) clearInterval(heroAutoTimer.current);
    if (heroMedia.length <= 1) return;
    heroAutoTimer.current = setInterval(() => {
      setHeroSlideIndex(prev => (prev + 1) % heroMedia.length);
    }, 3000);
  }, [heroMedia.length]);

  useEffect(() => {
    resetHeroTimer();
    return () => { if (heroAutoTimer.current) clearInterval(heroAutoTimer.current); };
  }, [resetHeroTimer]);

  // Hero swipe handlers
  const onHeroTouchStart = useCallback((e: React.TouchEvent) => {
    heroTouchStartX.current = e.touches[0].clientX;
  }, []);
  const onHeroTouchEnd = useCallback((e: React.TouchEvent) => {
    if (heroTouchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - heroTouchStartX.current;
    heroTouchStartX.current = null;
    if (Math.abs(dx) < 50) return;
    if (dx < -50) setHeroSlideIndex(prev => (prev + 1) % heroMedia.length);
    else if (dx > 50) setHeroSlideIndex(prev => (prev - 1 + heroMedia.length) % heroMedia.length);
    resetHeroTimer();
  }, [heroMedia.length, resetHeroTimer]);

  // Page-level swipe-back (from anywhere — swipe right to go back)
  const onPageTouchStart = useCallback((e: React.TouchEvent) => {
    swipeStartX.current = e.touches[0].clientX;
    swipeStartY.current = e.touches[0].clientY;
    setSwipeDx(0);
  }, []);
  const onPageTouchMove = useCallback((e: React.TouchEvent) => {
    if (swipeStartX.current === null || swipeStartY.current === null) return;
    const dx = e.touches[0].clientX - swipeStartX.current;
    const dy = Math.abs(e.touches[0].clientY - swipeStartY.current);
    if (dx > 10 && dy < 80) setSwipeDx(dx);
    else if (dy > 80) { swipeStartX.current = null; setSwipeDx(0); }
  }, []);
  const onPageTouchEnd = useCallback(() => {
    if (swipeStartX.current === null) return;
    if (swipeDx > 80) navigate(-1);
    swipeStartX.current = null;
    swipeStartY.current = null;
    setSwipeDx(0);
  }, [swipeDx, navigate]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !id) return;
    try {
      const result = await photoCompression.compress(file);
      const compressed = new File([result.blob], file.name, { type: result.mimeType });
      setUploading(true);
      await addPhoto.mutateAsync({ shopId: id, file: compressed });
    } catch { }
    finally { setUploading(false); if (fileInputRef.current) fileInputRef.current.value = ""; }
  };

  const handleHeroUpload = async (file: File) => {
    if (!id) return;
    const result = await photoCompression.compress(file);
    const compressed = new File([result.blob], file.name, { type: result.mimeType });
    await addPhoto.mutateAsync({ shopId: id, file: compressed });
  };

  const handleFollow = () => {
    if (!id) return;
    const newFollowing = !isFollowing;
    setIsFollowing(newFollowing);
    localStorage.setItem(`follow_${id}`, JSON.stringify(newFollowing));
    const currentCount = parseInt(localStorage.getItem(`followers_count_${id}`) || "0");
    const newCount = newFollowing ? currentCount + 1 : Math.max(0, currentCount - 1);
    setFollowerCount(newCount);
    localStorage.setItem(`followers_count_${id}`, String(newCount));
  };

  const handleCheckIn = () => {
    if (!user) { setAuthOpen(true); return; }
    setHasCheckedIn(true);
    if (guerrillaCoupons.length > 0) {
      setGuerrillaCouponModal(true);
    } else {
      toast.success("チェックインしました！🎉");
    }
  };

  // Tab swipe removed — swipe right anywhere navigates back

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin w-8 h-8 border-3 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!shop) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-4">
        <p className="text-muted-foreground">店舗が見つかりません</p>
        <Button onClick={() => navigate("/")} variant="outline">ホームに戻る</Button>
      </div>
    );
  }

  const tabs = [
    { key: "reservation" as const, label: "今すぐ予約" },
    { key: "overview" as const, label: t("detail.overview") },
    { key: "menu" as const, label: t("detail.menu") },
    { key: "reviews" as const, label: t("detail.reviews") },
  ];

  const currentSlide = heroMedia[heroSlideIndex % heroMedia.length];

  return (
    <div className="min-h-screen bg-background pb-20 relative" onTouchStart={onPageTouchStart} onTouchMove={onPageTouchMove} onTouchEnd={onPageTouchEnd}>
      {/* Swipe back indicator */}
      {swipeDx > 20 && (
        <div
          className="fixed left-0 top-1/2 -translate-y-1/2 z-[60] flex items-center justify-center transition-all pointer-events-none"
          style={{ opacity: Math.min(1, swipeDx / 100), transform: `translateX(${Math.min(swipeDx * 0.3, 30)}px) translateY(-50%)` }}
        >
          <div className="w-10 h-10 rounded-full bg-primary/80 backdrop-blur-sm flex items-center justify-center shadow-lg">
            <ArrowLeft className="w-5 h-5 text-primary-foreground" />
          </div>
        </div>
      )}
      {/* Ticker */}
      <Ticker />

      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="fixed top-10 left-3 z-50 w-9 h-9 rounded-full flex items-center justify-center"
        style={{ background: "hsla(0,0%,0%,0.5)", backdropFilter: "blur(8px)" }}
      >
        <ArrowLeft className="w-5 h-5 text-white" />
      </button>

      {/* Hero carousel with max 5 items, auto-rotating every 3s */}
      <div className="relative w-full aspect-video bg-black overflow-hidden" onTouchStart={onHeroTouchStart} onTouchEnd={onHeroTouchEnd}>
        {heroMedia.length === 0 ? (
          <div className="w-full h-full flex items-center justify-center">
            <ImagePlus className="w-10 h-10 text-white/20" />
          </div>
        ) : currentSlide?.type === "video" ? (
          <video src={currentSlide.url} autoPlay loop muted={heroMuted} playsInline className="w-full h-full object-cover" />
        ) : (
          <SmartImage src={currentSlide?.url} alt={shop.name} width={1200} priority loadFull className="w-full h-full transition-opacity duration-500" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

        {/* Carousel dots */}
        {heroMedia.length > 1 && (
          <div className="absolute top-3 right-14 flex gap-1 z-10">
            {heroMedia.map((_, i) => (
              <div key={i} className={`w-1.5 h-1.5 rounded-full transition-all ${i === heroSlideIndex % heroMedia.length ? "bg-white scale-125" : "bg-white/40"}`} />
            ))}
          </div>
        )}

        <ShopBadges shop={shop} size="lg" className="absolute top-4 right-4 z-20 flex gap-2.5" />

        {currentSlide?.type === "video" && (
          <button onClick={() => setHeroMuted(!heroMuted)}
            className="absolute top-3 left-14 w-8 h-8 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center">
            {heroMuted ? <VolumeX className="w-4 h-4 text-white" /> : <Volume2 className="w-4 h-4 text-white" />}
          </button>
        )}

        {/* Settings button on hero - opens media manager */}
        <button
          onClick={() => setHeroSettingsOpen(true)}
          className="absolute bottom-3 right-3 z-20 w-8 h-8 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center hover:bg-black/70 transition-colors"
          title="写真・動画を管理"
        >
          <Settings className="w-4 h-4 text-white" />
        </button>

        {/* Bottom info on hero */}
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <div className="flex items-center gap-2 mb-1">
            {categories.map(cat => (
              <span key={cat} className="px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-sm text-white text-[10px] font-medium">{cat}</span>
            ))}
          </div>
          <h1 className="text-2xl font-black text-white">{shop.name}</h1>
          <div className="flex items-center gap-2 text-white/80 text-xs mt-1">
            <MapPin className="w-3 h-3" /><span>{shop.area}</span>
          </div>
        </div>
      </div>

      {/* Instagram-style story circles by date */}
      {shopPhotos && shopPhotos.length > 0 && (() => {
        const grouped = shopPhotos.reduce((acc, photo) => {
          const d = new Date(photo.created_at);
          const key = `${d.getMonth() + 1}/${d.getDate()}`;
          if (!acc[key]) acc[key] = [];
          acc[key].push(photo);
          return acc;
        }, {} as Record<string, typeof shopPhotos>);
        const dateKeys = Object.keys(grouped).slice(0, 10);
        return (
          <div className="flex gap-3 overflow-x-auto no-scrollbar px-4 py-3 border-b border-border">
            {dateKeys.map(dateKey => {
              const photos = grouped[dateKey];
              const thumb = photos[0].image_url;
              const d = new Date(photos[0].created_at);
              const label = `${d.getFullYear().toString().slice(2)}年${d.getMonth()+1}月${d.getDate()}日`;
              return (
                <button key={dateKey} className="flex flex-col items-center gap-1 shrink-0"
                  onClick={() => setStoryLightbox({ photos: photos.map(p => ({ image_url: p.image_url, created_at: p.created_at })), startIndex: 0 })}
                >
                  <div className="w-16 h-16 rounded-full p-[2px]" style={{ background: "linear-gradient(135deg, hsl(340,80%,55%), hsl(30,100%,55%), hsl(50,100%,50%))" }}>
                    <SmartImage src={thumb} alt={dateKey} width={140} className="w-full h-full rounded-full border-2 border-background" />
                  </div>
                  <span className="text-[9px] text-muted-foreground font-medium whitespace-nowrap">{label}</span>
                </button>
              );
            })}
          </div>
        );
      })()}

      {/* Compact stats + actions */}
      <div className="px-4 py-2 border-b border-border space-y-2">
        {/* Star rating + follower circle row */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map(s => {
              const fill = Math.min(1, Math.max(0, rating - (s - 1)));
              return (
                <div key={s} className="relative w-4 h-4">
                  <Star className="w-4 h-4 text-muted-foreground/20 absolute inset-0" />
                  <div className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  </div>
                </div>
              );
            })}
          </div>
          <span className="text-xs font-black text-foreground">{rating}</span>
          <span className="text-[10px] text-muted-foreground">({reviewCount}件)</span>
          <div className="flex-1" />
          <button onClick={handleFollow} className="flex flex-col items-center gap-0.5">
            <div className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-colors ${isFollowing ? "border-primary bg-primary/10" : "border-muted-foreground/30 bg-muted/30"}`}>
              <Heart className={`w-4 h-4 transition-colors ${isFollowing ? "fill-primary text-primary" : "text-muted-foreground"}`} />
            </div>
            <span className="text-[9px] font-bold text-foreground">{followerCount}</span>
          </button>
        </div>
        {/* Action buttons */}
        <div className="flex gap-2">
          <Button onClick={handleCheckIn} size="sm" variant="outline" className="rounded-full text-xs font-bold px-4 h-8">
            <CheckCircle2 className="w-3.5 h-3.5 mr-1" />Check-In
          </Button>
          {hasCheckedIn && guerrillaCoupons.length > 0 && (
            <Button onClick={() => setGuerrillaCouponModal(true)} size="sm"
              className="rounded-full text-xs font-bold px-4 h-8 bg-gradient-to-r from-orange-500 via-red-500 to-orange-500 text-white border-0 hover:from-orange-600 hover:via-red-600 hover:to-orange-600 animate-pulse">
              <Zap className="w-3.5 h-3.5 mr-1" />ゲリラクーポン
            </Button>
          )}
        </div>
      </div>

      {/* Coupon button - only when coupons exist */}
      {activeCoupons && activeCoupons.length > 0 && (
        <div className="px-4 py-2 border-b border-border">
          <button
            onClick={() => setCouponModalOpen(true)}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-accent/60 border border-accent text-accent-foreground text-xs font-bold transition-colors hover:bg-accent"
          >
            <Ticket className="w-4 h-4" />
            クーポン {activeCoupons.length}枚利用可能
          </button>
        </div>
      )}

      {/* Coupon Modal */}
      <Dialog open={couponModalOpen} onOpenChange={setCouponModalOpen}>
        <DialogContent className="max-w-[360px] rounded-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-sm font-bold flex items-center gap-2">
              <Ticket className="w-4 h-4 text-primary" />クーポン一覧
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 pt-1">
            {activeCoupons?.map(c => (
              <div key={c.id} className="rounded-xl border border-primary/20 p-4 space-y-2 bg-primary/5">
                <p className="text-sm font-bold text-foreground flex items-center gap-1.5">
                  {c.is_auto && <Zap className="w-3 h-3 text-yellow-500" />}
                  {c.title}
                </p>
                {c.description && <p className="text-xs text-muted-foreground">{c.description}</p>}
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-1 rounded-lg bg-primary/10 text-primary text-xs font-bold">
                    {c.discount_type === "percent" ? `${c.discount_value}% OFF` : c.discount_type === "fixed" ? `¥${c.discount_value} OFF` : "無料特典"}
                  </span>
                  <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                    <Clock className="w-3 h-3" />{c.valid_from} 〜 {c.valid_until}
                  </span>
                </div>
                <p className="text-[10px] text-muted-foreground">残り: {c.max_uses - c.used_count}回利用可能</p>
              </div>
            ))}
            {(!activeCoupons || activeCoupons.length === 0) && (
              <p className="text-center text-muted-foreground text-sm py-4">現在利用可能なクーポンはありません</p>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Guerrilla Coupon Modal - shown on Check-In */}
      <Dialog open={guerrillaCouponModal} onOpenChange={setGuerrillaCouponModal}>
        <DialogContent className="max-w-[360px] rounded-2xl max-h-[80vh] overflow-y-auto p-0">
          <div className="relative overflow-hidden">
            <div className="bg-gradient-to-r from-yellow-500 via-orange-500 to-yellow-500 px-5 pt-6 pb-4">
              <div className="flex items-center gap-2 mb-1">
                <Zap className="w-5 h-5 text-black" />
                <h2 className="text-lg font-black text-black">ゲリラクーポン</h2>
              </div>
              <p className="text-xs text-black/70">チェックインありがとう！限定クーポンをGET🎉</p>
            </div>
            <div className="p-4 space-y-3">
              {guerrillaCoupons.map(c => (
                <div key={c.id} className="rounded-xl border-2 border-yellow-500/30 p-4 space-y-2 bg-yellow-500/5">
                  <p className="text-sm font-bold text-foreground flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-yellow-500" />
                    {c.title}
                  </p>
                  {c.description && <p className="text-xs text-muted-foreground">{c.description}</p>}
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-3 py-1.5 rounded-xl bg-yellow-500 text-black text-sm font-black">
                      {c.discount_type === "percent" ? `${c.discount_value}% OFF` : c.discount_type === "fixed" ? `¥${c.discount_value} OFF` : "無料特典"}
                    </span>
                  </div>
                  <p className="text-[10px] text-muted-foreground">残り: {c.max_uses - c.used_count}回利用可能</p>
                </div>
              ))}
              {guerrillaCoupons.length === 0 && (
                <p className="text-center text-muted-foreground text-sm py-4">現在ゲリラクーポンはありません</p>
              )}
              <Button onClick={() => { setGuerrillaCouponModal(false); toast.success("チェックインしました！🎉"); }}
                className="w-full font-bold rounded-xl bg-yellow-500 hover:bg-yellow-600 text-black mt-2">
                <CheckCircle2 className="w-4 h-4 mr-1.5" />チェックイン完了
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Tabs */}
      <div className="px-4 pt-3 sticky top-0 bg-background z-30">
        <div className="flex rounded-xl bg-muted/50 border border-border p-1">
          {tabs.map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
              className={`flex-1 py-2 rounded-lg text-[11px] font-bold transition-all ${
                activeTab === tab.key
                  ? tab.key === "reservation" ? "bg-accent text-accent-foreground shadow-sm" : "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div className="pt-3">
        {activeTab === "reservation" && (
          <div className="px-4 pb-4">
            <ReservationModal restaurantName={shop.name} shopId={shop.id} open={true} onOpenChange={() => {}} inline />
          </div>
        )}

        {activeTab === "overview" && (
          <div className="px-4 space-y-3 pb-4">
            {description && <p className="text-xs text-muted-foreground leading-relaxed">{description}</p>}

            {/* Auto-rotating info boxes: show shop data, overlay user data every 5s if available */}
            {(() => {
              const hasUserBudget = submissions && submissions.some(s => s.budget_min);
              const hasUserSeats = submissions && submissions.some(s => s.seat_count);
              const hasUserLang = aggregatedData.languages.length > 0;
              const hasUserPayment = aggregatedData.hasCreditCard;

              return (
                <>
                  <div className="grid grid-cols-3 gap-2">
                    {/* Budget box */}
                    <div className="bg-muted/50 rounded-lg p-3 relative">
                      <button onClick={() => setSettingsField("budget")} className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors">
                        <Settings className="w-3 h-3 text-primary" />
                      </button>
                      <Clock className="w-4 h-4 mb-1 text-primary" />
                      <p className="text-[9px] text-muted-foreground">{t("detail.budget")}</p>
                      <div className="relative overflow-hidden" style={{ minHeight: 20 }}>
                        <p className={`text-[11px] font-bold text-foreground leading-tight mt-0.5 transition-opacity duration-500 ${hasUserBudget && overviewShowUser ? "opacity-0 absolute" : "opacity-100"}`}>
                          {avgPrice || "—"}
                        </p>
                        {hasUserBudget && (
                          <p className={`text-[11px] font-bold text-primary leading-tight mt-0.5 transition-opacity duration-500 ${overviewShowUser ? "opacity-100" : "opacity-0 absolute"}`}>
                            {aggregatedData.avgBudget || "—"}
                            <span className="block text-[8px] font-bold mt-0.5">{submissions!.filter(s => s.budget_min).length}件の報告</span>
                          </p>
                        )}
                      </div>
                    </div>
                    {/* Seats box */}
                    <div className="bg-muted/50 rounded-lg p-3 relative">
                      <button onClick={() => setSettingsField("seats")} className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors">
                        <Settings className="w-3 h-3 text-primary" />
                      </button>
                      <Users className="w-4 h-4 mb-1 text-primary" />
                      <p className="text-[9px] text-muted-foreground">{t("detail.seats")}</p>
                      <div className="relative overflow-hidden" style={{ minHeight: 20 }}>
                        <p className={`text-[11px] font-bold text-foreground leading-tight mt-0.5 transition-opacity duration-500 ${hasUserSeats && overviewShowUser ? "opacity-0 absolute" : "opacity-100"}`}>
                          {seats}{t("generic.seat")}
                        </p>
                        {hasUserSeats && (
                          <p className={`text-[11px] font-bold text-primary leading-tight mt-0.5 transition-opacity duration-500 ${overviewShowUser ? "opacity-100" : "opacity-0 absolute"}`}>
                            {aggregatedData.reportedSeats ? `${aggregatedData.reportedSeats}席` : "—"}
                            <span className="block text-[8px] font-bold mt-0.5">{submissions!.filter(s => s.seat_count).length}件の報告</span>
                          </p>
                        )}
                      </div>
                    </div>
                    {/* Hours box */}
                    <div className="bg-muted/50 rounded-lg p-3">
                      <Clock className="w-4 h-4 mb-1 text-primary" />
                      <p className="text-[9px] text-muted-foreground">{t("detail.hours")}</p>
                      <p className="text-[11px] font-bold text-foreground leading-tight mt-0.5">{hours || "—"}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {/* Language box */}
                    <div className="bg-muted/50 rounded-lg p-3 relative">
                      <button onClick={() => setSettingsField("language")} className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors">
                        <Settings className="w-3 h-3 text-primary" />
                      </button>
                      <Globe className="w-4 h-4 mb-1 text-primary" />
                      <p className="text-[9px] text-muted-foreground">言語</p>
                      <div className="relative overflow-hidden" style={{ minHeight: 20 }}>
                        <p className={`text-[11px] font-bold text-foreground leading-tight mt-0.5 transition-opacity duration-500 ${hasUserLang && overviewShowUser ? "opacity-0 absolute" : "opacity-100"}`}>
                          ー
                        </p>
                        {hasUserLang && (
                          <p className={`text-[11px] font-bold text-primary leading-tight mt-0.5 transition-opacity duration-500 ${overviewShowUser ? "opacity-100" : "opacity-0 absolute"}`}>
                            ◎ {aggregatedData.languages.join("・")}
                          </p>
                        )}
                      </div>
                    </div>
                    {/* Payment box */}
                    <div className="bg-muted/50 rounded-lg p-3 relative">
                      <button onClick={() => setSettingsField("payment")} className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors">
                        <Settings className="w-3 h-3 text-primary" />
                      </button>
                      <CreditCard className="w-4 h-4 mb-1 text-primary" />
                      <p className="text-[9px] text-muted-foreground">決済</p>
                      <div className="relative overflow-hidden" style={{ minHeight: 20 }}>
                        <p className={`text-[11px] font-bold text-foreground leading-tight mt-0.5 transition-opacity duration-500 ${hasUserPayment && overviewShowUser ? "opacity-0 absolute" : "opacity-100"}`}>
                          ー
                        </p>
                        {hasUserPayment && (
                          <p className={`text-[11px] font-bold text-primary leading-tight mt-0.5 transition-opacity duration-500 ${overviewShowUser ? "opacity-100" : "opacity-0 absolute"}`}>
                            ◎ カード可
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </>
              );
            })()}
            <button onClick={() => setGoogleInfoOpen(true)}
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-primary/10 hover:bg-primary/20 border border-primary/20 transition-colors text-sm font-bold text-primary">
              <ExternalLink className="w-4 h-4" />Googleで詳細を見る
            </button>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-foreground">写真</h3>
                <button onClick={() => fileInputRef.current?.click()} disabled={uploading}
                  className="flex items-center gap-1.5 text-xs font-bold text-primary hover:underline disabled:opacity-50">
                  <ImagePlus className="w-3.5 h-3.5" />{uploading ? "アップロード中..." : "写真を追加"}
                </button>
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
              </div>
              <CompressionStatus progress={photoCompression.progress} result={photoCompression.result} error={photoCompression.error} compressing={photoCompression.compressing} />
              {shopPhotos && shopPhotos.length > 0 ? (
                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                  {shopPhotos.map(photo => (
                    <SmartImage key={photo.id} src={photo.image_url} alt="User photo"
                      width={200}
                      className="w-24 h-24 rounded-lg shrink-0 border border-border/30 cursor-pointer hover:opacity-80 transition-opacity"
                      onClick={() => setLightboxUrl(photo.image_url)} />
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground text-center py-3">まだ写真がありません</p>
              )}
            </div>
          </div>
        )}

        {activeTab === "menu" && (
          <div className="px-4 space-y-3 pb-4">
            <div className="flex items-center gap-4 bg-accent/10 rounded-xl p-4 border border-accent/20">
              <div className="relative w-24 h-24 rounded-lg overflow-hidden shrink-0 shadow-md bg-black">
                <SmartImage src={heroImage} alt={shop.name} width={300} className="w-full h-full" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">人気メニューの価格帯</p>
                <p className="text-2xl font-black text-foreground">{avgPrice || "—"}</p>
              </div>
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-black text-foreground">🏆 人気メニューランキング</h3>
              {[
                { rank: 1, name: "おすすめ盛り合わせ", price: "¥1,200" },
                { rank: 2, name: "本日の特選", price: "¥980" },
                { rank: 3, name: "シェフのおすすめ", price: "¥1,500" },
              ].map(item => (
                <div key={item.rank} className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 border border-border/50">
                  <span className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-black text-white shrink-0"
                    style={{
                      background: item.rank === 1 ? "linear-gradient(135deg, hsl(43, 96%, 56%), hsl(30, 100%, 50%))"
                        : item.rank === 2 ? "linear-gradient(135deg, hsl(0, 0%, 75%), hsl(0, 0%, 63%))"
                        : "linear-gradient(135deg, hsl(25, 57%, 50%), hsl(15, 50%, 35%))",
                    }}>
                    {item.rank}
                  </span>
                  <div className="flex-1"><p className="text-xs font-bold text-foreground">{item.name}</p></div>
                  <span className="text-xs font-bold text-primary">{item.price}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "reviews" && <ReviewsSection shopId={id} />}
      </div>

      {/* Floating Edit button */}
      <button
        onClick={() => setEditOpen(true)}
        className="fixed bottom-20 right-4 z-50 flex items-center gap-1.5 px-4 py-2.5 rounded-full shadow-lg transition-all hover:scale-105"
        style={{
          background: "linear-gradient(135deg, hsl(var(--primary)), hsl(var(--accent)))",
          color: "hsl(var(--primary-foreground))",
          boxShadow: "0 4px 15px hsla(var(--primary), 0.4)",
        }}
      >
        <Edit3 className="w-4 h-4" />
        <span className="text-xs font-black">今すぐ編集</span>
      </button>

      {/* Stories Lightbox */}
      {storyLightbox && (
        <StoriesLightbox photos={storyLightbox.photos} startIndex={storyLightbox.startIndex} onClose={() => setStoryLightbox(null)} />
      )}

      {/* Simple Lightbox */}
      {lightboxUrl && (
        <div className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center" onClick={() => setLightboxUrl(null)}>
          <img src={lightboxUrl} alt="Photo" className="max-w-[90vw] max-h-[85vh] object-contain rounded-lg" />
        </div>
      )}

      {/* Overview settings modal */}
      {settingsField && id && (
        <OverviewSettingsModal open={!!settingsField} onOpenChange={v => { if (!v) setSettingsField(null); }} shopId={id} field={settingsField} onSuccess={() => queryClient.invalidateQueries({ queryKey: ["shop_submissions", id] })} />
      )}

      {/* Hero media settings modal */}
      {heroSettingsOpen && id && shopPhotos && (
        <HeroMediaSettingsModal
          open={heroSettingsOpen}
          onOpenChange={setHeroSettingsOpen}
          shopId={id}
          shopPhotos={shopPhotos}
          onUpload={handleHeroUpload}
        />
      )}

      {/* Modals */}
      <GoogleInfoModal open={googleInfoOpen} onOpenChange={setGoogleInfoOpen} shopName={shop.name} rating={rating} description={description} phone={phone} hours={hours} />
      <AuthModal open={authOpen} onOpenChange={setAuthOpen} />
      <ShopEditModal open={editOpen} onOpenChange={setEditOpen} shopId={shop.id} shopName={shop.name} />

      <BottomNav activeTab="home" onTabChange={(tab) => {
        if (tab === "home") navigate("/");
        else if (tab === "genre") navigate("/?tab=genre");
        else if (tab === "mypage") navigate("/?tab=mypage");
      }} />
    </div>
  );
};

export default ShopDetailPage;
