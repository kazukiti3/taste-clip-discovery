import { useMySubmissions, ShopEditSubmission } from "@/hooks/useSubmissions";
import { useShops } from "@/hooks/useShops";
import { Clock, CheckCircle, XCircle, FileText } from "lucide-react";

const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
  pending: { label: "審査中", color: "hsl(45, 93%, 47%)", icon: Clock },
  approved: { label: "承認済", color: "hsl(145, 63%, 42%)", icon: CheckCircle },
  rejected: { label: "却下", color: "hsl(0, 84%, 60%)", icon: XCircle },
};

const SubmissionHistory = ({ userId }: { userId: string }) => {
  const { data: submissions, isLoading } = useMySubmissions(userId);
  const { data: shops } = useShops();

  const getShopName = (shopId: string) => shops?.find(s => s.id === shopId)?.name || "不明";

  if (isLoading) {
    return (
      <div className="flex justify-center py-6">
        <div className="animate-spin w-5 h-5 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!submissions?.length) {
    return (
      <div className="flex flex-col items-center py-8 gap-2">
        <FileText className="w-8 h-8 text-muted-foreground/30" />
        <p className="text-xs text-muted-foreground">まだ投稿がありません</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {submissions.map((sub) => {
        const cfg = statusConfig[sub.status] || statusConfig.pending;
        const Icon = cfg.icon;
        return (
          <div key={sub.id} className="p-3 rounded-xl bg-muted/30 border border-border/50">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-foreground">{getShopName(sub.shop_id)}</span>
              <span
                className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full"
                style={{ background: `${cfg.color}20`, color: cfg.color }}
              >
                <Icon className="w-3 h-3" />
                {cfg.label}
              </span>
            </div>
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-muted-foreground">
              {sub.genre && <span>ジャンル: {sub.genre}</span>}
              {sub.budget_min && sub.budget_max && <span>予算: ¥{sub.budget_min}~¥{sub.budget_max}</span>}
              {sub.total_satisfaction_score && <span>総合: {sub.total_satisfaction_score}</span>}
            </div>
            <p className="text-[9px] text-muted-foreground mt-1">
              {new Date(sub.created_at).toLocaleDateString("ja-JP")}
            </p>
          </div>
        );
      })}
    </div>
  );
};

export default SubmissionHistory;
