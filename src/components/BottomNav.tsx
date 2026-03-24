import { Home, UtensilsCrossed, User } from "lucide-react";

interface BottomNavProps {
  activeTab?: "home" | "genre" | "mypage";
  onTabChange?: (tab: "home" | "genre" | "mypage") => void;
}

const tabs = [
  { id: "home" as const, label: "HOME", icon: Home },
  { id: "genre" as const, label: "GENRE", icon: UtensilsCrossed },
  { id: "mypage" as const, label: "MY PAGE", icon: User },
];

const BottomNav = ({ activeTab = "home", onTabChange }: BottomNavProps) => {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 lg:hidden"
      style={{
        background: "hsla(0, 0%, 7%, 0.95)",
        backdropFilter: "blur(12px)",
        borderTop: "1px solid hsla(0, 0%, 100%, 0.08)",
      }}
    >
      <div className="flex items-center justify-around h-14 max-w-[500px] mx-auto">
        {tabs.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => onTabChange?.(id)}
              className="flex flex-col items-center gap-0.5 px-4 py-1.5 transition-colors"
            >
              <Icon
                className="w-5 h-5"
                style={{
                  color: isActive ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.4)",
                }}
              />
              <span
                className="text-[10px] font-bold"
                style={{
                  color: isActive ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.4)",
                }}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
