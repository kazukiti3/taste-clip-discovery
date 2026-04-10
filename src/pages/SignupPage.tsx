import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Utensils, ArrowLeft, Diamond, Info } from "lucide-react";

const SignupPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      toast({ title: "表示名を入力してください", variant: "destructive" });
      return;
    }
    setLoading(true);

    // Normalize invite code: trim whitespace, case-insensitive "admin" shortcut
    let normalizedCode = inviteCode.trim();
    if (normalizedCode.toLowerCase() === "admin") {
      normalizedCode = "TASTE-DIAMOND-001";
    } else {
      normalizedCode = normalizedCode.toUpperCase();
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          display_name: displayName.trim(),
          invite_code: normalizedCode || "",
        },
        emailRedirectTo: window.location.origin,
      },
    });

    console.log("Supabase signUp response:", { data, error });

    if (error) {
      console.error("Supabase signUp error:", error);
      toast({ title: "登録に失敗しました", description: error.message, variant: "destructive" });
      setLoading(false);
      return;
    }

    // Check for repeated signup (user already exists)
    // Supabase returns a user with empty identities array for repeated signups
    if (data.user && data.user.identities && data.user.identities.length === 0) {
      console.warn("Repeated signup detected - user already exists:", data.user.email);
      toast({
        title: "このメールアドレスは既に登録されています",
        description: "ログインページからログインしてください。",
        variant: "destructive",
      });
      setLoading(false);
      navigate("/login");
      return;
    }

    // Check if email confirmation is required
    const needsConfirmation = data.user && !data.user.email_confirmed_at;
    console.log("Email confirmation needed:", needsConfirmation);
    console.log("User created:", data.user?.id);

    if (needsConfirmation) {
      if (inviteCode.trim()) {
        toast({
          title: "登録が完了しました！",
          description: "招待コードが有効な場合、コントリビューター権限が付与されます。確認メールをご確認ください。（迷惑メールフォルダもご確認ください）",
        });
      } else {
        toast({
          title: "登録が完了しました！",
          description: "確認メールを送信しました。メールをご確認ください。（迷惑メールフォルダもご確認ください）",
        });
      }
    } else {
      toast({
        title: "登録が完了しました！",
        description: "アカウントが作成されました。ログインしてください。",
      });
    }

    setLoading(false);
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-background">
      <nav className="sticky top-0 z-50 bg-card/95 backdrop-blur-md border-b border-border">
        <div className="flex items-center justify-between px-4 h-14">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Utensils className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-lg font-extrabold tracking-tight">
              Taste<span className="text-accent">Clip</span>
            </span>
          </Link>
          <Link
            to="/"
            className="flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-bold text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            戻る
          </Link>
        </div>
      </nav>

      <div className="flex items-center justify-center px-4 py-8" style={{ minHeight: "calc(100vh - 56px)" }}>
        <div className="w-full max-w-sm space-y-6">
          <div className="text-center space-y-2">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-primary flex items-center justify-center">
              <Utensils className="w-7 h-7 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-black text-foreground">新規登録</h1>
            <p className="text-sm text-muted-foreground">TasteClipアカウントを作成</p>
          </div>

          <form onSubmit={handleSignup} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-foreground mb-1">表示名</label>
              <Input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Your display name"
                required
                maxLength={50}
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-foreground mb-1">メールアドレス</label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-foreground mb-1">パスワード</label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="6文字以上"
                required
                minLength={6}
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-foreground mb-1 flex items-center gap-1.5">
                <Diamond className="w-3.5 h-3.5 text-primary" />
                招待コード（任意）
              </label>
              <Input
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                placeholder="例: TASTE-DIAMOND-001"
                maxLength={50}
              />
              <div className="flex items-start gap-1.5 mt-1.5">
                <Info className="w-3 h-3 text-muted-foreground mt-0.5 shrink-0" />
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  招待コードをお持ちの方は入力してください。入力するとコントリビューターとして登録できます。
                </p>
              </div>
            </div>
            <Button type="submit" disabled={loading} className="w-full h-12 rounded-xl font-bold text-sm">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "アカウントを作成"}
            </Button>
          </form>

          <div className="text-center">
            <Link to="/login" className="text-sm text-primary font-bold hover:underline">
              すでにアカウントをお持ちの方はこちら
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
