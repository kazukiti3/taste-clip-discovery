import { Utensils, Video, Store, User, Globe } from "lucide-react";
import { useState } from "react";
import VisitorTab from "@/components/VisitorTab";
import CreatorTab from "@/components/CreatorTab";
import RestaurantTab from "@/components/RestaurantTab";
import RegistrationModal from "@/components/RegistrationModal";
import MyPage from "@/pages/MyPage";
import GenrePage from "@/pages/GenrePage";
import AuthModal from "@/components/AuthModal";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage, Language } from "@/contexts/LanguageContext";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

type TabId = "visitor" | "creator" | "restaurant";

const tabs: { id: TabId; labelKey: string; icon: typeof Utensils }[] = [
  { id: "visitor", labelKey: "nav.findRestaurant", icon: Utensils },
  { id: "creator", labelKey: "nav.creator", icon: Video },
  { id: "restaurant", labelKey: "nav.restaurant", icon: Store },
];

const Index = () => {
  const [activeTab, setActiveTab] = useState<TabId>("visitor");
  const [regModal, setRegModal] = useState<{ open: boolean; type: "creator" | "restaurant" }>({ open: false, type: "creator" });
  const [bottomTab, setBottomTab] = useState<"home" | "genre" | "mypage">("home");
  const [authOpen, setAuthOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const { user } = useAuth();
  const { language, setLanguage, t, flags, langLabels } = useLanguage();

  const handleBottomTabChange = (tab: "home" | "genre" | "mypage") => {
    setBottomTab(tab);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-card/95 backdrop-blur-md border-b border-border">
        <div className="flex items-center justify-between px-4 md:px-12 lg:px-20 h-14">
          <div className="flex items-center gap-2">
            <button onClick={() => setBottomTab("home")} className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Utensils className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="text-lg font-extrabold tracking-tight">
                Taste<span className="text-accent">Clip</span>
              </span>
            </button>
          </div>

          {/* Tab navigation */}
          {bottomTab === "home" && (
            <div className="flex items-center gap-1 bg-muted rounded-full p-1">
              {tabs.map(({ id, labelKey, icon: Icon }) => (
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
                  <span className="hidden sm:inline">{t(labelKey)}</span>
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2">
            {/* Language selector */}
            <Popover open={langOpen} onOpenChange={setLangOpen}>
              <PopoverTrigger asChild>
                <button
                  className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-muted transition-colors text-lg"
                  title="Language"
                >
                  {flags[language]}
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-40 p-1" align="end">
                {(["ja", "en", "vi"] as Language[]).map(lang => (
                  <button
                    key={lang}
                    onClick={() => { setLanguage(lang); setLangOpen(false); }}
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      language === lang ? "bg-primary/10 text-primary" : "hover:bg-muted text-foreground"
                    }`}
                  >
                    <span className="text-base">{flags[lang]}</span>
                    <span>{langLabels[lang]}</span>
                  </button>
                ))}
              </PopoverContent>
            </Popover>
            <a
              href="/admin/login"
              className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-muted transition-colors"
              title="店舗ログイン"
            >
              <Store className="w-4.5 h-4.5 text-muted-foreground" />
            </a>
          </div>
        </div>
      </nav>

      {/* Content based on bottom tab */}
      <main>
        {bottomTab === "home" && (
          <>
            {activeTab === "visitor" && <VisitorTab onBottomTabChange={handleBottomTabChange} />}
            {activeTab === "creator" && <CreatorTab />}
            {activeTab === "restaurant" && <RestaurantTab onBack={() => setActiveTab("visitor")} />}
          </>
        )}
        {bottomTab === "genre" && (
          <div style={{ background: "hsl(0, 0%, 7%)", minHeight: "calc(100vh - 56px)" }}>
            <GenrePage />
          </div>
        )}
        {bottomTab === "mypage" && (
          <div style={{ background: "hsl(0, 0%, 7%)", minHeight: "calc(100vh - 56px)" }}>
            <MyPage />
          </div>
        )}
      </main>

      {/* Footer - only on home */}
      {bottomTab === "home" && activeTab !== "visitor" && (
        <footer className="section-dark px-4 md:px-12 lg:px-20 py-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <span className="text-sm font-bold text-white/80">
              Taste<span className="text-primary">Clip</span>
            </span>
            <div className="flex items-center gap-6 text-xs text-white/50">
              <a href="#" className="hover:text-white transition-colors">{t("footer.terms")}</a>
              <a href="#" className="hover:text-white transition-colors">{t("footer.privacy")}</a>
              <a href="#" className="hover:text-white transition-colors">{t("footer.contact")}</a>
            </div>
            <p className="text-xs text-white/50">© 2026 TasteClip. All rights reserved.</p>
          </div>
        </footer>
      )}

      {/* Bottom nav for genre/mypage */}
      {(bottomTab === "genre" || bottomTab === "mypage") && (
        <nav
          className="fixed bottom-0 left-0 right-0 z-50 lg:hidden"
          style={{
            background: "hsla(0, 0%, 7%, 0.95)",
            backdropFilter: "blur(12px)",
            borderTop: "1px solid hsla(0, 0%, 100%, 0.08)",
          }}
        >
          <div className="flex items-center justify-around h-14 max-w-[500px] mx-auto">
            {([
              { id: "home" as const, label: "HOME", icon: Utensils },
              { id: "genre" as const, label: "GENRE", icon: Video },
              { id: "mypage" as const, label: "MY PAGE", icon: User },
            ]).map(({ id, label, icon: Icon }) => {
              const isActive = bottomTab === id;
              return (
                <button
                  key={id}
                  onClick={() => setBottomTab(id)}
                  className="flex flex-col items-center gap-0.5 px-4 py-1.5 transition-colors"
                >
                  <Icon className="w-5 h-5" style={{ color: isActive ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.4)" }} />
                  <span className="text-[10px] font-bold" style={{ color: isActive ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.4)" }}>
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      <RegistrationModal
        open={regModal.open}
        onOpenChange={(open) => setRegModal((prev) => ({ ...prev, open }))}
        type={regModal.type}
      />
      <AuthModal open={authOpen} onOpenChange={setAuthOpen} />
    </div>
  );
};

export default Index;
