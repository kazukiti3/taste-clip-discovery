import { Search, Menu, Store } from "lucide-react";

const Navbar = () => {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm">
      <div className="flex items-center justify-between px-6 md:px-12 lg:px-20 h-16">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M8 5v14l11-7z" fill="hsl(var(--primary-foreground))" />
            </svg>
          </div>
          <span className="text-xl font-bold text-primary tracking-tight font-display">
            Taste<span className="text-accent">Clip</span>
          </span>
        </div>

        {/* Navigation links - desktop */}
        <div className="hidden md:flex items-center gap-8 text-sm font-semibold">
          <a href="#" className="text-primary hover:text-accent transition-colors">発見</a>
          <a href="#" className="text-primary/70 hover:text-primary transition-colors">マップ</a>
          <a href="#" className="text-primary/70 hover:text-primary transition-colors">クリエイター</a>
          <a href="#" className="text-primary/70 hover:text-primary transition-colors">レストラン</a>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-3">
          <button className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-primary/10 transition-colors">
            <Search className="w-4 h-4 text-primary" />
          </button>
          <a href="/admin/login" className="hidden md:flex items-center gap-1.5 border border-border text-primary px-4 py-2 rounded-full text-xs font-bold hover:bg-primary/5 transition-colors">
            <Store className="w-3.5 h-3.5" /> 店舗ログイン
          </a>
          <button className="hidden md:flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-full text-sm font-bold hover:bg-primary/90 transition-colors shadow-warm">
            START FREE
          </button>
          <button className="md:hidden w-9 h-9 rounded-full flex items-center justify-center hover:bg-primary/10 transition-colors">
            <Menu className="w-5 h-5 text-primary" />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
