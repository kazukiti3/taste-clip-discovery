import { useNavigate } from "react-router-dom";
import { Radio } from "lucide-react";
import {
  useGoroichiSeatStatus,
  GOROICHI_SHOP_ID,
  GOROICHI_SEAT_ORDER,
  type GoroichiSeatRow,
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

  const ordered = GOROICHI_SEAT_ORDER.map(
    (id) => seats.find((s) => s.seat_id === id) || null,
  );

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

  // Floor-plan positions (% of mini layout box). Mirrors the physical layout:
  // L-shaped counter top-right, counter seats C03/C02/C01 along bottom of counter,
  // T02 (2人席) and T01 (4人席) tables at bottom-left, entrance bottom-right.
  const SEAT_POS: Record<string, { x: number; y: number; w: number; h: number; label: string }> = {
    C03: { x: 46, y: 50, w: 14, h: 18, label: "C03" },
    C02: { x: 64, y: 50, w: 14, h: 18, label: "C02" },
    C01: { x: 82, y: 50, w: 14, h: 18, label: "C01" },
    T01: { x: 38, y: 80, w: 22, h: 16, label: "T01 4人" },
    T02: { x: 12, y: 80, w: 20, h: 16, label: "T02 2人" },
  };
  const seatFill = (occ: boolean | null | undefined, present: boolean) =>
    !present
      ? "hsla(0, 0%, 25%, 0.7)"
      : occ
      ? "hsla(15, 85%, 50%, 0.95)"
      : "hsla(140, 70%, 42%, 0.95)";
  const seatBorder = (occ: boolean | null | undefined, present: boolean) =>
    !present
      ? "hsla(0, 0%, 50%, 0.4)"
      : occ
      ? "hsla(15, 100%, 70%, 0.7)"
      : "hsla(140, 90%, 65%, 0.7)";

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
        <div className="flex gap-1 mt-2 flex-wrap">
          {ordered.map((seat, idx) => {
            const id = GOROICHI_SEAT_ORDER[idx];
            const occ = seat?.is_occupied === true;
            const present = !!seat;
            return (
              <span
                key={id}
                title={
                  seat
                    ? `${id} ${SEAT_LABELS[id]} · ${occ ? "利用中" : "空席"} · conf ${Number(seat.confidence ?? 0).toFixed(2)}`
                    : `${id} ${SEAT_LABELS[id]} · データなし`
                }
                className="px-1.5 py-0.5 rounded-md text-[9px] font-black"
                style={{
                  background: !present
                    ? "hsla(0, 0%, 25%, 0.7)"
                    : occ
                    ? "hsla(15, 85%, 50%, 0.9)"
                    : "hsla(140, 70%, 38%, 0.9)",
                  color: "hsl(0, 0%, 100%)",
                  border: `1px solid ${
                    !present
                      ? "hsla(0, 0%, 50%, 0.4)"
                      : occ
                      ? "hsla(15, 100%, 70%, 0.6)"
                      : "hsla(140, 90%, 60%, 0.6)"
                  }`,
                }}
              >
                {id}
              </span>
            );
          })}
        </div>
      </div>
    </button>
  );
};

export default GoroichiLiveCard;
