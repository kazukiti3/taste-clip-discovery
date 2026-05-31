import { useState } from "react";
import { Diamond, Loader2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import type { UseMutationResult } from "@tanstack/react-query";

interface Props {
  upgradeWithCode: UseMutationResult<string, Error, string>;
}

const InviteCodeUpgrade = ({ upgradeWithCode }: Props) => {
  const [code, setCode] = useState("");
  const [showInput, setShowInput] = useState(false);

  const handleUpgrade = async () => {
    if (!code.trim()) {
      toast.error("招待コードを入力してください");
      return;
    }
    upgradeWithCode.mutate(code, {
      onSuccess: () => {
        toast.success("🎉 Diamond Memberにアップグレードしました！", {
          description: "コントリビューター機能が使えるようになりました。",
        });
        setCode("");
        setShowInput(false);
      },
      onError: (err) => {
        toast.error(err.message);
      },
    });
  };

  return (
    <div
      className="rounded-2xl p-4 mb-4"
      style={{
        background: "hsla(0, 0%, 100%, 0.04)",
        border: "1px dashed hsla(45, 100%, 50%, 0.25)",
      }}
    >
      <div className="flex items-start gap-3">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: "hsla(45, 100%, 50%, 0.1)" }}
        >
          <Diamond className="w-4.5 h-4.5" style={{ color: "hsl(45, 100%, 50%)" }} />
        </div>
        <div className="flex-1">
          <p className="text-xs font-bold text-white">招待コードをお持ちですか？</p>
          <p className="text-[10px] mt-0.5" style={{ color: "hsla(0, 0%, 100%, 0.4)" }}>
            Diamond Memberになって、お気に入りのお店の魅力を投稿できます
          </p>
        </div>
      </div>

      {!showInput ? (
        <Button
          size="sm"
          variant="outline"
          onClick={() => setShowInput(true)}
          className="w-full mt-3 rounded-xl text-[11px] font-bold gap-1.5 h-9"
          style={{ borderColor: "hsla(45, 100%, 50%, 0.3)", color: "hsl(45, 100%, 50%)" }}
        >
          コードを入力する
          <ArrowRight className="w-3.5 h-3.5" />
        </Button>
      ) : (
        <div className="mt-3 flex gap-2">
          <Input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="例: YOYAKU-DIAMOND-001"
            className="text-xs h-9"
            maxLength={50}
          />
          <Button
            size="sm"
            onClick={handleUpgrade}
            disabled={upgradeWithCode.isPending}
            className="shrink-0 rounded-xl text-[11px] font-bold h-9 px-4"
            style={{ background: "hsl(45, 100%, 50%)", color: "hsl(0, 0%, 10%)" }}
          >
            {upgradeWithCode.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "登録"}
          </Button>
        </div>
      )}
    </div>
  );
};

export default InviteCodeUpgrade;
