import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Loader2, Store } from "lucide-react";

const AdminLogin = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      toast({ title: "ログインに失敗しました", description: error.message, variant: "destructive" });
      setLoading(false);
      return;
    }

    toast({ title: "ログインしました" });
    navigate("/admin");
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-primary flex items-center justify-center">
            <Store className="w-7 h-7 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-black text-foreground">店舗ログイン</h1>
          <p className="text-sm text-muted-foreground">TasteClip 管理画面</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-foreground mb-1">メールアドレス</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              required
              className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground text-sm placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-foreground mb-1">パスワード</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground text-sm placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          <Button type="submit" disabled={loading} className="w-full h-12 rounded-xl font-bold text-sm">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "ログイン"}
          </Button>
        </form>

        <div className="rounded-xl border border-border bg-muted/50 p-4 space-y-1.5">
          <p className="text-xs font-bold text-foreground">デモ用ログイン情報</p>
          <div className="text-xs text-muted-foreground space-y-0.5">
            <p>メールアドレス：<span className="font-mono text-foreground">admin@test.com</span></p>
            <p>パスワード：<span className="font-mono text-foreground">12345678</span></p>
          </div>
          <p className="text-[11px] text-muted-foreground pt-1">こちらの情報でログインしてお試しください。</p>
        </div>

        <p className="text-center text-xs text-muted-foreground">
          <a href="/" className="hover:text-foreground transition-colors">← トップに戻る</a>
        </p>
      </div>
    </div>
  );
};

export default AdminLogin;
