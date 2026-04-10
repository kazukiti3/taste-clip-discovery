import { useState, useRef, useCallback } from "react";

interface PinchZoomState {
  scale: number;
  translateX: number;
  translateY: number;
}

interface UsePinchZoomOptions {
  minScale?: number;
  maxScale?: number;
  containerRef: React.RefObject<HTMLElement | null>;
}

export const usePinchZoom = ({
  minScale = 1,
  maxScale = 5,
  containerRef,
}: UsePinchZoomOptions) => {
  const [state, setState] = useState<PinchZoomState>({
    scale: 1,
    translateX: 0,
    translateY: 0,
  });

  const pinchStartDist = useRef(0);
  const pinchStartScale = useRef(1);
  const panStart = useRef({ x: 0, y: 0 });
  const panStartTranslate = useRef({ x: 0, y: 0 });
  const isPanning = useRef(false);
  const isPinching = useRef(false);
  const lastTap = useRef(0);

  const clampTranslate = useCallback(
    (tx: number, ty: number, scale: number) => {
      if (scale <= 1) return { x: 0, y: 0 };
      const el = containerRef.current;
      if (!el) return { x: tx, y: ty };
      const rect = el.getBoundingClientRect();
      const maxTx = ((scale - 1) * rect.width) / 2;
      const maxTy = ((scale - 1) * rect.height) / 2;
      return {
        x: Math.max(-maxTx, Math.min(maxTx, tx)),
        y: Math.max(-maxTy, Math.min(maxTy, ty)),
      };
    },
    [containerRef]
  );

  const getDist = (t1: React.Touch, t2: React.Touch) =>
    Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);

  const onTouchStart = useCallback(
    (e: React.TouchEvent) => {
      if (e.touches.length === 2) {
        isPinching.current = true;
        isPanning.current = false;
        pinchStartDist.current = getDist(e.touches[0], e.touches[1]);
        pinchStartScale.current = state.scale;
        e.preventDefault();
      } else if (e.touches.length === 1 && state.scale > 1) {
        isPanning.current = true;
        panStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        panStartTranslate.current = { x: state.translateX, y: state.translateY };
      }
    },
    [state.scale, state.translateX, state.translateY]
  );

  const onTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (isPinching.current && e.touches.length === 2) {
        e.preventDefault();
        const dist = getDist(e.touches[0], e.touches[1]);
        const newScale = Math.max(
          minScale,
          Math.min(maxScale, pinchStartScale.current * (dist / pinchStartDist.current))
        );
        const clamped = clampTranslate(state.translateX, state.translateY, newScale);
        setState({ scale: newScale, translateX: clamped.x, translateY: clamped.y });
      } else if (isPanning.current && e.touches.length === 1 && state.scale > 1) {
        e.preventDefault();
        const dx = e.touches[0].clientX - panStart.current.x;
        const dy = e.touches[0].clientY - panStart.current.y;
        const clamped = clampTranslate(
          panStartTranslate.current.x + dx,
          panStartTranslate.current.y + dy,
          state.scale
        );
        setState((prev) => ({ ...prev, translateX: clamped.x, translateY: clamped.y }));
      }
    },
    [state.scale, state.translateX, state.translateY, minScale, maxScale, clampTranslate]
  );

  const onTouchEnd = useCallback(() => {
    isPinching.current = false;
    isPanning.current = false;
  }, []);

  const handleDoubleTap = useCallback(() => {
    setState(prev => {
      if (prev.scale > 1.1) {
        return { scale: 1, translateX: 0, translateY: 0 };
      }
      return { scale: 2.5, translateX: 0, translateY: 0 };
    });
  }, []);

  const checkDoubleTap = useCallback((e: React.TouchEvent) => {
    if (e.touches.length !== 1) return false;
    const now = Date.now();
    const delta = now - lastTap.current;
    lastTap.current = now;
    if (delta < 300 && delta > 0) {
      handleDoubleTap();
      return true;
    }
    return false;
  }, [handleDoubleTap]);

  const onWheel = useCallback(
    (e: React.WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.2 : 0.2;
      const newScale = Math.max(minScale, Math.min(maxScale, state.scale + delta));
      const clamped = clampTranslate(state.translateX, state.translateY, newScale);
      setState({ scale: newScale, translateX: clamped.x, translateY: clamped.y });
    },
    [state, minScale, maxScale, clampTranslate]
  );

  const resetZoom = useCallback(() => {
    setState({ scale: 1, translateX: 0, translateY: 0 });
  }, []);

  const isZoomed = state.scale > 1.05;

  return {
    scale: state.scale,
    translateX: state.translateX,
    translateY: state.translateY,
    isZoomed,
    isPanning: isPanning.current,
    onTouchStart,
    onTouchMove,
    onTouchEnd,
    onWheel,
    resetZoom,
    checkDoubleTap,
    handleDoubleTap,
    transformStyle: {
      transform: `translate(${state.translateX}px, ${state.translateY}px) scale(${state.scale})`,
      transformOrigin: "center center",
    } as React.CSSProperties,
  };
};
