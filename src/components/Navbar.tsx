import { Search, Menu } from "lucide-react";

const Navbar = () => {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-lg border-b border-border">
      <div className="flex items-center justify-between px-6 md:px-12 lg:px-20 h-16">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="text-primary-foreground">
              <path d="M8 5v14l11-7z" fill="currentColor" />
            </svg>
          </div>
          <span className="text-lg font-bold text-foreground tracking-tight">
            Taste<span className="text-primary">Clip</span>
          </span>
        </div>

        {/* Navigation links - desktop */}
        <div className="hidden md:flex items-center gap-8 text-sm">
          <a href="#" className="text-foreground font-medium hover:text-primary transition-colors">発見</a>
          <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">マップ</a>
          <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">クリエイター</a>
          <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">レストラン</a>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-3">
          <button className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-secondary transition-colors">
            <Search className="w-4 h-4 text-muted-foreground" />
          </button>
          <button className="hidden md:flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors">
            ログイン
          </button>
          <button className="md:hidden w-9 h-9 rounded-full flex items-center justify-center hover:bg-secondary transition-colors">
            <Menu className="w-5 h-5 text-foreground" />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
