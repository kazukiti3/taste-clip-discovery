import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import { LanguageProvider } from "./contexts/LanguageContext";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import ReservationSearchPage from "./pages/ReservationSearchPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import ShopDetailPage from "./pages/ShopDetailPage";
import GoroichiPrototype from "./pages/GoroichiPrototype";
import GoroichiStaffPage from "./pages/GoroichiStaffPage";
import BottomNav from "./components/BottomNav";
import { useSwipeBack } from "./hooks/useSwipeBack";
import SwipeBackIndicator from "./components/SwipeBackIndicator";

const queryClient = new QueryClient();

const HIDE_NAV_ROUTES = ["/admin", "/admin/login", "/goroichi"];

const AppLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const hideNav = HIDE_NAV_ROUTES.some(r => location.pathname.startsWith(r));
  const isHome = location.pathname === "/";
  const { swipeDx, onTouchStart, onTouchMove, onTouchEnd } = useSwipeBack();

  const activeTab = location.pathname === "/" ? "home" : location.pathname === "/mypage" ? "mypage" : "home";

  const handleTabChange = (tab: "home" | "genre" | "mypage") => {
    if (tab === "home") navigate("/");
    else if (tab === "mypage") navigate("/mypage");
    else navigate("/", { state: { bottomTab: tab } });
  };

  return (
    <div onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd} className="min-h-screen">
      <SwipeBackIndicator swipeDx={swipeDx} />
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/goroichi" element={<GoroichiPrototype />} />
        <Route path="/goroichi/staff" element={<GoroichiStaffPage />} />
        <Route path="/shop/:id" element={<ShopDetailPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/reservation-search" element={<ReservationSearchPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      {!hideNav && !isHome && (
        <div className="pb-14">
          <BottomNav activeTab={activeTab} onTabChange={handleTabChange} />
        </div>
      )}
    </div>
  );
};

const App = () => (
  <LanguageProvider>
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
  </LanguageProvider>
);

export default App;
