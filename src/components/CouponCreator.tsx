import { useState, useEffect } from "react";
import { Tag, Percent, Clock, Trash2, Plus, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface Coupon {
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

const DISCOUNT_TYPES = [
  { id: "percent" as const, label: "割引率 (%)", icon: Percent },
  { id: "fixed" as const, label: "値引き (¥)", icon: Tag },
  { id: "freebie" as const, label: "無料特典", icon: Tag },
];

const CouponCreator = ({ shopId }: { shopId: string }) => {
  const { toast } = useToast();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<"percent" | "fixed" | "freebie">("percent");
  const [discountValue, setDiscountValue] = useState(10);
  const [validFrom, setValidFrom] = useState(() => new Date().toISOString().slice(0, 10));
  const [validUntil, setValidUntil] = useState(() => {
    const d = new Date(); d.setDate(d.getDate() + 7);
    return d.toISOString().slice(0, 10);
  });
  const [maxUses, setMaxUses] = useState(50);

  const fetchCoupons = async () => {
    const { data, error } = await supabase
      .from("shop_coupons")
      .select("*")
      .eq("shop_id", shopId)
      .order("created_at", { ascending: false });
    if (!error && data) setCoupons(data as unknown as Coupon[]);
    setLoading(false);
  };

  useEffect(() => { fetchCoupons(); }, [shopId]);

  // Auto-coupon: check vacancy and generate if < 50%
  const generateAutoCoupons = async () => {
    try {
      // Get total seats
      const { data: seats } = await supabase
        .from("seats")
        .select("id")
        .eq("shop_id", shopId)
        .eq("is_active", true);
      if (!seats || seats.length === 0) return;

      const totalSeats = seats.length;
      const today = new Date().toISOString().slice(0, 10);

      // Get today's reservations
      const { data: reservations } = await supabase
        .from("reservations")
        .select("seat_id, start_time, end_time")
        .eq("shop_id", shopId)
        .eq("reservation_date", today)
        .eq("status", "confirmed");

      // Check evening slots (18:00-22:00) for low vacancy
      const eveningSlots = ["18:00", "19:00", "20:00", "21:00"];
      for (const slot of eveningSlots) {
        const slotMins = parseInt(slot.split(":")[0]) * 60;
        const bookedSeats = new Set(
          (reservations || []).filter(r => {
            const start = parseInt(r.start_time.split(":")[0]) * 60;
            const end = parseInt(r.end_time.split(":")[0]) * 60;
            return slotMins >= start && slotMins < end;
          }).map(r => r.seat_id)
        );

        const vacancyRate = bookedSeats.size / totalSeats;
        if (vacancyRate < 0.5) {
          // Check if auto coupon already exists for this slot today
          const { data: existing } = await supabase
            .from("shop_coupons")
            .select("id")
            .eq("shop_id", shopId)
            .eq("is_auto", true)
            .eq("valid_from", today)
            .eq("valid_until", today)
            .ilike("title", `%${slot}%`);

          if (!existing || existing.length === 0) {
            const discount = Math.round((1 - vacancyRate) * 20); // 10-20% based on vacancy
            await supabase.from("shop_coupons").insert({
              shop_id: shopId,
              title: `${slot}〜 空席割引 ${discount}%OFF`,
              description: `本日${slot}以降のご来店で${discount}%OFF（空席率${Math.round((1 - vacancyRate) * 100)}%）`,
              discount_type: "percent",
              discount_value: discount,
              valid_from: today,
              valid_until: today,
              max_uses: totalSeats - bookedSeats.size,
              is_auto: true,
            } as any);
          }
        }
      }
      fetchCoupons();
      toast({ title: "自動クーポンを確認しました" });
    } catch (err) {
      console.error("Auto coupon error:", err);
    }
  };

  const handleCreate = async () => {
    if (!title.trim()) {
      toast({ title: "タイトルを入力してください", variant: "destructive" });
      return;
    }
    const { error } = await supabase.from("shop_coupons").insert({
      shop_id: shopId,
      title: title.trim(),
      description: description.trim() || null,
      discount_type: discountType,
      discount_value: discountType === "freebie" ? 0 : discountValue,
      valid_from: validFrom,
      valid_until: validUntil,
      max_uses: maxUses,
    } as any);

    if (error) {
      toast({ title: "作成に失敗しました", variant: "destructive" });
      return;
    }
    toast({ title: "クーポンを作成しました" });
    setTitle(""); setDescription(""); setDiscountValue(10); setMaxUses(50);
    fetchCoupons();
  };

  const handleDelete = async (couponId: string) => {
    await supabase.from("shop_coupons").delete().eq("id", couponId);
    toast({ title: "クーポンを削除しました" });
    fetchCoupons();
  };

  const formatDiscount = (c: Coupon) => {
    if (c.discount_type === "percent") return `${c.discount_value}% OFF`;
    if (c.discount_type === "fixed") return `¥${c.discount_value} OFF`;
    return "無料特典";
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-black text-foreground">クーポン発行</h2>
        <Button onClick={generateAutoCoupons} size="sm" variant="outline" className="rounded-xl text-xs gap-1.5">
          <Zap className="w-3.5 h-3.5" />自動生成
        </Button>
      </div>

      <div className="bg-card rounded-xl border border-border p-5 space-y-4">
        <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
          <Plus className="w-4 h-4 text-primary" />
          新しいクーポンを作成
        </h3>

        <div className="space-y-2">
          <label className="text-xs font-bold text-foreground">タイトル</label>
          <Input value={title} onChange={e => setTitle(e.target.value)}
            placeholder="例: ランチタイム限定10%OFF" className="rounded-xl" />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-foreground">説明（任意）</label>
          <Input value={description} onChange={e => setDescription(e.target.value)}
            placeholder="例: 平日11:00〜14:00のみ有効" className="rounded-xl" />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-foreground">割引タイプ</label>
          <div className="flex gap-2">
            {DISCOUNT_TYPES.map(({ id, label, icon: Icon }) => (
              <button key={id} onClick={() => setDiscountType(id)}
                className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  discountType === id
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                }`}>
                <Icon className="w-3.5 h-3.5" />{label}
              </button>
            ))}
          </div>
        </div>

        {discountType !== "freebie" && (
          <div className="space-y-2">
            <label className="text-xs font-bold text-foreground">
              {discountType === "percent" ? "割引率 (%)" : "値引き額 (¥)"}
            </label>
            <Input type="number" value={discountValue}
              onChange={e => setDiscountValue(Number(e.target.value))}
              min={1} max={discountType === "percent" ? 100 : 100000} className="rounded-xl" />
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <label className="text-xs font-bold text-foreground">開始日</label>
            <Input type="date" value={validFrom} onChange={e => setValidFrom(e.target.value)} className="rounded-xl" />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-foreground">終了日</label>
            <Input type="date" value={validUntil} onChange={e => setValidUntil(e.target.value)} className="rounded-xl" />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-foreground">利用上限数</label>
          <Input type="number" value={maxUses} onChange={e => setMaxUses(Number(e.target.value))} min={1} className="rounded-xl" />
        </div>

        <Button onClick={handleCreate} className="w-full font-bold rounded-xl">クーポンを作成する</Button>
      </div>

      {loading ? (
        <div className="text-center text-muted-foreground text-sm py-4">読み込み中...</div>
      ) : coupons.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-foreground">作成済みクーポン</h3>
          {coupons.map(c => {
            const isExpired = new Date(c.valid_until) < new Date(new Date().toISOString().slice(0, 10));
            return (
              <div key={c.id} className={`bg-card rounded-xl border p-4 space-y-2 ${isExpired ? "border-border opacity-60" : "border-primary/30"}`}>
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-bold text-foreground flex items-center gap-1.5">
                      {c.is_auto && <Zap className="w-3 h-3 text-yellow-500" />}
                      {c.title}
                    </p>
                    {c.description && <p className="text-xs text-muted-foreground mt-0.5">{c.description}</p>}
                  </div>
                  <button onClick={() => handleDelete(c.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 transition-colors">
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </button>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-1 rounded-lg bg-primary/10 text-primary text-xs font-bold">{formatDiscount(c)}</span>
                  <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                    <Clock className="w-3 h-3" />{c.valid_from} 〜 {c.valid_until}
                  </span>
                  {isExpired && <span className="px-2 py-0.5 rounded bg-destructive/10 text-destructive text-[10px] font-bold">期限切れ</span>}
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

export default CouponCreator;
