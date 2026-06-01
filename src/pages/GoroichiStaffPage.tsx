import { useEffect, useMemo, useState } from "react";
import { BellRing, CalendarClock, CheckCircle2, ChefHat, Clock3, RefreshCw, ShoppingBag, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  fetchGoroichiStaffQueue,
  GoroichiOrder,
  GoroichiReservationRequest,
  GoroichiStaffCall,
  updateGoroichiOrderStatus,
  updateGoroichiReservationStatus,
  updateGoroichiStaffCallStatus,
} from "@/lib/goroichiPrototypeStore";

type QueueSource = "supabase" | "local";

const statusLabels: Record<string, string> = {
  new: "新規",
  preparing: "調理中",
  served: "提供済み",
  done: "対応済み",
  open: "呼出中",
  confirmed: "確認済み",
  cancelled: "キャンセル",
};

const timeLabel = (iso: string | null | undefined) => {
  if (!iso) return "-";
  return new Date(iso).toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" });
};

const statusClass = (status: string) => {
  if (status === "new" || status === "open") return "border-rose-200 bg-rose-50 text-rose-700";
  if (status === "preparing" || status === "confirmed") return "border-amber-200 bg-amber-50 text-amber-800";
  if (status === "served" || status === "done") return "border-emerald-200 bg-emerald-50 text-emerald-700";
  return "border-stone-200 bg-stone-100 text-stone-700";
};

const GoroichiStaffPage = () => {
  const [orders, setOrders] = useState<GoroichiOrder[]>([]);
  const [calls, setCalls] = useState<GoroichiStaffCall[]>([]);
  const [reservations, setReservations] = useState<GoroichiReservationRequest[]>([]);
  const [source, setSource] = useState<QueueSource>("local");
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    setLoading(true);
    const queue = await fetchGoroichiStaffQueue();
    setOrders(queue.orders);
    setCalls(queue.calls);
    setReservations(queue.reservations);
    setSource(queue.source as QueueSource);
    setLoading(false);
  };

  useEffect(() => {
    refresh();
    const timer = window.setInterval(refresh, 5000);
    return () => window.clearInterval(timer);
  }, []);

  const activeOrders = orders.filter((order) => !["served", "cancelled"].includes(order.status));
  const activeCalls = calls.filter((call) => call.status !== "done");
  const todaysReservations = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return reservations.filter((reservation) => reservation.reservation_date >= today);
  }, [reservations]);

  const handleOrderStatus = async (id: string, status: string) => {
    await updateGoroichiOrderStatus(id, status);
    await refresh();
  };

  const handleCallStatus = async (id: string, status: string) => {
    await updateGoroichiStaffCallStatus(id, status);
    await refresh();
  };

  const handleReservationStatus = async (id: string, status: string) => {
    await updateGoroichiReservationStatus(id, status);
    await refresh();
  };

  return (
    <div className="min-h-screen bg-stone-100 text-stone-950">
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-8">
          <div>
            <div className="text-xs font-black uppercase tracking-[0.18em] text-amber-700">Goroichi Staff</div>
            <h1 className="text-xl font-black md:text-2xl">五郎一 注文・呼び出し管理</h1>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={source === "supabase" ? "bg-emerald-600 text-white" : "bg-stone-700 text-white"}>
              {source === "supabase" ? "Supabase同期" : "端末内デモ"}
            </Badge>
            <Button onClick={refresh} variant="outline" className="border-stone-300" disabled={loading}>
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              更新
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 md:px-8">
        <div className="grid gap-3 md:grid-cols-4">
          {[
            { label: "未提供の注文", value: activeOrders.length, icon: ShoppingBag, color: "text-rose-600" },
            { label: "店員呼び出し", value: activeCalls.length, icon: BellRing, color: "text-amber-700" },
            { label: "今後の予約", value: todaysReservations.length, icon: CalendarClock, color: "text-emerald-700" },
            { label: "最終更新", value: timeLabel(new Date().toISOString()), icon: Clock3, color: "text-stone-700" },
          ].map(({ label, value, icon: Icon, color }) => (
            <Card key={label} className="rounded-lg border-stone-200 bg-white">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-xs font-black text-stone-500">
                  <Icon className={`h-4 w-4 ${color}`} />
                  {label}
                </div>
                <div className="mt-2 text-3xl font-black">{value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <section>
            <div className="mb-3 flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-rose-600" />
              <h2 className="text-xl font-black">注文</h2>
            </div>
            <div className="grid gap-3">
              {orders.length === 0 && (
                <Card className="rounded-lg border-stone-200 bg-white">
                  <CardContent className="p-6 text-sm font-bold text-stone-500">まだ注文はありません。</CardContent>
                </Card>
              )}
              {orders.map((order) => (
                <Card key={order.id} className="rounded-lg border-stone-200 bg-white">
                  <CardContent className="p-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-2xl font-black">{order.seat_code}</span>
                          <Badge variant="outline" className={statusClass(order.status)}>
                            {statusLabels[order.status] ?? order.status}
                          </Badge>
                        </div>
                        <div className="mt-1 text-xs font-bold text-stone-500">受付 {timeLabel(order.created_at)}</div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button size="sm" variant="outline" onClick={() => handleOrderStatus(order.id, "preparing")}>
                          <ChefHat className="h-4 w-4" />
                          調理中
                        </Button>
                        <Button size="sm" className="bg-emerald-600 text-white hover:bg-emerald-500" onClick={() => handleOrderStatus(order.id, "served")}>
                          <CheckCircle2 className="h-4 w-4" />
                          提供済み
                        </Button>
                      </div>
                    </div>
                    <div className="mt-4 grid gap-2">
                      {order.items.map((item) => (
                        <div key={`${order.id}-${item.id}`} className="flex items-center justify-between rounded-md bg-stone-50 px-3 py-2 text-sm">
                          <span className="font-bold">{item.code} {item.name}</span>
                          <span className="font-black">x{item.quantity}</span>
                        </div>
                      ))}
                    </div>
                    {order.note && <p className="mt-3 rounded-md bg-amber-50 px-3 py-2 text-sm font-bold text-amber-900">{order.note}</p>}
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          <div className="grid gap-6">
            <section>
              <div className="mb-3 flex items-center gap-2">
                <BellRing className="h-5 w-5 text-amber-700" />
                <h2 className="text-xl font-black">店員呼び出し</h2>
              </div>
              <div className="grid gap-3">
                {calls.length === 0 && (
                  <Card className="rounded-lg border-stone-200 bg-white">
                    <CardContent className="p-5 text-sm font-bold text-stone-500">呼び出しはありません。</CardContent>
                  </Card>
                )}
                {calls.map((call) => (
                  <Card key={call.id} className="rounded-lg border-stone-200 bg-white">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xl font-black">{call.seat_code}</span>
                            <Badge variant="outline" className={statusClass(call.status)}>
                              {statusLabels[call.status] ?? call.status}
                            </Badge>
                          </div>
                          <p className="mt-2 text-sm font-bold text-stone-700">{call.message || "スタッフ呼び出し"}</p>
                          <p className="mt-1 text-xs font-bold text-stone-500">受付 {timeLabel(call.created_at)}</p>
                        </div>
                        <Button size="sm" className="bg-emerald-600 text-white hover:bg-emerald-500" onClick={() => handleCallStatus(call.id, "done")}>
                          対応済み
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            <section>
              <div className="mb-3 flex items-center gap-2">
                <Users className="h-5 w-5 text-emerald-700" />
                <h2 className="text-xl font-black">予約リクエスト</h2>
              </div>
              <div className="grid gap-3">
                {todaysReservations.length === 0 && (
                  <Card className="rounded-lg border-stone-200 bg-white">
                    <CardContent className="p-5 text-sm font-bold text-stone-500">今後の予約はありません。</CardContent>
                  </Card>
                )}
                {todaysReservations.map((reservation) => (
                  <Card key={reservation.id} className="rounded-lg border-stone-200 bg-white">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="font-black">{reservation.guest_name} / {reservation.party_size}名</div>
                          <div className="mt-1 text-sm font-bold text-stone-600">
                            {reservation.reservation_date} {reservation.reservation_time}
                          </div>
                          {reservation.request_note && (
                            <p className="mt-2 rounded-md bg-stone-50 px-3 py-2 text-sm font-bold text-stone-700">
                              {reservation.request_note}
                            </p>
                          )}
                        </div>
                        <Button size="sm" variant="outline" onClick={() => handleReservationStatus(reservation.id, "confirmed")}>
                          確認済み
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
};

export default GoroichiStaffPage;
