import { useState, useRef, useCallback, useEffect } from "react";

const DEFAULT_INTERVAL_MS = 10 * 60 * 1000;

interface UseAutoCaptureOptions {
  onCapture: () => Promise<void>;
  isCameraOn: boolean;
  /** Interval in seconds, controlled externally (e.g. from remote config) */
  intervalSec?: number;
  /** Remote active flag — if false, auto-capture is force-stopped */
  remoteActive?: boolean;
}

export const useAutoCapture = ({
  onCapture,
  isCameraOn,
  intervalSec,
  remoteActive,
}: UseAutoCaptureOptions) => {
  const [isActive, setIsActive] = useState(false);
  const [nextCaptureTime, setNextCaptureTime] = useState<Date | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isCapturingRef = useRef(false);
  const currentIntervalMsRef = useRef<number>(DEFAULT_INTERVAL_MS);

  const effectiveIntervalMs = (intervalSec && intervalSec > 0)
    ? intervalSec * 1000
    : DEFAULT_INTERVAL_MS;

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setNextCaptureTime(null);
  }, []);

  const startTimer = useCallback((ms: number) => {
    clearTimer();
    currentIntervalMsRef.current = ms;
    setNextCaptureTime(new Date(Date.now() + ms));

    intervalRef.current = setInterval(async () => {
      if (isCapturingRef.current) return;
      isCapturingRef.current = true;
      try {
        await onCapture();
      } finally {
        isCapturingRef.current = false;
        setNextCaptureTime(new Date(Date.now() + currentIntervalMsRef.current));
      }
    }, ms);
  }, [clearTimer, onCapture]);

  const start = useCallback(() => {
    if (!isCameraOn) return;
    setIsActive(true);
    startTimer(effectiveIntervalMs);
  }, [isCameraOn, startTimer, effectiveIntervalMs]);

  const stop = useCallback(() => {
    setIsActive(false);
    clearTimer();
  }, [clearTimer]);

  // React to interval changes while active
  useEffect(() => {
    if (!isActive) return;
    if (effectiveIntervalMs !== currentIntervalMsRef.current) {
      console.log("[auto-capture] Interval changed:", currentIntervalMsRef.current, "→", effectiveIntervalMs);
      startTimer(effectiveIntervalMs);
    }
  }, [isActive, effectiveIntervalMs, startTimer]);

  // React to remoteActive changes
  useEffect(() => {
    if (remoteActive === undefined) return;
    if (!remoteActive && isActive) {
      console.log("[auto-capture] Remote deactivated — stopping");
      stop();
    }
    if (remoteActive && !isActive && isCameraOn) {
      console.log("[auto-capture] Remote activated — starting");
      start();
    }
  }, [remoteActive, isActive, isCameraOn, stop, start]);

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

  return {
    isAutoActive: isActive,
    nextCaptureTime,
    startAuto: start,
    stopAuto: stop,
    currentIntervalMs: currentIntervalMsRef.current,
  };
};
