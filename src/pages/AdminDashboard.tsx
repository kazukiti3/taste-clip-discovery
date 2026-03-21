import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Loader2, LogOut, RefreshCw, Store, Clock, Users, CheckCircle, XCircle, AlertTriangle } from "lucide-react";

const DAY_NAMES = ["日", "月", "火", "水", "木", "金", "土"];

const STATUS_OPTIONS = [
  { value: "confirmed", label: "確認済", icon: CheckCircle, color: "text-primary" },
  { value: "checked_in", label: "来店済", icon: CheckCircle, color: "text-green-600" },
  { value: "cancelled", label: "キャンセル", icon: XCircle, color: "text-red-500" },
  { value: "no_show", label: "不来店", icon: AlertTriangle, color: "text-amber-500" },
];

const statusBadge = (status: string) => {
  const s = STATUS_OPTIONS.find((o) => o.value === status);
  if (!s) return { label: status, className: "bg-muted text-muted-foreground" };
  const map: Record<string, string> = {
    confirmed: "bg-primary/10 text-primary",
    checked_in: "bg-green-100 text-green-700",
    cancelled: "bg-red-100 text-red-600",
    no_show: "bg-amber-100 text-amber-700",
  };
  return { label: s.label, className: map[status] || "bg-muted text-muted-foreground" };
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [shopName, setShopName] = useState("");
  const [shopId, setShopId] = useState<string | null>(null);
  const [reservations, setReservations] = useState<any[]>([]);
  const [seats, setSeats] = useState<Record<string, string>>({});
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const todayLabel = `${today.getMonth() + 1}/${today.getDate()} (${DAY_NAMES[today.getDay()]})`;

  const init = useCallback(async () => {
    setLoading(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      navigate("/admin/login");
      return;
    }

    // Get shop_admin record
    const { data: adminData, error: adminErr } = await supabase
      .from("shop_admins")
      .select("shop_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (adminErr || !adminData?.shop_id) {
      toast({ title: "店舗が見つかりません", description: "この管理アカウントに紐づく店舗がありません", variant: "destructive" });
      setLoading(false);
      return;
    }

    setShopId(adminData.shop_id);

    // Fetch shop name, seats, and reservations in parallel
    const [shopRes, seatsRes, resRes] = await Promise.all([
      supabase.from("shops").select("name").eq("id", adminData.shop_id).single(),
      supabase.from("seats").select("id, seat_name").eq("shop_id", adminData.shop_id),
      supabase
        .from("reservations")
        .select("*")
        .eq("shop_id", adminData.shop_id)
        .eq("reservation_date", todayStr)
        .order("start_time", { ascending: true }),
    ]);

    if (shopRes.data) setShopName(shopRes.data.name);
    if (seatsRes.data) {
      const map: Record<string, string> = {};
      seatsRes.data.forEach((s: any) => { map[s.id] = s.seat_name; });
      setSeats(map);
    }
    if (resRes.data) setReservations(resRes.data);

    setLoading(false);
  }, [todayStr, navigate, toast]);

  useEffect(() => {
    init();
  }, [init]);

  const refreshReservations = async () => {
    if (!shopId) return;
    const { data } = await supabase
      .from("reservations")
      .select("*")
      .eq("shop_id", shopId)
      .eq("reservation_date", todayStr)
      .order("start_time", { ascending: true });
    if (data) setReservations(data);
  };

  const updateStatus = async (reservationId: string, newStatus: string) => {
    setUpdatingId(reservationId);
    const { error } = await supabase
      .from("reservations")
      .update({ status: newStatus })
      .eq("id", reservationId);

    if (error) {
      toast({ title: "更新に失敗しました", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "ステータスを更新しました" });
      await refreshReservations();
    }
    setUpdatingId(null);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/admin/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background border-b border-border px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
              <Store className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-base font-black text-foreground">{shopName || "管理画面"}</h1>
              <p className="text-[10px] text-muted-foreground">TasteClip 店舗管理</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={refreshReservations} className="gap-1.5 text-xs">
              <RefreshCw className="w-3.5 h-3.5" /> 更新
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-1.5 text-xs text-muted-foreground">
              <LogOut className="w-3.5 h-3.5" /> ログアウト
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-4">
        {/* Date header */}
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black text-foreground">📅 {todayLabel} の予約</h2>
          <span className="text-sm font-bold text-muted-foreground">{reservations.length}件</span>
        </div>

        {reservations.length === 0 ? (
          <div className="bg-card rounded-xl border border-border p-12 text-center">
            <p className="text-muted-foreground text-sm">本日の予約はありません</p>
          </div>
        ) : (
          <div className="space-y-3">
            {reservations.map((r) => {
              const badge = statusBadge(r.status);
              return (
                <div key={r.id} className="bg-card rounded-xl border border-border p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="text-3xl">{r.animal_icon}</div>
                      <div>
                        <p className="text-sm font-black text-foreground">{r.reservation_name || "名前なし"}</p>
                        <div className="flex items-center gap-3 mt-0.5">
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="w-3 h-3" />
                            {r.start_time?.slice(0, 5)} 〜 {r.end_time?.slice(0, 5)}
                          </span>
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Users className="w-3 h-3" />
                            {r.party_size}名
                          </span>
                        </div>
                      </div>
                    </div>
                    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${badge.className}`}>
                      {badge.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>席: <span className="font-bold text-foreground">{seats[r.seat_id] || "不明"}</span></span>
                    <span>•</span>
                    <span>合言葉: <span className="font-bold text-foreground">{r.passphrase}</span></span>
                  </div>

                  {/* Status actions */}
                  <div className="flex gap-2 pt-1">
                    {STATUS_OPTIONS.filter((o) => o.value !== r.status).map((opt) => {
                      const Icon = opt.icon;
                      return (
                        <button
                          key={opt.value}
                          onClick={() => updateStatus(r.id, opt.value)}
                          disabled={updatingId === r.id}
                          className={`flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border text-[10px] font-bold hover:bg-muted/50 transition-colors ${opt.color} disabled:opacity-50`}
                        >
                          {updatingId === r.id ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <Icon className="w-3 h-3" />
                          )}
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
