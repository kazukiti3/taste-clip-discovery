import { useState, useRef } from "react";
import { Drawer, DrawerContent } from "@/components/ui/drawer";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ImagePlus, Star, LogIn, ArrowLeft, X, Video } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAddShopPhoto } from "@/hooks/useShopPhotos";
import { useAddReview } from "@/hooks/useReviews";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { useToast } from "@/hooks/use-toast";

const genres = [
  "焼き鳥", "焼肉", "寿司", "居酒屋", "ベトナム料理", "ラーメン",
  "うどん", "カレー", "カフェ", "バー", "海鮮", "鉄板焼き", "フォー", "バインミー", "マッサージ",
];

const budgetRanges = [
  "100,000ドン-200,000ドン",
  "200,000ドン-300,000ドン",
  "300,000ドン-400,000ドン",
  "400,000ドン-500,000ドン",
  "500,000ドン-600,000ドン",
  "600,000ドン-700,000ドン",
  "700,000ドン-800,000ドン",
  "800,000ドン-900,000ドン",
  "900,000ドン-1,000,000ドン",
  "1,000,000ドン以上",
];

const languageOptions = ["日本語", "英語", "ベトナム語", "中国語", "韓国語"];

const categoryOptions = ["充電", "1人", "個室", "家族", "カップル", "会食", "テラス", "Wi-Fi"];

const menuSuggestions = [
  "フォー", "バインミー", "コムタム", "ブンチャー", "ゴイクン", "チャーカー",
  "バインセオ", "カオラウ", "ミークアン", "ネムザン", "チャーゾー",
  "焼き鳥盛り合わせ", "つくね", "レバー", "ねぎま", "皮", "ハツ",
  "特製ラーメン", "味噌ラーメン", "豚骨ラーメン", "塩ラーメン",
  "刺身盛り合わせ", "寿司セット", "天ぷら", "唐揚げ", "枝豆",
  "ビール", "日本酒", "焼酎", "ワイン", "カクテル",
  "チーズケーキ", "抹茶アイス", "パンナコッタ",
];

interface ShopEditModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  shopId: string;
  shopName: string;
}

const StarRatingRow = ({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) => (
  <div className="flex items-center justify-between py-2">
    <span className="text-sm font-bold text-foreground">{label}</span>
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map(s => (
        <button key={s} onClick={() => onChange(s)}>
          <Star className={`w-6 h-6 transition-colors ${s <= value ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30"}`} />
        </button>
      ))}
    </div>
  </div>
);

const ShopEditModal = ({ open, onOpenChange, shopId, shopName }: ShopEditModalProps) => {
  const { toast } = useToast();
  const { user } = useAuth();
  const { isContributor } = useProfile(user?.id);
  const addPhoto = useAddShopPhoto();
  const addReview = useAddReview();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const [view, setView] = useState<"main" | "contributor-login">("main");
  const [favoriteMenu, setFavoriteMenu] = useState("");
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [rating, setRating] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);

  // Contributor login
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  // Detailed ratings
  const [selectedBudget, setSelectedBudget] = useState<string | null>(null);
  const [tasteScore, setTasteScore] = useState(0);
  const [serviceScore, setServiceScore] = useState(0);
  const [speedScore, setSpeedScore] = useState(0);
  const [atmosphereScore, setAtmosphereScore] = useState(0);
  const [paymentScore, setPaymentScore] = useState(0);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [seatCount, setSeatCount] = useState<number | "">("");

  // Rating modal & seat count modal
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [showSeatModal, setShowSeatModal] = useState(false);

  // Contributor extra fields
  const [recommendedDishes, setRecommendedDishes] = useState("");
  const [notes, setNotes] = useState("");

  // Menu suggestions
  const filteredSuggestions = favoriteMenu.trim()
    ? menuSuggestions.filter(s => s.toLowerCase().includes(favoriteMenu.toLowerCase()) && s !== favoriteMenu).slice(0, 5)
    : [];

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setPhotoFiles(prev => [...prev, ...files]);
    const newPreviews = files.map(f => URL.createObjectURL(f));
    setPhotoPreviews(prev => [...prev, ...newPreviews]);
  };

  const handleVideoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setVideoFile(file);
      setVideoPreview(URL.createObjectURL(file));
    }
  };

  const toggleLanguage = (lang: string) => {
    setSelectedLanguages(prev =>
      prev.includes(lang) ? prev.filter(l => l !== lang) : [...prev, lang]
    );
  };

  const toggleCategory = (cat: string) => {
    setSelectedCategories(prev =>
      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
    );
  };

  const handleSubmit = async () => {
    setUploading(true);
    try {
      // Upload photos to DB
      for (const file of photoFiles) {
        await addPhoto.mutateAsync({ shopId, file });
      }

      // Upload video to storage and save as shop_photo
      if (videoFile) {
        const ext = videoFile.name.split(".").pop() || "mp4";
        const rand = Math.random().toString(36).slice(2, 8);
        const filePath = `videos/${shopId}/${Date.now()}-${rand}.${ext}`;
        const { error: uploadErr } = await supabase.storage
          .from("videos")
          .upload(filePath, videoFile, { contentType: videoFile.type, upsert: false });
        if (!uploadErr) {
          const { data: urlData } = supabase.storage.from("videos").getPublicUrl(filePath);
          // Save video reference as shop_photo with video URL
          await supabase.from("shop_photos").insert({
            shop_id: shopId,
            image_url: urlData.publicUrl,
            file_path: filePath,
            uploader_name: user?.email?.split("@")[0] || "匿名",
          });
        }
      }

      if (rating > 0 || favoriteMenu.trim()) {
        const comment = favoriteMenu.trim() ? `おすすめメニュー: ${favoriteMenu}` : "評価のみ";
        addReview.mutate({
          shop_id: shopId,
          reviewer_name: user?.email?.split("@")[0] || "匿名",
          rating: rating || 5,
          comment,
          photo_url: null,
        });
      }

      // Save submission with all fields for ALL users (not just contributors)
      {
        const deviceId = localStorage.getItem("device_id") || crypto.randomUUID();
        localStorage.setItem("device_id", deviceId);
        const submitterId = user?.id || deviceId;

        const submission: any = {
          shop_id: shopId,
          submitted_by: submitterId,
          genre: selectedGenres.length > 0 ? selectedGenres.join(",") : null,
          recommended_dishes: recommendedDishes || favoriteMenu || null,
          notes: notes || null,
          total_satisfaction_score: rating || null,
          main_score: tasteScore || null,
          service_score: serviceScore || null,
          atmosphere_score: atmosphereScore || null,
          seat_count: seatCount || null,
          has_credit_card: paymentScore >= 4 ? true : paymentScore > 0 ? false : null,
          spoken_languages: selectedLanguages.length > 0 ? selectedLanguages : null,
          selected_categories: selectedCategories.length > 0 ? selectedCategories : null,
        };
        if (selectedBudget) {
          const match = selectedBudget.match(/(\d[\d,]*)/);
          if (match) submission.budget_min = parseInt(match[1].replace(/,/g, ""));
        }
        // Only insert if there's meaningful data
        const hasData = selectedGenres.length > 0 || favoriteMenu.trim() || rating > 0 || tasteScore > 0 || serviceScore > 0 ||
          atmosphereScore > 0 || paymentScore > 0 || seatCount || selectedLanguages.length > 0 || selectedCategories.length > 0 || selectedBudget;
        if (hasData) {
          await supabase.from("shop_edit_submissions").insert(submission);
        }
      }

      toast({ title: "編集内容を送信しました！" });
      // Reset all
      setFavoriteMenu(""); setSelectedGenres([]); setRating(0);
      setPhotoFiles([]); setPhotoPreviews([]);
      setVideoFile(null); setVideoPreview(null);
      setSelectedBudget(null); setTasteScore(0); setServiceScore(0);
      setSpeedScore(0); setAtmosphereScore(0); setPaymentScore(0);
      setSelectedLanguages([]); setSelectedCategories([]);
      setSeatCount(""); setRecommendedDishes(""); setNotes("");
      onOpenChange(false);
    } catch {
      toast({ title: "送信に失敗しました", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const handleContributorLogin = async () => {
    if (!loginEmail || !loginPassword) return;
    setLoginLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: loginEmail, password: loginPassword });
      if (error) throw error;
      toast({ title: "ログインしました" });
      setView("main");
    } catch (err: any) {
      toast({ title: "ログインに失敗しました", description: err.message, variant: "destructive" });
    } finally {
      setLoginLoading(false);
    }
  };

  return (
    <>
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[85vh] rounded-t-2xl">
        {view === "contributor-login" ? (
          <div className="p-4 space-y-4">
            <div className="flex items-center gap-2">
              <button onClick={() => setView("main")} className="p-1 rounded-lg hover:bg-muted">
                <ArrowLeft className="w-5 h-5 text-foreground" />
              </button>
              <h2 className="text-base font-black text-foreground">Contributor ログイン</h2>
            </div>
            <p className="text-xs text-muted-foreground">コントリビューターとしてログインすると、予算・おすすめ料理・詳細メモなど、より多くの情報を編集できます。</p>
            <Input placeholder="メールアドレス" value={loginEmail} onChange={e => setLoginEmail(e.target.value)} type="email" />
            <Input placeholder="パスワード" value={loginPassword} onChange={e => setLoginPassword(e.target.value)} type="password" />
            <Button onClick={handleContributorLogin} disabled={loginLoading} className="w-full font-bold">
              {loginLoading ? "ログイン中..." : "ログイン"}
            </Button>
          </div>
        ) : (
          <div className="overflow-y-auto max-h-[80vh]">
            {/* Header */}
            <div className="p-4 border-b border-border">
              <h2 className="text-base font-black text-foreground mb-3">🖊️ {shopName} を編集</h2>
              <Button
                onClick={() => setView("contributor-login")}
                className="w-full font-bold text-sm"
                style={{ background: "hsl(25, 95%, 53%)", color: "white" }}
              >
                <LogIn className="w-4 h-4 mr-2" />
                Contributor ログイン
              </Button>
            </div>

            <div className="p-4 space-y-4">
              {/* Favorite Menu with suggestions */}
              <div className="space-y-1.5 relative">
                <label className="text-xs font-bold text-foreground">🍽️ おすすめメニュー</label>
                <Input
                  value={favoriteMenu}
                  onChange={e => setFavoriteMenu(e.target.value)}
                  placeholder="例: 特製つくね、シーフードフォー..."
                />
                {filteredSuggestions.length > 0 && (
                  <div className="absolute left-0 right-0 top-full z-50 bg-background border border-border rounded-lg shadow-lg mt-1 overflow-hidden">
                    {filteredSuggestions.map(suggestion => (
                      <button
                        key={suggestion}
                        onClick={() => setFavoriteMenu(suggestion)}
                        className="w-full text-left px-3 py-2 text-xs hover:bg-muted transition-colors text-foreground"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Add Photos */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground">📸 写真を追加</label>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-3 rounded-xl border-2 border-dashed border-border text-xs text-muted-foreground hover:bg-muted/30 transition-colors"
                >
                  <ImagePlus className="w-5 h-5 mx-auto mb-1" />
                  タップして写真を選択
                </button>
                <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden" onChange={handlePhotoSelect} />
                {photoPreviews.length > 0 && (
                  <div className="flex gap-2 overflow-x-auto no-scrollbar pt-1">
                    {photoPreviews.map((url, i) => (
                      <img key={i} src={url} alt={`Preview ${i}`} className="w-16 h-16 rounded-lg object-cover shrink-0 border border-border/50" />
                    ))}
                  </div>
                )}
              </div>

              {/* Add Video */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground">🎬 動画を追加</label>
                <button
                  onClick={() => videoInputRef.current?.click()}
                  className="w-full py-3 rounded-xl border-2 border-dashed border-border text-xs text-muted-foreground hover:bg-muted/30 transition-colors"
                >
                  <Video className="w-5 h-5 mx-auto mb-1" />
                  タップして動画を選択
                </button>
                <input ref={videoInputRef} type="file" accept="video/*" className="hidden" onChange={handleVideoSelect} />
                {videoPreview && (
                  <video src={videoPreview} className="w-24 h-16 rounded-lg object-cover border border-border/50" muted />
                )}
              </div>

              {/* Categories */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground">🏷️ カテゴリ</label>
                <div className="flex flex-wrap gap-1.5">
                  {categoryOptions.map(cat => (
                    <button
                      key={cat}
                      onClick={() => toggleCategory(cat)}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                        selectedCategories.includes(cat)
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted/50 text-muted-foreground hover:bg-muted"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Genre - multi select */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground">🍴 ジャンル（複数選択可）</label>
                <div className="flex flex-wrap gap-1.5">
                  {genres.map(g => (
                    <button
                      key={g}
                      onClick={() => setSelectedGenres(prev => prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g])}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                        selectedGenres.includes(g)
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted/50 text-muted-foreground hover:bg-muted"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              {/* Rating - Stars that open modal */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground">⭐ 評価</label>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map(s => (
                    <button key={s} onClick={() => { setRating(s); setShowRatingModal(true); }}>
                      <Star className={`w-7 h-7 transition-colors ${s <= rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30"}`} />
                    </button>
                  ))}
                  {rating > 0 && <span className="text-sm font-bold text-foreground ml-2">{rating}.0</span>}
                </div>
                {rating > 0 && (
                  <button
                    onClick={() => setShowRatingModal(true)}
                    className="text-[10px] text-primary font-bold hover:underline"
                  >
                    タップして詳細評価を入力 →
                  </button>
                )}
              </div>

              {/* Contributor extra fields */}
              {isContributor && (
                <div className="space-y-3 pt-2 border-t border-border">
                  <p className="text-xs font-bold text-primary flex items-center gap-1">
                    💎 Contributor限定フィールド
                  </p>
                  <div>
                    <label className="text-[10px] text-muted-foreground">おすすめ料理（詳細）</label>
                    <Input value={recommendedDishes} onChange={e => setRecommendedDishes(e.target.value)} placeholder="具体的な料理名..." />
                  </div>
                  <div>
                    <label className="text-[10px] text-muted-foreground">メモ</label>
                    <Input value={notes} onChange={e => setNotes(e.target.value)} placeholder="雰囲気や特記事項..." />
                  </div>
                </div>
              )}

              {/* Submit */}
              <Button
                onClick={handleSubmit}
                disabled={uploading || (photoFiles.length === 0 && !videoFile && !favoriteMenu.trim() && rating === 0 && selectedGenres.length === 0 && selectedCategories.length === 0)}
                className="w-full h-11 rounded-xl text-sm font-black"
              >
                {uploading ? "送信中..." : "送信する"}
              </Button>
            </div>
          </div>
        )}
      </DrawerContent>
    </Drawer>

    {/* Detailed Rating Drawer */}
    <Drawer open={showRatingModal} onOpenChange={setShowRatingModal}>
      <DrawerContent className="max-h-[85vh] rounded-t-2xl">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h3 className="text-base font-black text-foreground">⭐ 詳細評価</h3>
          <button onClick={() => setShowRatingModal(false)} className="p-1 rounded-lg hover:bg-muted">
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
        <div className="overflow-y-auto p-4 space-y-4 max-h-[75vh]">
          {/* Overall */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-foreground">総合評価</label>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map(s => (
                <button key={s} onClick={() => setRating(s)}>
                  <Star className={`w-8 h-8 transition-colors ${s <= rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30"}`} />
                </button>
              ))}
              {rating > 0 && <span className="text-lg font-black text-foreground ml-2">{rating}.0</span>}
            </div>
          </div>

          <div className="border-t border-border pt-3 space-y-1">
            {/* Budget */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-foreground">💰 予算</label>
              <div className="flex flex-wrap gap-1.5">
                {budgetRanges.map(range => (
                  <button
                    key={range}
                    onClick={() => setSelectedBudget(selectedBudget === range ? null : range)}
                    className={`px-2 py-1.5 rounded-lg text-[10px] font-bold transition-all ${
                      selectedBudget === range
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted/50 text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    {range}
                  </button>
                ))}
              </div>
            </div>

            {/* Detailed ratings */}
            <StarRatingRow label="😋 美味しさ" value={tasteScore} onChange={setTasteScore} />
            <StarRatingRow label="🤝 サービス" value={serviceScore} onChange={setServiceScore} />
            <StarRatingRow label="⚡ 商品到着の早さ" value={speedScore} onChange={setSpeedScore} />
            <StarRatingRow label="🏠 店内の雰囲気" value={atmosphereScore} onChange={setAtmosphereScore} />
            <StarRatingRow label="💳 決済手段の充実" value={paymentScore} onChange={setPaymentScore} />

            {/* Seat count */}
            <div className="flex items-center justify-between py-2">
              <span className="text-sm font-bold text-foreground">🪑 座席数</span>
              <button
                onClick={() => setShowSeatModal(true)}
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-muted/50 text-foreground hover:bg-muted transition-all"
              >
                {seatCount ? `${seatCount}席` : "入力する"}
              </button>
            </div>

            {/* Language */}
            <div className="space-y-2 pt-2">
              <label className="text-xs font-bold text-foreground">🌐 言語</label>
              <div className="flex flex-wrap gap-1.5">
                {languageOptions.map(lang => (
                  <button
                    key={lang}
                    onClick={() => toggleLanguage(lang)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                      selectedLanguages.includes(lang)
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted/50 text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <Button
            onClick={() => setShowRatingModal(false)}
            className="w-full h-10 rounded-xl text-sm font-bold"
          >
            完了
          </Button>
        </div>
      </DrawerContent>
    </Drawer>

    {/* Seat Count Modal */}
    <Dialog open={showSeatModal} onOpenChange={setShowSeatModal}>
      <DialogContent className="max-w-xs rounded-2xl">
        <h3 className="text-base font-black text-foreground mb-3">🪑 座席数を入力</h3>
        <Input
          type="number"
          min={1}
          max={100}
          value={seatCount}
          onChange={e => {
            const v = parseInt(e.target.value);
            if (isNaN(v)) setSeatCount("");
            else setSeatCount(Math.min(100, Math.max(1, v)));
          }}
          placeholder="1〜100"
        />
        <Button onClick={() => setShowSeatModal(false)} className="w-full mt-3 font-bold">
          確定
        </Button>
      </DialogContent>
    </Dialog>
    </>
  );
};

export default ShopEditModal;
