import { useNavigate } from "react-router-dom";
import { Radio } from "lucide-react";
import { useKazRoomStatus, deriveKazStatus } from "@/hooks/useKazRoomStatus";

interface Props {
  large?: boolean;
}

const statusMeta: Record<string, { label: string; bg: string; color: string; dot: string }> = {
  empty: {
    label: "今すぐ座れる",
    bg: "hsla(140, 70%, 40%, 0.95)",
    color: "hsl(0, 0%, 100%)",
    dot: "hsl(140, 90%, 70%)",
  },
  occupied: {
    label: "着席中",
    bg: "hsla(15, 85%, 55%, 0.95)",
    color: "hsl(0, 0%, 100%)",
    dot: "hsl(15, 100%, 80%)",
  },
  stale: {
    label: "接続確認中",
    bg: "hsla(0, 0%, 35%, 0.95)",
    color: "hsl(0, 0%, 90%)",
    dot: "hsl(0, 0%, 70%)",
  },
};

const KazRoomCard = ({ large = true }: Props) => {
  const navigate = useNavigate();
  const { data, isLoading } = useKazRoomStatus();
  const status = isLoading && !data ? "stale" : deriveKazStatus(data);
  const meta = statusMeta[status];
  const width = large ? 220 : 160;

  return (
    <button
      onClick={() => navigate("/kaz-demo")}
      className="flex flex-col items-center transition-all shrink-0 active:scale-[0.98]"
      style={{ width }}
    >
      <div
        className="relative w-full rounded-xl overflow-hidden"
        style={{
          aspectRatio: "16/9",
          background:
            "radial-gradient(circle at 30% 30%, hsl(45, 100%, 12%) 0%, hsl(0, 0%, 4%) 70%)",
          border: "2px solid hsla(45, 100%, 50%, 0.4)",
          boxShadow: "0 2px 16px hsla(45, 100%, 50%, 0.15)",
        }}
      >
        {/* Demo badge */}
        <div
          className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md flex items-center gap-1 z-10"
          style={{
            background: "hsla(45, 100%, 50%, 0.9)",
            color: "hsl(0, 0%, 5%)",
          }}
        >
          <Radio className="w-2.5 h-2.5" />
          <span className="text-[8px] font-black tracking-tight">YOYAKU SENSE</span>
        </div>

        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
          <span
            className="font-black tracking-tight"
            style={{
              fontSize: large ? 22 : 16,
              color: "hsl(45, 100%, 60%)",
              textShadow: "0 0 12px hsla(45, 100%, 50%, 0.4)",
            }}
          >
            Kaz Room
          </span>
          <span
            className="font-bold mt-0.5"
            style={{
              fontSize: large ? 9 : 8,
              color: "hsla(0, 0%, 100%, 0.55)",
              letterSpacing: "0.1em",
            }}
          >
            DEMO · LIVE SENSING
          </span>
        </div>

        {/* Status badge bottom */}
        <div
          className="absolute bottom-1.5 right-1.5 px-2 py-0.5 rounded-full flex items-center gap-1"
          style={{ background: meta.bg, color: meta.color }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full animate-pulse"
            style={{ background: meta.dot }}
          />
          <span className="text-[9px] font-black">{meta.label}</span>
        </div>
      </div>
      <div className="w-full px-1 pt-1.5">
        <p
          className={`font-bold text-white leading-tight line-clamp-1 ${large ? "text-[11px]" : "text-[9px]"}`}
        >
          Kazの部屋
        </p>
        <p
          className={`text-white/60 mt-0.5 ${large ? "text-[10px]" : "text-[8px]"}`}
        >
          Test Area · 実験店舗
        </p>
      </div>
    </button>
  );
};

export default KazRoomCard;