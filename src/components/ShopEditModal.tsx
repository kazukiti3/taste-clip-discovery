import { useState, useRef } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X, ImagePlus, Star, LogIn, ArrowLeft } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAddShopPhoto } from "@/hooks/useShopPhotos";
import { useAddReview } from "@/hooks/useReviews";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { useToast } from "@/hooks/use-toast";

const genres = [
  "焼き鳥", "焼肉", "寿司", "居酒屋", "ベトナム料理", "ラーメン",
  "うどん", "カレー", "カフェ", "バー", "海鮮", "鉄板焼き", "フォー", "バインミー",
];

interface ShopEditModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  shopId: string;
  shopName: string;
}

const ShopEditModal = ({ open, onOpenChange, shopId, shopName }: ShopEditModalProps) => {
  const { toast } = useToast();
  const { user } = useAuth();
  const { isContributor } = useProfile(user?.id);
  const addPhoto = useAddShopPhoto();
  const addReview = useAddReview();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [view, setView] = useState<"main" | "contributor-login">("main");
  const [favoriteMenu, setFavoriteMenu] = useState("");
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [rating, setRating] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);

  // Contributor login
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  // Contributor extra fields
  const [budgetMin, setBudgetMin] = useState("");
  const [budgetMax, setBudgetMax] = useState("");
  const [recommendedDishes, setRecommendedDishes] = useState("");
  const [notes, setNotes] = useState("");

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setPhotoFiles(prev => [...prev, ...files]);
    const newPreviews = files.map(f => URL.createObjectURL(f));
    setPhotoPreviews(prev => [...prev, ...newPreviews]);
  };

  const handleSubmit = async () => {
    setUploading(true);
    try {
      // Upload photos
      for (const file of photoFiles) {
        await addPhoto.mutateAsync({ shopId, file });
      }

      // Submit review if rating > 0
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

      // If contributor, submit extra data
      if (isContributor && user) {
        const submission: any = {
          shop_id: shopId,
          submitted_by: user.id,
          genre: selectedGenre,
          recommended_dishes: recommendedDishes || favoriteMenu || null,
          notes: notes || null,
          total_satisfaction_score: rating || null,
        };
        if (budgetMin) submission.budget_min = parseInt(budgetMin);
        if (budgetMax) submission.budget_max = parseInt(budgetMax);

        await supabase.from("shop_edit_submissions").insert(submission);
      }

      toast({ title: "編集内容を送信しました！" });
      // Reset
      setFavoriteMenu(""); setSelectedGenre(null); setRating(0);
      setPhotoFiles([]); setPhotoPreviews([]);
      setBudgetMin(""); setBudgetMax(""); setRecommendedDishes(""); setNotes("");
      onOpenChange(false);
    } catch (err) {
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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-0 gap-0 rounded-2xl border-none overflow-hidden max-h-[85vh]">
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
          <div className="overflow-y-auto max-h-[85vh]">
            {/* Header */}
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h2 className="text-base font-black text-foreground">🖊️ {shopName} を編集</h2>
              <button
                onClick={() => setView("contributor-login")}
                className="flex items-center gap-1 text-xs font-bold text-primary hover:underline"
              >
                <LogIn className="w-3.5 h-3.5" />
                Contributor ログイン
              </button>
            </div>

            <div className="p-4 space-y-4">
              {/* Favorite Menu */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground">🍽️ おすすめメニュー</label>
                <Input
                  value={favoriteMenu}
                  onChange={e => setFavoriteMenu(e.target.value)}
                  placeholder="例: 特製つくね、シーフードフォー..."
                />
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

              {/* Genre */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground">🏷️ ジャンル</label>
                <div className="flex flex-wrap gap-1.5">
                  {genres.map(g => (
                    <button
                      key={g}
                      onClick={() => setSelectedGenre(selectedGenre === g ? null : g)}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                        selectedGenre === g
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted/50 text-muted-foreground hover:bg-muted"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              {/* Rating */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground">⭐ 評価</label>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map(s => (
                    <button key={s} onClick={() => setRating(s)}>
                      <Star className={`w-7 h-7 transition-colors ${s <= rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30"}`} />
                    </button>
                  ))}
                  {rating > 0 && <span className="text-sm font-bold text-foreground ml-2">{rating}.0</span>}
                </div>
              </div>

              {/* Contributor extra fields */}
              {isContributor && (
                <div className="space-y-3 pt-2 border-t border-border">
                  <p className="text-xs font-bold text-primary flex items-center gap-1">
                    💎 Contributor限定フィールド
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] text-muted-foreground">予算（下限）</label>
                      <Input value={budgetMin} onChange={e => setBudgetMin(e.target.value)} placeholder="例: 1000" type="number" />
                    </div>
                    <div>
                      <label className="text-[10px] text-muted-foreground">予算（上限）</label>
                      <Input value={budgetMax} onChange={e => setBudgetMax(e.target.value)} placeholder="例: 3000" type="number" />
                    </div>
                  </div>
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
                disabled={uploading || (photoFiles.length === 0 && !favoriteMenu.trim() && rating === 0 && !selectedGenre)}
                className="w-full h-11 rounded-xl text-sm font-black"
              >
                {uploading ? "送信中..." : "送信する"}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ShopEditModal;
