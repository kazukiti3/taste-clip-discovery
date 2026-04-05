import { useState } from "react";
import { useAllSubmissions, useUpdateSubmissionStatus } from "@/hooks/useSubmissions";
import { useShops } from "@/hooks/useShops";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { CheckCircle, XCircle, Clock, Filter, ChevronDown, ChevronUp } from "lucide-react";

const AdminSubmissionReview = ({ adminUserId }: { adminUserId: string }) => {
  const { data: submissions, isLoading } = useAllSubmissions(true);
  const { data: shops } = useShops();
  const updateStatus = useUpdateSubmissionStatus();
  const { toast } = useToast();
  const [filter, setFilter] = useState<string>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const getShopName = (shopId: string) => shops?.find(s => s.id === shopId)?.name || "不明";

  const filtered = submissions?.filter(s => filter === "all" || s.status === filter) || [];

  const handleStatusChange = (id: string, status: string) => {
    updateStatus.mutate(
      { id, status, reviewerId: adminUserId },
      {
        onSuccess: () => toast({ title: `${status === "approved" ? "承認" : "却下"}しました` }),
        onError: (err: any) => toast({ title: "更新に失敗しました", description: err.message, variant: "destructive" }),
      }
    );
  };

  const scoreLabels: Record<string, string> = {
    appetizer_score: "前菜", main_score: "メイン", dessert_score: "デザート",
    drink_score: "ドリンク", atmosphere_score: "雰囲気", service_score: "サービス",
    total_satisfaction_score: "総合",
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Filter className="w-4 h-4 text-muted-foreground" />
        {["all", "pending", "approved", "rejected"].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              filter === f ? "bg-primary text-primary-foreground" : "bg-muted/50 text-muted-foreground hover:bg-muted"
            }`}
          >
            {f === "all" ? "全て" : f === "pending" ? "審査中" : f === "approved" ? "承認済" : "却下"}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full" />
        </div>
      ) : filtered.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-8">該当する投稿はありません</p>
      ) : (
        <div className="space-y-3">
          {filtered.map(sub => {
            const expanded = expandedId === sub.id;
            return (
              <div key={sub.id} className="rounded-xl border border-border bg-card p-4">
                <button
                  onClick={() => setExpandedId(expanded ? null : sub.id)}
                  className="w-full flex items-center justify-between"
                >
                  <div className="text-left">
                    <p className="text-sm font-bold text-foreground">{getShopName(sub.shop_id)}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {new Date(sub.created_at).toLocaleDateString("ja-JP")} · {sub.status}
                    </p>
                  </div>
                  {expanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                </button>

                {expanded && (
                  <div className="mt-3 pt-3 border-t border-border space-y-3">
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      {sub.genre && <div><span className="text-muted-foreground">ジャンル:</span> <span className="font-bold text-foreground">{sub.genre}</span></div>}
                      {sub.budget_min != null && <div><span className="text-muted-foreground">予算:</span> <span className="font-bold text-foreground">¥{sub.budget_min}~¥{sub.budget_max}</span></div>}
                      {sub.recommended_dishes && <div className="col-span-2"><span className="text-muted-foreground">おすすめ:</span> <span className="font-bold text-foreground">{sub.recommended_dishes}</span></div>}
                      {sub.notes && <div className="col-span-2"><span className="text-muted-foreground">メモ:</span> <span className="text-foreground">{sub.notes}</span></div>}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {Object.entries(scoreLabels).map(([key, label]) => {
                        const val = (sub as any)[key];
                        return val != null ? (
                          <span key={key} className="px-2 py-1 rounded-lg bg-muted/50 text-[10px] font-bold text-foreground">
                            {label}: {val}
                          </span>
                        ) : null;
                      })}
                    </div>

                    {sub.status === "pending" && (
                      <div className="flex gap-2 pt-2">
                        <Button
                          size="sm"
                          onClick={() => handleStatusChange(sub.id, "approved")}
                          disabled={updateStatus.isPending}
                          className="flex-1 gap-1.5 rounded-lg"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          承認
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleStatusChange(sub.id, "rejected")}
                          disabled={updateStatus.isPending}
                          className="flex-1 gap-1.5 rounded-lg"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          却下
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdminSubmissionReview;
