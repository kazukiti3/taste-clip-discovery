import { useNavigate } from "react-router-dom";
import { Radio } from "lucide-react";
import {
  useGoroichiSeatStatus,
  GOROICHI_SHOP_ID,
  GOROICHI_SEAT_ORDER,
} from "@/hooks/useGoroichiSeatStatus";

interface Props {
  large?: boolean;
}

const SEAT_LABELS: Record<string, string> = {
  C01: "カウンター1",
  C02: "カウンター2",
  C03: "カウンター3",
  T01: "T01 4人席",
  T02: "T02 2人席",
};

const fmtTime = (iso: string | null | undefined) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleTimeString("ja-JP", { hour12: false });
};

const GoroichiLiveCard = ({ large = true }: Props) => {
  const navigate = useNavigate();
  const { data, isLoading } = useGoroichiSeatStatus();
  const seats = data ?? [];
  const hasData = seats.length > 0;

  const total = GOROICHI_SEAT_ORDER.length;
  const occupied = seats.filter((s) => s.is_occupied === true).length;
  const empty = total - occupied;
  const latestUpdate = seats.reduce<string | null>((acc, s) => {
    if (!s.updated_at) return acc;
    if (!acc) return s.updated_at;
    return new Date(s.updated_at) > new Date(acc) ? s.updated_at : acc;
  }, null);

  const isLive = hasData && !isLoading;
  const width = large ? 280 : 220;

  return (
    <button
      onClick={() => navigate(`/shop/${GOROICHI_SHOP_ID}`)}
      className="flex flex-col shrink-0 active:scale-[0.98] transition-all text-left"
      style={{ width }}
    >
      <div
        className="relative w-full rounded-xl overflow-hidden p-3"
        style={{
          background:
            "radial-gradient(circle at 30% 20%, hsl(45, 100%, 12%) 0%, hsl(0, 0%, 5%) 70%)",
          border: "2px solid hsla(45, 100%, 50%, 0.4)",
          boxShadow: "0 2px 16px hsla(45, 100%, 50%, 0.15)",
          minHeight: 168,
        }}
      >
        {/* Top row: badge + live status */}
        <div className="flex items-center justify-between mb-2">
          <div
            className="px-1.5 py-0.5 rounded-md flex items-center gap-1"
            style={{ background: "hsla(45, 100%, 50%, 0.9)", color: "hsl(0, 0%, 5%)" }}
          >
            <Radio className="w-2.5 h-2.5" />
            <span className="text-[8px] font-black tracking-tight">YOYAKU SENSE</span>
          </div>
          <div
            className="px-1.5 py-0.5 rounded-full flex items-center gap-1"
            style={{
              background: isLive
                ? "hsla(140, 70%, 40%, 0.95)"
                : "hsla(0, 0%, 35%, 0.95)",
              color: "hsl(0, 0%, 100%)",
            }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full animate-pulse"
              style={{
                background: isLive ? "hsl(140, 90%, 70%)" : "hsl(0, 0%, 75%)",
              }}
            />
            <span className="text-[9px] font-black">
              {isLive ? "LIVE" : "接続確認中"}
            </span>
          </div>
        </div>

        {/* Shop name */}
        <p
          className="font-black leading-tight"
          style={{
            color: "hsl(45, 100%, 60%)",
            fontSize: large ? 15 : 13,
            textShadow: "0 0 10px hsla(45, 100%, 50%, 0.3)",
          }}
        >
          五郎一ホーチミン店
        </p>
        <p
          className="text-[9px] mt-0.5"
          style={{ color: "hsla(0, 0%, 100%, 0.55)", letterSpacing: "0.04em" }}
        >
          Phạm Viết Chánh · リアルタイム空席
        </p>

        {/* Counts */}
        <div className="flex items-baseline gap-2 mt-2">
          <span
            className="font-black"
            style={{
              color: empty > 0 ? "hsl(140, 90%, 65%)" : "hsl(15, 100%, 65%)",
              fontSize: large ? 22 : 18,
            }}
          >
            空席 {hasData ? empty : "—"} / {total}
          </span>
        </div>
        <p className="text-[9px] mt-0.5" style={{ color: "hsla(0, 0%, 100%, 0.55)" }}>
          利用中 {hasData ? occupied : "—"}席 · 更新 {fmtTime(latestUpdate)}
        </p>

        {/* Seat chips */}
        <div className="flex flex-wrap gap-1.5 mt-3">
          {GOROICHI_SEAT_ORDER.map((id) => {
            const seat = seats.find((s) => s.seat_id === id);
            const present = !!seat;
            const occ = seat?.is_occupied === true;
            const bg = !present
              ? "hsla(0, 0%, 25%, 0.7)"
              : occ
              ? "hsla(15, 85%, 50%, 0.95)"
              : "hsla(140, 70%, 42%, 0.95)";
            const border = !present
              ? "hsla(0, 0%, 50%, 0.4)"
              : occ
              ? "hsla(15, 100%, 70%, 0.7)"
              : "hsla(140, 90%, 65%, 0.7)";
            return (
              <div
                key={id}
                title={
                  seat
                    ? `${id} · ${occ ? "利用中" : "空席"}`
                    : `${id} · データなし`
                }
                className="px-2 py-1 rounded-full font-bold text-[9px]"
                style={{
                  background: bg,
                  border: `1px solid ${border}`,
                  color: "hsl(0,0%,100%)",
                }}
              >
                {id} {occ ? "利用中" : present ? "空席" : "—"}
              </div>
            );
          })}
        </div>
      </div>
    </button>
  );
};

export default GoroichiLiveCard;
