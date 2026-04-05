import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";

interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const AuthModal = ({ open, onOpenChange }: AuthModalProps) => {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      if (mode === "login") {
        await signIn(email, password);
        onOpenChange(false);
      } else {
        // Redirect to full signup page for invite code support
        onOpenChange(false);
        navigate("/signup");
        return;
      }
      setEmail("");
      setPassword("");
    } catch (err: any) {
      setError(err.message || "エラーが発生しました");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-lg font-black">
            {mode === "login" ? "ログイン" : "新規登録"}
          </DialogTitle>
        </DialogHeader>
        {mode === "login" ? (
          <form onSubmit={handleSubmit} className="space-y-3 mt-2">
            <Input
              type="email"
              placeholder="メールアドレス"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              type="password"
              placeholder="パスワード"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
            {error && <p className="text-xs text-destructive">{error}</p>}
            {success && <p className="text-xs text-green-600">{success}</p>}
            <Button type="submit" className="w-full font-bold" disabled={loading}>
              {loading ? "処理中..." : "ログイン"}
            </Button>
          </form>
        ) : (
          <div className="space-y-3 mt-2">
            <p className="text-sm text-muted-foreground">
              招待コード対応のため、新規登録ページへ移動します。
            </p>
            <Button onClick={() => { onOpenChange(false); navigate("/signup"); }} className="w-full font-bold">
              登録ページへ
            </Button>
          </div>
        )}
        <button
          onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); setSuccess(""); }}
          className="text-xs text-primary font-bold hover:underline mt-1 text-center w-full"
        >
          {mode === "login" ? "アカウントをお持ちでない方はこちら" : "アカウントをお持ちの方はこちら"}
        </button>
      </DialogContent>
    </Dialog>
  );
};

export default AuthModal;
