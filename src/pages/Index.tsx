import { Globe, Video, Store } from "lucide-react";
import { useState } from "react";
import VisitorTab from "@/components/VisitorTab";
import CreatorTab from "@/components/CreatorTab";
import RestaurantTab from "@/components/RestaurantTab";
import RegistrationModal from "@/components/RegistrationModal";

type TabId = "visitor" | "creator" | "restaurant";

const tabs: { id: TabId; label: string; icon: typeof Globe }[] = [
  { id: "visitor", label: "Discover", icon: Globe },
  { id: "creator", label: "Creators", icon: Video },
  { id: "restaurant", label: "Restaurants", icon: Store },
];

const Index = () => {
  const [activeTab, setActiveTab] = useState<TabId>("visitor");
  const [regModal, setRegModal] = useState<{ open: boolean; type: "creator" | "restaurant" }>({ open: false, type: "creator" });

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur-md border-b border-border">
        <div className="flex items-center justify-between px-4 md:px-12 lg:px-20 h-14">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M8 5v14l11-7z" fill="hsl(var(--accent-foreground))" />
              </svg>
            </div>
            <span className="text-lg font-extrabold tracking-tight">
              Taste<span className="text-accent">Clip</span>
            </span>
          </div>

          {/* Tab navigation */}
          <div className="flex items-center gap-1 bg-muted rounded-full p-1">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                  activeTab === id
                    ? "bg-card text-foreground shadow-soft"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>

          <button
            onClick={() => setRegModal({ open: true, type: activeTab === "restaurant" ? "restaurant" : "creator" })}
            className="bg-accent text-accent-foreground px-4 py-2 rounded-full text-sm font-bold hover:opacity-90 transition-opacity hidden sm:block"
          >
            Sign Up
          </button>
        </div>
      </nav>

      {/* Tab content */}
      <main>
        {activeTab === "visitor" && <VisitorTab />}
        {activeTab === "creator" && <CreatorTab />}
        {activeTab === "restaurant" && <RestaurantTab />}
      </main>

      {/* Footer */}
      <footer className="section-dark px-4 md:px-12 lg:px-20 py-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <span className="text-sm font-bold text-background/80">
            Taste<span className="text-accent">Clip</span>
          </span>
          <div className="flex items-center gap-6 text-xs text-background/50">
            <a href="#" className="hover:text-background transition-colors">Terms</a>
            <a href="#" className="hover:text-background transition-colors">Privacy</a>
            <a href="#" className="hover:text-background transition-colors">Contact</a>
          </div>
          <p className="text-xs text-background/50">© 2026 TasteClip. All rights reserved.</p>
        </div>
      </footer>

      <RegistrationModal
        open={regModal.open}
        onOpenChange={(open) => setRegModal((prev) => ({ ...prev, open }))}
        type={regModal.type}
      />
    </div>
  );
};

export default Index;
