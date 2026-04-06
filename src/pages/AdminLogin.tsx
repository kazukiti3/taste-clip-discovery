import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Loader2, Store, Utensils, ArrowLeft } from "lucide-react";

const AdminLogin = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { data: authData, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      toast({ title: "ログインに失敗しました", description: error.message, variant: "destructive" });
      setLoading(false);
      return;
    }

    // Check if user is a shop admin
    const userId = authData.user?.id;
    if (userId) {
      const { data: adminData } = await supabase
        .from("shop_admins").select("shop_id").eq("user_id", userId).maybeSingle();
      if (!adminData?.shop_id) {
        await supabase.auth.signOut();
        toast({ title: "アクセス権限がありません", description: "このアカウントには店舗管理権限がありません。", variant: "destructive" });
        setLoading(false);
        return;
      }
    }

    toast({ title: "ログインしました" });
    navigate("/admin");
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header - same as Index */}
      <nav className="sticky top-0 z-50 bg-card/95 backdrop-blur-md border-b border-border">
        <div className="flex items-center justify-between px-4 md:px-12 lg:px-20 h-14">
          <div className="flex items-center gap-2">
            <a href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Utensils className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="text-lg font-extrabold tracking-tight">
                Taste<span className="text-accent">Clip</span>
              </span>
            </a>
          </div>
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-bold text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            戻る
          </button>
        </div>
      </nav>

      <div className="flex items-center justify-center px-4" style={{ minHeight: "calc(100vh - 56px)" }}>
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
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
