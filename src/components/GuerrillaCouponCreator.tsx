import { useState, useEffect } from "react";
import { Zap, Trash2, Clock, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface GuerrillaCoupon {
  id: string;
  title: string;
  description: string | null;
  discount_type: string;
  discount_value: number;
  valid_from: string;
  valid_until: string;
  max_uses: number;
  used_count: number;
  is_auto: boolean;
  is_active: boolean;
  created_at: string;
}

const DURATION_PRESETS = [
  { label: "15分", mins: 15 },
  { label: "30分", mins: 30 },
  { label: "45分", mins: 45 },
  { label: "1時間", mins: 60 },
  { label: "2時間", mins: 120 },
];

const GuerrillaCouponCreator = ({ shopId }: { shopId: string }) => {
  const { toast } = useToast();
  const [coupons, setCoupons] = useState<GuerrillaCoupon[]>([]);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [discountValue, setDiscountValue] = useState(20);
  const [durationMins, setDurationMins] = useState(30);
  const [maxUses, setMaxUses] = useState(10);

  const fetchCoupons = async () => {
    const today = new Date().toISOString().slice(0, 10);
    const { data, error } = await supabase
      .from("shop_coupons")
      .select("*")
      .eq("shop_id", shopId)
      .ilike("title", "%ゲリラ%")
      .order("created_at", { ascending: false })
      .limit(20);
    if (!error && data) setCoupons(data as unknown as GuerrillaCoupon[]);
    setLoading(false);
  };

  useEffect(() => { fetchCoupons(); }, [shopId]);

  const handleCreate = async () => {
    if (!title.trim()) {
      toast({ title: "タイトルを入力してください", variant: "destructive" });
      return;
    }
    const now = new Date();
    const today = now.toISOString().slice(0, 10);
    const endTime = new Date(now.getTime() + durationMins * 60 * 1000);
    const endHH = endTime.getHours().toString().padStart(2, "0");
    const endMM = endTime.getMinutes().toString().padStart(2, "0");
    const nowHH = now.getHours().toString().padStart(2, "0");
    const nowMM = now.getMinutes().toString().padStart(2, "0");

    const { error } = await supabase.from("shop_coupons").insert({
      shop_id: shopId,
      title: `⚡ゲリラ ${title.trim()}`,
      description: `${description.trim() || `今から${durationMins}分限定！`} (${nowHH}:${nowMM}〜${endHH}:${endMM})`,
      discount_type: "percent",
      discount_value: discountValue,
      valid_from: today,
      valid_until: today,
      max_uses: maxUses,
      is_auto: true,
    } as any);

    if (error) {
      toast({ title: "作成に失敗しました", variant: "destructive" });
      return;
    }
    toast({ title: "⚡ ゲリラクーポンを発行しました！" });
    setTitle(""); setDescription(""); setDiscountValue(20); setMaxUses(10);
    fetchCoupons();
  };

  const handleDelete = async (id: string) => {
    await supabase.from("shop_coupons").delete().eq("id", id);
    toast({ title: "クーポンを削除しました" });
    fetchCoupons();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Zap className="w-5 h-5 text-yellow-500" />
        <h2 className="text-lg font-black text-foreground">ゲリラクーポン</h2>
      </div>
      <p className="text-xs text-muted-foreground -mt-4">
        今すぐ短時間限定のクーポンを発行できます。チェックインしたお客様に表示されます。
      </p>

      <div className="bg-card rounded-xl border border-border p-5 space-y-4">
        <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
          <Plus className="w-4 h-4 text-primary" />
          新しいゲリラクーポン
        </h3>

        <div className="space-y-2">
          <label className="text-xs font-bold text-foreground">タイトル</label>
          <Input value={title} onChange={e => setTitle(e.target.value)}
            placeholder="例: ドリンク1杯無料" className="rounded-xl" />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-foreground">説明（任意）</label>
          <Input value={description} onChange={e => setDescription(e.target.value)}
            placeholder="例: ビール or ソフトドリンク1杯サービス" className="rounded-xl" />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-foreground">有効時間</label>
          <div className="flex flex-wrap gap-2">
            {DURATION_PRESETS.map(({ label, mins }) => (
              <button key={mins} onClick={() => setDurationMins(mins)}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                  durationMins === mins
                    ? "bg-yellow-500 text-black shadow-sm"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                }`}>
                {label}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-muted-foreground">※ 発行時刻から選択した時間だけ有効です</p>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-foreground">割引率 (%)</label>
          <Input type="number" value={discountValue}
            onChange={e => setDiscountValue(Number(e.target.value))}
            min={1} max={100} className="rounded-xl" />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-foreground">利用上限数</label>
          <Input type="number" value={maxUses} onChange={e => setMaxUses(Number(e.target.value))} min={1} className="rounded-xl" />
        </div>

        <Button onClick={handleCreate}
          className="w-full font-bold rounded-xl bg-yellow-500 hover:bg-yellow-600 text-black">
          <Zap className="w-4 h-4 mr-1.5" />ゲリラクーポンを発行する
        </Button>
      </div>

      {loading ? (
        <div className="text-center text-muted-foreground text-sm py-4">読み込み中...</div>
      ) : coupons.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-foreground">発行済みゲリラクーポン</h3>
          {coupons.map(c => {
            const isExpired = new Date(c.valid_until) < new Date(new Date().toISOString().slice(0, 10));
            return (
              <div key={c.id} className={`bg-card rounded-xl border p-4 space-y-2 ${isExpired ? "border-border opacity-60" : "border-yellow-500/30"}`}>
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-bold text-foreground flex items-center gap-1.5">
                      <Zap className="w-3 h-3 text-yellow-500" />
                      {c.title}
                    </p>
                    {c.description && <p className="text-xs text-muted-foreground mt-0.5">{c.description}</p>}
                  </div>
                  <button onClick={() => handleDelete(c.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 transition-colors">
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </button>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-1 rounded-lg bg-yellow-500/10 text-yellow-600 text-xs font-bold">{c.discount_value}% OFF</span>
                  <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                    <Clock className="w-3 h-3" />{c.valid_from}
                  </span>
                  {isExpired && <span className="px-2 py-0.5 rounded bg-destructive/10 text-destructive text-[10px] font-bold">終了</span>}
                </div>
                <p className="text-[10px] text-muted-foreground">上限: {c.max_uses}回 | 使用: {c.used_count}回</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default GuerrillaCouponCreator;
