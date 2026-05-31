import React from "react";

// Shared Goroichi (五郎一ホーチミン店) floor layout for the consumer reservation
// modal AND the store-login admin dashboard. Keep both screens in sync here.

export const GOROICHI_SHOP_ID = "b0a31bcb-9812-41ac-a742-df488811e890";

export interface GoroichiSeatPos {
  x: number;
  y: number;
  w: number;
  h: number;
  displayName: string;
}

// Physical layout has only 5 active seats matching seat_status:
// C01/C02/C03 + T01(4人) + T02(2人). Mapped onto DB seats by seat_name.
export const GOROICHI_LAYOUT: Record<string, GoroichiSeatPos> = {
  "カウンター3": { x: 46, y: 38, w: 14, h: 20, displayName: "C03" },
  "カウンター2": { x: 64, y: 38, w: 14, h: 20, displayName: "C02" },
  "カウンター1": { x: 82, y: 38, w: 14, h: 20, displayName: "C01" },
  "テーブルA":   { x: 32, y: 72, w: 24, h: 22, displayName: "T01 4人" },
  "テーブルC":   { x: 6,  y: 72, w: 22, h: 22, displayName: "T02 2人" },
};

export const goroichiPositionByName = (seatName: string): GoroichiSeatPos | null =>
  GOROICHI_LAYOUT[seatName] ?? null;

// Map a Goroichi seat_name to its sensor seat_id (C01/C02/C03/T01/T02).
export const goroichiSensorSeatIdByName = (seatName: string): string | null => {
  const layout = GOROICHI_LAYOUT[seatName];
  if (!layout) return null;
  return layout.displayName.split(" ")[0];
};

/**
 * Decorative, non-interactive floor elements for the Goroichi layout:
 * an L-shaped counter with a refined 3D look + a styled entrance pill.
 * Sits absolutely inside a `position: relative` floor map container.
 */
export const GoroichiFloorDecor: React.FC = () => {
  // Subtle warm-wood gradient + inner highlight + outer drop shadow for depth
  const counterStyle: React.CSSProperties = {
    background:
      "linear-gradient(180deg, hsl(220 14% 30%) 0%, hsl(220 16% 20%) 55%, hsl(220 18% 14%) 100%)",
    borderRadius: 8,
    boxShadow: [
      "inset 0 1px 0 hsla(0, 0%, 100%, 0.22)",
      "inset 0 -1px 0 hsla(0, 0%, 0%, 0.35)",
      "0 4px 10px -4px hsla(220, 30%, 4%, 0.45)",
    ].join(", "),
    border: "1px solid hsla(45, 100%, 60%, 0.18)",
  };

  return (
    <>
      {/* Counter vertical arm */}
      <div
        className="absolute pointer-events-none"
        style={{ left: "55%", top: "0%", width: "10%", height: "30%", ...counterStyle }}
      />
      {/* Counter horizontal arm */}
      <div
        className="absolute pointer-events-none"
        style={{ left: "40%", top: "22%", width: "60%", height: "10%", ...counterStyle }}
      >
        <span
          className="absolute inset-0 flex items-center justify-center text-[8px] font-black tracking-[0.25em] uppercase"
          style={{ color: "hsla(45, 100%, 70%, 0.55)" }}
        >
          Counter
        </span>
      </div>

      {/* Entrance pill */}
      <div
        className="absolute pointer-events-none flex items-center justify-center gap-1 font-black"
        style={{
          right: 6,
          bottom: 6,
          width: "22%",
          height: "13%",
          borderRadius: 999,
          background:
            "linear-gradient(180deg, hsl(45 100% 56%) 0%, hsl(42 95% 46%) 100%)",
          boxShadow: [
            "inset 0 1px 0 hsla(0, 0%, 100%, 0.55)",
            "inset 0 -1px 0 hsla(30, 60%, 20%, 0.35)",
            "0 4px 10px -4px hsla(35, 80%, 25%, 0.55)",
          ].join(", "),
          border: "1px solid hsla(35, 70%, 25%, 0.35)",
          color: "hsl(30 50% 15%)",
          fontSize: 10,
          letterSpacing: "0.05em",
        }}
      >
        <span style={{ fontSize: 11 }}>→</span>
        <span>入口</span>
      </div>
    </>
  );
};