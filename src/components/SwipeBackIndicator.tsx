import { ArrowLeft } from "lucide-react";

const SwipeBackIndicator = ({ swipeDx }: { swipeDx: number }) => {
  if (swipeDx <= 20) return null;
  return (
    <div
      className="fixed left-0 top-1/2 -translate-y-1/2 z-[60] flex items-center justify-center transition-all pointer-events-none"
      style={{ opacity: Math.min(1, swipeDx / 100), transform: `translateX(${Math.min(swipeDx * 0.3, 30)}px) translateY(-50%)` }}
    >
      <div className="w-10 h-10 rounded-full bg-primary/80 backdrop-blur-sm flex items-center justify-center shadow-lg">
        <ArrowLeft className="w-5 h-5 text-primary-foreground" />
      </div>
    </div>
  );
};

export default SwipeBackIndicator;
