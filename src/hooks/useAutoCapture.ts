import { useState, useRef, useCallback, useEffect } from "react";

const AUTO_CAPTURE_INTERVAL_MS = 10 * 60 * 1000; // 10 minutes

interface UseAutoCaptureOptions {
  onCapture: () => Promise<void>;
  isCameraOn: boolean;
}

export const useAutoCapture = ({ onCapture, isCameraOn }: UseAutoCaptureOptions) => {
  const [isActive, setIsActive] = useState(false);
  const [nextCaptureTime, setNextCaptureTime] = useState<Date | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isCapturingRef = useRef(false);

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setNextCaptureTime(null);
  }, []);

  const start = useCallback(() => {
    if (!isCameraOn) return;
    setIsActive(true);
    const next = new Date(Date.now() + AUTO_CAPTURE_INTERVAL_MS);
    setNextCaptureTime(next);

    intervalRef.current = setInterval(async () => {
      if (isCapturingRef.current) return;
      isCapturingRef.current = true;
      try {
        await onCapture();
      } finally {
        isCapturingRef.current = false;
        setNextCaptureTime(new Date(Date.now() + AUTO_CAPTURE_INTERVAL_MS));
      }
    }, AUTO_CAPTURE_INTERVAL_MS);
  }, [isCameraOn, onCapture]);

  const stop = useCallback(() => {
    setIsActive(false);
    clearTimer();
  }, [clearTimer]);

  // Stop if camera goes off
  useEffect(() => {
    if (!isCameraOn && isActive) {
      stop();
    }
  }, [isCameraOn, isActive, stop]);

  // Cleanup on unmount
  useEffect(() => {
    return () => clearTimer();
  }, [clearTimer]);

  return { isAutoActive: isActive, nextCaptureTime, startAuto: start, stopAuto: stop };
};
