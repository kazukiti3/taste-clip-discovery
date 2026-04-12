import { useState } from "react";
import { Tag, Percent, Clock, Trash2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

interface Coupon {
  id: string;
  title: string;
  description: string;
  discountType: "percent" | "fixed" | "freebie";
  discountValue: number;
  validFrom: string;
  validUntil: string;
  maxUses: number;
  createdAt: string;
}

const DISCOUNT_TYPES = [
  { id: "percent" as const, label: "割引率 (%)", icon: Percent },
  { id: "fixed" as const, label: "値引き (¥)", icon: Tag },
  { id: "freebie" as const, label: "無料特典", icon: Tag },
];

const CouponCreator = ({ shopId }: { shopId: string }) => {
  const { toast } = useToast();
  const [coupons, setCoupons] = useState<Coupon[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(`coupons_${shopId}`) || "[]");
    } catch { return []; }
  });

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<"percent" | "fixed" | "freebie">("percent");
  const [discountValue, setDiscountValue] = useState(10);
  const [validFrom, setValidFrom] = useState(() => new Date().toISOString().slice(0, 10));
  const [validUntil, setValidUntil] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().slice(0, 10);
  });
  const [maxUses, setMaxUses] = useState(50);

  const saveCoupons = (updated: Coupon[]) => {
    setCoupons(updated);
    localStorage.setItem(`coupons_${shopId}`, JSON.stringify(updated));
  };

  const handleCreate = () => {
    if (!title.trim()) {
      toast({ title: "タイトルを入力してください", variant: "destructive" });
      return;
    }
    const newCoupon: Coupon = {
      id: crypto.randomUUID(),
      title: title.trim(),
      description: description.trim(),
      discountType,
      discountValue,
      validFrom,
      validUntil,
      maxUses,
      createdAt: new Date().toISOString(),
    };
    const updated = [newCoupon, ...coupons];
    saveCoupons(updated);
    toast({ title: "クーポンを作成しました" });
    setTitle("");
    setDescription("");
    setDiscountValue(10);
    setMaxUses(50);
  };

  const handleDelete = (id: string) => {
    saveCoupons(coupons.filter(c => c.id !== id));
    toast({ title: "クーポンを削除しました" });
  };

  const formatDiscount = (c: Coupon) => {
    if (c.discountType === "percent") return `${c.discountValue}% OFF`;
    if (c.discountType === "fixed") return `¥${c.discountValue} OFF`;
    return "無料特典";
  };

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-black text-foreground">クーポン発行</h2>

      <div className="bg-card rounded-xl border border-border p-5 space-y-4">
        <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
          <Plus className="w-4 h-4 text-primary" />
          新しいクーポンを作成
        </h3>

        <div className="space-y-2">
          <label className="text-xs font-bold text-foreground">タイトル</label>
          <Input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="例: ランチタイム限定10%OFF"
            className="rounded-xl"
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-foreground">説明（任意）</label>
          <Input
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="例: 平日11:00〜14:00のみ有効"
            className="rounded-xl"
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-foreground">割引タイプ</label>
          <div className="flex gap-2">
            {DISCOUNT_TYPES.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setDiscountType(id)}
                className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  discountType === id
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {discountType !== "freebie" && (
          <div className="space-y-2">
            <label className="text-xs font-bold text-foreground">
              {discountType === "percent" ? "割引率 (%)" : "値引き額 (¥)"}
            </label>
            <Input
              type="number"
              value={discountValue}
              onChange={e => setDiscountValue(Number(e.target.value))}
              min={1}
              max={discountType === "percent" ? 100 : 100000}
              className="rounded-xl"
            />
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <label className="text-xs font-bold text-foreground">開始日</label>
            <Input
              type="date"
              value={validFrom}
              onChange={e => setValidFrom(e.target.value)}
              className="rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-foreground">終了日</label>
            <Input
              type="date"
              value={validUntil}
              onChange={e => setValidUntil(e.target.value)}
              className="rounded-xl"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-foreground">利用上限数</label>
          <Input
            type="number"
            value={maxUses}
            onChange={e => setMaxUses(Number(e.target.value))}
            min={1}
            className="rounded-xl"
          />
        </div>

        <Button onClick={handleCreate} className="w-full font-bold rounded-xl">
          クーポンを作成する
        </Button>
      </div>

      {coupons.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-foreground">作成済みクーポン</h3>
          {coupons.map(c => {
            const isExpired = new Date(c.validUntil) < new Date();
            return (
              <div key={c.id} className={`bg-card rounded-xl border p-4 space-y-2 ${isExpired ? "border-border opacity-60" : "border-primary/30"}`}>
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-bold text-foreground">{c.title}</p>
                    {c.description && <p className="text-xs text-muted-foreground mt-0.5">{c.description}</p>}
                  </div>
                  <button onClick={() => handleDelete(c.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 transition-colors">
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </button>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-1 rounded-lg bg-primary/10 text-primary text-xs font-bold">
                    {formatDiscount(c)}
                  </span>
                  <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    {c.validFrom} 〜 {c.validUntil}
                  </span>
                  {isExpired && (
                    <span className="px-2 py-0.5 rounded bg-destructive/10 text-destructive text-[10px] font-bold">期限切れ</span>
                  )}
                </div>
                <p className="text-[10px] text-muted-foreground">上限: {c.maxUses}回</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CouponCreator;
