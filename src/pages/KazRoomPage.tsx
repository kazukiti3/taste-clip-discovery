import { useNavigate } from "react-router-dom";
import { ArrowLeft, Radio, Activity } from "lucide-react";
import { useKazRoomStatus, deriveKazStatus } from "@/hooks/useKazRoomStatus";

const seatVisual: Record<string, { bg: string; border: string; text: string; label: string }> = {
  empty: {
    bg: "radial-gradient(circle, hsla(140, 70%, 45%, 0.85) 0%, hsla(140, 80%, 25%, 0.95) 100%)",
    border: "hsl(140, 90%, 60%)",
    text: "hsl(0, 0%, 100%)",
    label: "空席",
  },
  occupied: {
    bg: "radial-gradient(circle, hsla(15, 90%, 55%, 0.95) 0%, hsla(0, 80%, 35%, 0.95) 100%)",
    border: "hsl(15, 100%, 70%)",
    text: "hsl(0, 0%, 100%)",
    label: "着席中",
  },
  stale: {
    bg: "radial-gradient(circle, hsla(0, 0%, 35%, 0.85) 0%, hsla(0, 0%, 18%, 0.95) 100%)",
    border: "hsla(0, 0%, 60%, 0.5)",
    text: "hsla(0, 0%, 85%, 1)",
    label: "接続確認中",
  },
};

const formatTime = (iso: string | null | undefined) => {
  if (!iso) return "—";
  const d = new Date(iso);
  const ageSec = Math.round((Date.now() - d.getTime()) / 1000);
  return `${d.toLocaleTimeString("ja-JP", { hour12: false })} (${ageSec}s ago)`;
};

const fmt = (n: number | null | undefined, digits = 3) =>
  n == null ? "—" : Number(n).toFixed(digits);

const KazRoomPage = () => {
  const navigate = useNavigate();
  const { data, isLoading, error } = useKazRoomStatus();
  const status = isLoading && !data ? "stale" : deriveKazStatus(data);
  const visual = seatVisual[status];
  const canReserve = status === "empty";

  return (
    <div className="min-h-screen" style={{ background: "hsl(0, 0%, 5%)" }}>
      {/* Header */}
      <div
        className="sticky top-0 z-50 px-4 py-3 flex items-center gap-3"
        style={{ background: "hsla(0, 0%, 5%, 0.95)", backdropFilter: "blur(12px)" }}
      >
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-full"
          style={{ background: "hsla(0, 0%, 100%, 0.1)" }}
        >
          <ArrowLeft className="w-5 h-5 text-white" />
        </button>
        <div className="flex-1">
          <h1 className="text-base font-black text-white">Kazの部屋</h1>
          <p className="text-[11px]" style={{ color: "hsla(0, 0%, 100%, 0.5)" }}>
            Test Area
          </p>
        </div>
        <div
          className="px-2 py-1 rounded-md flex items-center gap-1"
          style={{ background: "hsla(45, 100%, 50%, 0.9)", color: "hsl(0, 0%, 5%)" }}
        >
          <Radio className="w-3 h-3" />
          <span className="text-[9px] font-black">YOYAKU SENSE DEMO</span>
        </div>
      </div>

      <div className="px-4 pb-24 pt-3 space-y-4">
        {/* Description */}
        <div
          className="rounded-2xl p-4"
          style={{
            background: "hsla(45, 100%, 50%, 0.08)",
            border: "1px solid hsla(45, 100%, 50%, 0.3)",
          }}
        >
          <div className="flex items-center gap-2 mb-1.5">
            <Activity className="w-4 h-4" style={{ color: "hsl(45, 100%, 60%)" }} />
            <h2 className="text-sm font-black" style={{ color: "hsl(45, 100%, 60%)" }}>
              Yoyaku Sense 実験店舗
            </h2>
          </div>
          <p className="text-[11px] leading-relaxed" style={{ color: "hsla(0, 0%, 100%, 0.7)" }}>
            カメラ映像から座席の空席状態をリアルタイムで検知するデモ店舗です。下の座席は実際の検知結果と連動して色が変わります。
          </p>
        </div>

        {/* Live status banner */}
        <div
          className="rounded-2xl p-4 flex items-center justify-between"
          style={{
            background:
              status === "empty"
                ? "hsla(140, 70%, 25%, 0.4)"
                : status === "occupied"
                ? "hsla(15, 80%, 30%, 0.4)"
                : "hsla(0, 0%, 15%, 0.6)",
            border: `1px solid ${visual.border}`,
          }}
        >
          <div>
            <p className="text-[10px] font-bold" style={{ color: "hsla(0, 0%, 100%, 0.5)" }}>
              現在の状態
            </p>
            <p className="text-xl font-black" style={{ color: visual.text }}>
              Kaz Seat：{visual.label}
            </p>
          </div>
          <span
            className="w-3 h-3 rounded-full animate-pulse"
            style={{ background: visual.border, boxShadow: `0 0 12px ${visual.border}` }}
          />
        </div>

        {/* Seat layout */}
        <div
          className="rounded-2xl p-6"
          style={{
            background: "hsla(0, 0%, 100%, 0.04)",
            border: "1px solid hsla(0, 0%, 100%, 0.1)",
          }}
        >
          <p
            className="text-[10px] font-bold mb-4 text-center tracking-widest"
            style={{ color: "hsla(0, 0%, 100%, 0.4)" }}
          >
            SEAT LAYOUT
          </p>
          <div className="relative w-full" style={{ height: 260 }}>
            {/* Table */}
            <div
              className="absolute left-1/2 rounded-xl"
              style={{
                top: 30,
                transform: "translateX(-50%)",
                width: 140,
                height: 80,
                background: "hsla(35, 40%, 25%, 0.9)",
                border: "1px solid hsla(35, 50%, 50%, 0.5)",
                boxShadow: "inset 0 2px 8px hsla(0, 0%, 0%, 0.4)",
              }}
            >
              <p
                className="text-center pt-7 text-[10px] font-bold"
                style={{ color: "hsla(0, 0%, 100%, 0.4)" }}
              >
                Table
              </p>
            </div>

            {/* Seat */}
            <div
              className="absolute left-1/2 rounded-2xl flex flex-col items-center justify-center transition-all"
              style={{
                top: 140,
                transform: "translateX(-50%)",
                width: 110,
                height: 100,
                background: visual.bg,
                border: `2px solid ${visual.border}`,
                boxShadow: `0 0 30px ${visual.border}40`,
              }}
            >
              <p className="text-[10px] font-bold" style={{ color: visual.text, opacity: 0.8 }}>
                {data?.seat_name || "Kaz Seat"}
              </p>
              <p className="text-base font-black mt-1" style={{ color: visual.text }}>
                {visual.label}
              </p>
            </div>
          </div>
        </div>

        {/* Reserve button */}
        <button
          disabled={!canReserve}
          onClick={() => alert("予約フローは準備中です (デモ)")}
          className="w-full py-3.5 rounded-2xl font-black text-sm transition-all"
          style={{
            background: canReserve
              ? "linear-gradient(135deg, hsl(140, 70%, 45%), hsl(140, 80%, 35%))"
              : "hsla(0, 0%, 25%, 0.6)",
            color: canReserve ? "hsl(0, 0%, 100%)" : "hsla(0, 0%, 100%, 0.5)",
            border: `1px solid ${canReserve ? "hsl(140, 90%, 60%)" : "hsla(0, 0%, 100%, 0.1)"}`,
            cursor: canReserve ? "pointer" : "not-allowed",
          }}
        >
          {status === "empty" && "この席を予約する"}
          {status === "occupied" && "現在利用中"}
          {status === "stale" && "接続確認中…"}
        </button>

        {/* Debug panel */}
        <div
          className="rounded-xl p-3 mt-2"
          style={{
            background: "hsla(0, 0%, 0%, 0.5)",
            border: "1px dashed hsla(0, 0%, 100%, 0.15)",
          }}
        >
          <p
            className="text-[9px] font-bold mb-2 tracking-widest"
            style={{ color: "hsla(0, 0%, 100%, 0.4)" }}
          >
            DEBUG · LIVE SENSOR DATA
          </p>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10px] font-mono" style={{ color: "hsla(0, 0%, 100%, 0.7)" }}>
            <div>updated_at:</div><div className="text-right">{formatTime(data?.updated_at)}</div>
            <div>status:</div><div className="text-right">{data?.status ?? "—"}</div>
            <div>is_stale:</div><div className="text-right">{String(data?.is_stale ?? "—")}</div>
            <div>blob_ratio:</div><div className="text-right">{fmt(data?.blob_ratio, 4)}</div>
            <div>changed_ratio:</div><div className="text-right">{fmt(data?.changed_ratio, 4)}</div>
            <div>blob_area:</div><div className="text-right">{data?.blob_area ?? "—"}</div>
            <div>confidence:</div><div className="text-right">{fmt(data?.confidence, 3)}</div>
          </div>
          {error && (
            <p className="text-[10px] mt-2" style={{ color: "hsl(0, 80%, 60%)" }}>
              Kazの部屋：接続確認中（{(error as Error).message}）
            </p>
          )}
          {!data && !isLoading && !error && (
            <p className="text-[10px] mt-2" style={{ color: "hsl(45, 100%, 60%)" }}>
              Kazの部屋：接続確認中（データなし）
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default KazRoomPage;