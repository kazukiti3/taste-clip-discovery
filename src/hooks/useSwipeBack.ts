import { useRef, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";

export const useSwipeBack = () => {
  const navigate = useNavigate();
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const [swipeDx, setSwipeDx] = useState(0);

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    // Only trigger from left edge (first 40px)
    if (e.touches[0].clientX > 40) return;
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    setSwipeDx(0);
  }, []);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.touches[0].clientX - touchStartX.current;
    const dy = Math.abs(e.touches[0].clientY - touchStartY.current);
    if (dx > 10 && dy < 80) setSwipeDx(dx);
    else if (dy > 80) { touchStartX.current = null; setSwipeDx(0); }
  }, []);

  const onTouchEnd = useCallback((e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = Math.abs(e.changedTouches[0].clientY - (touchStartY.current || 0));
    if (dx > 80 && dy < 80) navigate(-1);
    touchStartX.current = null;
    touchStartY.current = null;
    setSwipeDx(0);
  }, [navigate]);

  return { swipeDx, onTouchStart, onTouchMove, onTouchEnd };
};
