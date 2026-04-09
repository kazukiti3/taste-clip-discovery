import { ShopRow } from "@/hooks/useShops";

export type BadgeKey = "available_now" | "local" | "private_room" | "budget" | "popular";

interface BadgeConfig {
  key: BadgeKey;
  label: string;
  bg: string;
  color: string;
  border: string;
}

const BADGE_MAP: Record<BadgeKey, BadgeConfig> = {
  available_now: {
    key: "available_now",
    label: "空席",
    bg: "hsla(0, 75%, 55%, 0.85)",
    color: "#fff",
    border: "hsla(0, 90%, 70%, 0.6)",
  },
  local: {
    key: "local",
    label: "LOCAL",
    bg: "hsla(45, 100%, 48%, 0.9)",
    color: "#1a1a1a",
    border: "hsla(45, 100%, 65%, 0.7)",
  },
  private_room: {
    key: "private_room",
    label: "個室",
    bg: "hsla(210, 80%, 50%, 0.85)",
    color: "#fff",
    border: "hsla(210, 90%, 70%, 0.6)",
  },
  budget: {
    key: "budget",
    label: "500K",
    bg: "hsla(330, 70%, 50%, 0.85)",
    color: "#fff",
    border: "hsla(330, 80%, 70%, 0.6)",
  },
  popular: {
    key: "popular",
    label: "人気",
    bg: "hsla(270, 60%, 55%, 0.85)",
    color: "#fff",
    border: "hsla(270, 70%, 70%, 0.6)",
  },
};

// Priority order: available_now > local > private_room > budget > popular
const PRIORITY: BadgeKey[] = ["available_now", "local", "private_room", "budget", "popular"];

export function getShopBadgeKeys(shop: ShopRow): BadgeKey[] {
  const badges: BadgeKey[] = [];

  // available_now — skip for now, would need live seat data
  // local — shops in sub-areas containing "local" or "street", or small staff
  const subArea = (shop.sub_area || "").toLowerCase();
  const genre = (shop.genre || "").toLowerCase();
  if (
    subArea.includes("local") ||
    subArea.includes("street") ||
    genre.includes("local") ||
    (shop.staff_count && shop.staff_count <= 3)
  ) {
    badges.push("local");
  }

  // private_room
  if (shop.has_private_room) {
    badges.push("private_room");
  }

  // budget — average budget min ≤ 500000 (VND)
  if (shop.average_budget_min && shop.average_budget_min <= 500000) {
    badges.push("budget");
  }

  // popular — rating ≥ 4.5
  if (shop.rating && Number(shop.rating) >= 4.5) {
    badges.push("popular");
  }

  // Sort by priority and take top 2
  return badges.sort((a, b) => PRIORITY.indexOf(a) - PRIORITY.indexOf(b)).slice(0, 2);
}

interface ShopBadgesProps {
  shop: ShopRow;
  /** Override badge keys instead of auto-detecting */
  badgeKeys?: BadgeKey[];
  size?: "sm" | "md";
}

const HexBadge = ({ config, size }: { config: BadgeConfig; size: "sm" | "md" }) => {
  const px = size === "sm" ? "px-1.5" : "px-2";
  const py = size === "sm" ? "py-0.5" : "py-1";
  const text = size === "sm" ? "text-[7px]" : "text-[9px]";

  return (
    <span
      className={`${px} ${py} ${text} font-black tracking-wide uppercase leading-none`}
      style={{
        background: config.bg,
        color: config.color,
        border: `1.5px solid ${config.border}`,
        borderRadius: "4px",
        clipPath: "polygon(8% 0%, 92% 0%, 100% 50%, 92% 100%, 8% 100%, 0% 50%)",
        backdropFilter: "blur(6px)",
        textShadow: config.color === "#fff" ? "0 1px 2px rgba(0,0,0,0.4)" : "none",
        minWidth: size === "sm" ? 28 : 36,
        textAlign: "center" as const,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {config.label}
    </span>
  );
};

const ShopBadges = ({ shop, badgeKeys, size = "md" }: ShopBadgesProps) => {
  const keys = badgeKeys ?? getShopBadgeKeys(shop);
  if (keys.length === 0) return null;

  return (
    <div className="absolute top-2 right-2 z-10 flex gap-1.5">
      {keys.map((k) => {
        const config = BADGE_MAP[k];
        if (!config) return null;
        return <HexBadge key={k} config={config} size={size} />;
      })}
    </div>
  );
};

export default ShopBadges;
