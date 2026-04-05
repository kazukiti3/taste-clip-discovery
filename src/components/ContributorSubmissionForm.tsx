import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useShops } from "@/hooks/useShops";
import { useCreateSubmission } from "@/hooks/useSubmissions";
import { useToast } from "@/hooks/use-toast";
import { Send, Star, Loader2 } from "lucide-react";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
}

const SCORE_VALUES = [1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0];

const ScoreSelector = ({ label, value, onChange }: { label: string; value: number | null; onChange: (v: number) => void }) => (
  <div className="space-y-1">
    <label className="text-xs font-bold text-foreground">{label}</label>
    <div className="flex flex-wrap gap-1">
      {SCORE_VALUES.map(v => (
        <button
          key={v}
          type="button"
          onClick={() => onChange(v)}
          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
            value === v
              ? "bg-primary text-primary-foreground shadow-sm"
              : "bg-muted/50 text-muted-foreground hover:bg-muted"
          }`}
        >
          {v.toFixed(1)}
        </button>
      ))}
    </div>
  </div>
);

const ContributorSubmissionForm = ({ open, onOpenChange, userId }: Props) => {
  const { data: shops } = useShops();
  const createSubmission = useCreateSubmission();
  const { toast } = useToast();

  const [shopId, setShopId] = useState("");
  const [budgetMin, setBudgetMin] = useState("");
  const [budgetMax, setBudgetMax] = useState("");
  const [genre, setGenre] = useState("");
  const [dishes, setDishes] = useState("");
  const [notes, setNotes] = useState("");
  const [scores, setScores] = useState<Record<string, number | null>>({
    appetizer: null, main: null, dessert: null, drink: null,
    atmosphere: null, service: null, total: null,
  });

  const setScore = (key: string, val: number) => setScores(prev => ({ ...prev, [key]: val }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopId) {
      toast({ title: "レストランを選択してください", variant: "destructive" });
      return;
    }

    createSubmission.mutate(
      {
        shop_id: shopId,
        submitted_by: userId,
        budget_min: budgetMin ? parseInt(budgetMin) : null,
        budget_max: budgetMax ? parseInt(budgetMax) : null,
        genre: genre || null,
        recommended_dishes: dishes || null,
        notes: notes || null,
        appetizer_score: scores.appetizer,
        main_score: scores.main,
        dessert_score: scores.dessert,
        drink_score: scores.drink,
        atmosphere_score: scores.atmosphere,
        service_score: scores.service,
        total_satisfaction_score: scores.total,
      },
      {
        onSuccess: () => {
          toast({ title: "情報を送信しました！", description: "レビュー後に反映されます。" });
          onOpenChange(false);
          setShopId(""); setBudgetMin(""); setBudgetMax(""); setGenre(""); setDishes(""); setNotes("");
          setScores({ appetizer: null, main: null, dessert: null, drink: null, atmosphere: null, service: null, total: null });
        },
        onError: (err: any) => {
          toast({ title: "送信に失敗しました", description: err.message, variant: "destructive" });
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] p-0 gap-0 rounded-2xl border-none overflow-hidden">
        <div className="p-5 border-b border-border">
          <DialogHeader>
            <DialogTitle className="text-lg font-black text-foreground flex items-center gap-2">
              <Star className="w-5 h-5 text-primary" />
              レストラン情報を共有
            </DialogTitle>
          </DialogHeader>
          <p className="text-xs text-muted-foreground mt-1">あなたの地元知識を共有して、みんなの食体験をもっと豊かに。</p>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-5 space-y-4" style={{ maxHeight: "70vh" }}>
          {/* Shop selector */}
          <div>
            <label className="block text-xs font-bold text-foreground mb-1">レストラン</label>
            <select
              value={shopId}
              onChange={e => setShopId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
              required
            >
              <option value="">選択してください</option>
              {shops?.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          {/* Budget */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-foreground mb-1">予算（最低）</label>
              <Input
                type="number"
                value={budgetMin}
                onChange={e => setBudgetMin(e.target.value)}
                placeholder="¥1000"
                min={0}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-foreground mb-1">予算（最高）</label>
              <Input
                type="number"
                value={budgetMax}
                onChange={e => setBudgetMax(e.target.value)}
                placeholder="¥5000"
                min={0}
              />
            </div>
          </div>

          {/* Genre & Dishes */}
          <div>
            <label className="block text-xs font-bold text-foreground mb-1">ジャンル</label>
            <Input value={genre} onChange={e => setGenre(e.target.value)} placeholder="例: イタリアン、和食、カフェ" maxLength={100} />
          </div>
          <div>
            <label className="block text-xs font-bold text-foreground mb-1">おすすめ料理</label>
            <Input value={dishes} onChange={e => setDishes(e.target.value)} placeholder="例: 自家製パスタ、抹茶ティラミス" maxLength={200} />
          </div>

          {/* Scores */}
          <div className="space-y-3 p-4 rounded-xl bg-muted/30 border border-border/50">
            <p className="text-xs font-black text-foreground">評価スコア（任意）</p>
            <p className="text-[10px] text-muted-foreground -mt-1">1.0〜5.0の範囲で評価してください</p>
            <ScoreSelector label="前菜" value={scores.appetizer} onChange={v => setScore("appetizer", v)} />
            <ScoreSelector label="メイン" value={scores.main} onChange={v => setScore("main", v)} />
            <ScoreSelector label="デザート" value={scores.dessert} onChange={v => setScore("dessert", v)} />
            <ScoreSelector label="ドリンク" value={scores.drink} onChange={v => setScore("drink", v)} />
            <ScoreSelector label="雰囲気" value={scores.atmosphere} onChange={v => setScore("atmosphere", v)} />
            <ScoreSelector label="サービス" value={scores.service} onChange={v => setScore("service", v)} />
            <ScoreSelector label="総合満足度" value={scores.total} onChange={v => setScore("total", v)} />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold text-foreground mb-1">メモ・その他</label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="追加の情報やコメントがあればどうぞ"
              className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
              rows={3}
              maxLength={500}
            />
          </div>

          <Button type="submit" disabled={createSubmission.isPending} className="w-full h-12 rounded-xl font-bold">
            {createSubmission.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : (
              <Send className="w-4 h-4 mr-2" />
            )}
            {createSubmission.isPending ? "送信中..." : "情報を送信する"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ContributorSubmissionForm;
