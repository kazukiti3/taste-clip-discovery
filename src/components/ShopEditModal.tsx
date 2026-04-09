import { useState, useRef } from "react";
import { Drawer, DrawerContent } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ImagePlus, Star, LogIn, ArrowLeft } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAddShopPhoto } from "@/hooks/useShopPhotos";
import { useAddReview } from "@/hooks/useReviews";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { useToast } from "@/hooks/use-toast";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const genres = [
  "焼き鳥", "焼肉", "寿司", "居酒屋", "ベトナム料理", "ラーメン",
  "うどん", "カレー", "カフェ", "バー", "海鮮", "鉄板焼き", "フォー", "バインミー",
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

interface ShopEditModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  shopId: string;
  shopName: string;
}

const StarRatingRow = ({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) => (
  <div className="flex items-center justify-between py-1.5">
    <span className="text-xs font-bold text-foreground">{label}</span>
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(s => (
        <button key={s} onClick={() => onChange(s)}>
          <Star className={`w-5 h-5 transition-colors ${s <= value ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30"}`} />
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

  // Detailed ratings
  const [selectedBudget, setSelectedBudget] = useState<string | null>(null);
  const [tasteScore, setTasteScore] = useState(0);
  const [serviceScore, setServiceScore] = useState(0);
  const [speedScore, setSpeedScore] = useState(0);
  const [atmosphereScore, setAtmosphereScore] = useState(0);
  const [paymentScore, setPaymentScore] = useState(0);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);

  // Contributor extra fields
  const [recommendedDishes, setRecommendedDishes] = useState("");
  const [notes, setNotes] = useState("");

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setPhotoFiles(prev => [...prev, ...files]);
    const newPreviews = files.map(f => URL.createObjectURL(f));
    setPhotoPreviews(prev => [...prev, ...newPreviews]);
  };

  const toggleLanguage = (lang: string) => {
    setSelectedLanguages(prev =>
      prev.includes(lang) ? prev.filter(l => l !== lang) : [...prev, lang]
    );
  };

  const handleSubmit = async () => {
    setUploading(true);
    try {
      for (const file of photoFiles) {
        await addPhoto.mutateAsync({ shopId, file });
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

      if (isContributor && user) {
        const submission: any = {
          shop_id: shopId,
          submitted_by: user.id,
          genre: selectedGenre,
          recommended_dishes: recommendedDishes || favoriteMenu || null,
          notes: notes || null,
          total_satisfaction_score: rating || null,
          main_score: tasteScore || null,
          service_score: serviceScore || null,
          atmosphere_score: atmosphereScore || null,
        };
        if (selectedBudget) {
          const match = selectedBudget.match(/(\d[\d,]*)/);
          if (match) submission.budget_min = parseInt(match[1].replace(/,/g, ""));
        }
        await supabase.from("shop_edit_submissions").insert(submission);
      }

      toast({ title: "編集内容を送信しました！" });
      setFavoriteMenu(""); setSelectedGenre(null); setRating(0);
      setPhotoFiles([]); setPhotoPreviews([]);
      setSelectedBudget(null); setTasteScore(0); setServiceScore(0);
      setSpeedScore(0); setAtmosphereScore(0); setPaymentScore(0);
      setSelectedLanguages([]); setRecommendedDishes(""); setNotes("");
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

              {/* Rating - Overall */}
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

                {/* Detailed rating accordion */}
                <Accordion type="multiple" className="mt-2">
                  <AccordionItem value="budget">
                    <AccordionTrigger className="text-xs font-bold py-2">💰 予算</AccordionTrigger>
                    <AccordionContent>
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
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="taste">
                    <AccordionTrigger className="text-xs font-bold py-2">😋 美味しさ</AccordionTrigger>
                    <AccordionContent>
                      <StarRatingRow label="美味しさ" value={tasteScore} onChange={setTasteScore} />
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="service">
                    <AccordionTrigger className="text-xs font-bold py-2">🤝 サービス</AccordionTrigger>
                    <AccordionContent>
                      <StarRatingRow label="サービス" value={serviceScore} onChange={setServiceScore} />
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="speed">
                    <AccordionTrigger className="text-xs font-bold py-2">⚡ 商品到着の早さ</AccordionTrigger>
                    <AccordionContent>
                      <StarRatingRow label="商品到着の早さ" value={speedScore} onChange={setSpeedScore} />
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="atmosphere">
                    <AccordionTrigger className="text-xs font-bold py-2">🏠 店内の雰囲気</AccordionTrigger>
                    <AccordionContent>
                      <StarRatingRow label="店内の雰囲気" value={atmosphereScore} onChange={setAtmosphereScore} />
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="payment">
                    <AccordionTrigger className="text-xs font-bold py-2">💳 決済手段の充実</AccordionTrigger>
                    <AccordionContent>
                      <StarRatingRow label="決済手段の充実" value={paymentScore} onChange={setPaymentScore} />
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="language">
                    <AccordionTrigger className="text-xs font-bold py-2">🌐 言語</AccordionTrigger>
                    <AccordionContent>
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
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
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
                disabled={uploading || (photoFiles.length === 0 && !favoriteMenu.trim() && rating === 0 && !selectedGenre)}
                className="w-full h-11 rounded-xl text-sm font-black"
              >
                {uploading ? "送信中..." : "送信する"}
              </Button>
            </div>
          </div>
        )}
      </DrawerContent>
    </Drawer>
  );
};

export default ShopEditModal;
