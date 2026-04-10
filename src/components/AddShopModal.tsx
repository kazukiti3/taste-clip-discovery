import { useState } from "react";
import { Drawer, DrawerContent } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X, MapPin } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

const genreOptions = [
  "焼き鳥", "焼肉", "寿司", "居酒屋", "ベトナム料理", "ラーメン",
  "うどん", "カレー", "カフェ", "バー", "海鮮", "鉄板焼き", "フォー", "バインミー",
];

const areaOptions = ["Lê Thánh Tôn", "Phạm Viết Chánh", "Bến Thành"];

interface AddShopModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const AddShopModal = ({ open, onOpenChange }: AddShopModalProps) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [area, setArea] = useState("");
  const [genre, setGenre] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [openTime, setOpenTime] = useState("");
  const [closeTime, setCloseTime] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!name.trim() || !area) {
      toast({ title: "店舗名とエリアは必須です", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      const { error } = await supabase.from("shops").insert({
        name: name.trim(),
        area,
        genre: genre || null,
        address: address.trim() || null,
        phone: phone.trim() || null,
        open_time: openTime || null,
        close_time: closeTime || null,
        description: description.trim() || null,
        is_active: true,
        rating: 4.0,
      } as any);
      if (error) throw error;
      toast({ title: "店舗を追加しました！🎉" });
      queryClient.invalidateQueries({ queryKey: ["shops"] });
      setName(""); setArea(""); setGenre(""); setAddress("");
      setPhone(""); setOpenTime(""); setCloseTime(""); setDescription("");
      onOpenChange(false);
    } catch (err: any) {
      toast({ title: "追加に失敗しました", description: err.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[90vh] rounded-t-2xl">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h3 className="text-base font-black text-foreground">🏪 店舗を追加</h3>
          <button onClick={() => onOpenChange(false)} className="p-1 rounded-lg hover:bg-muted">
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
        <div className="overflow-y-auto p-4 space-y-4 max-h-[80vh]">
          <div>
            <label className="text-xs font-bold text-foreground mb-1 block">店舗名 *</label>
            <Input value={name} onChange={e => setName(e.target.value)} placeholder="例: レストランABC" required />
          </div>
          <div>
            <label className="text-xs font-bold text-foreground mb-1 block">エリア *</label>
            <div className="flex flex-wrap gap-1.5">
              {areaOptions.map(a => (
                <button
                  key={a}
                  onClick={() => setArea(area === a ? "" : a)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                    area === a ? "bg-primary text-primary-foreground" : "bg-muted/50 text-muted-foreground hover:bg-muted"
                  }`}
                >
                  <MapPin className="w-3 h-3 inline mr-1" />{a}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs font-bold text-foreground mb-1 block">ジャンル</label>
            <div className="flex flex-wrap gap-1.5">
              {genreOptions.map(g => (
                <button
                  key={g}
                  onClick={() => setGenre(genre === g ? "" : g)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                    genre === g ? "bg-primary text-primary-foreground" : "bg-muted/50 text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs font-bold text-foreground mb-1 block">住所</label>
            <Input value={address} onChange={e => setAddress(e.target.value)} placeholder="例: 123 Lê Thánh Tôn, Quận 1" />
          </div>
          <div>
            <label className="text-xs font-bold text-foreground mb-1 block">電話番号</label>
            <Input value={phone} onChange={e => setPhone(e.target.value)} placeholder="例: 028-1234-5678" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs font-bold text-foreground mb-1 block">開店時間</label>
              <Input type="time" value={openTime} onChange={e => setOpenTime(e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-bold text-foreground mb-1 block">閉店時間</label>
              <Input type="time" value={closeTime} onChange={e => setCloseTime(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="text-xs font-bold text-foreground mb-1 block">説明</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="店舗の特徴や雰囲気を入力..."
              rows={3}
              maxLength={500}
              className="w-full px-3 py-2 rounded-lg bg-background border border-border text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
            />
          </div>
          <Button
            onClick={handleSubmit}
            disabled={submitting || !name.trim() || !area}
            className="w-full h-11 rounded-xl text-sm font-black"
          >
            {submitting ? "送信中..." : "店舗を追加する"}
          </Button>
        </div>
      </DrawerContent>
    </Drawer>
  );
};

export default AddShopModal;
