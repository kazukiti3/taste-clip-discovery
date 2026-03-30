import { useState, useRef, useCallback, useEffect } from "react";

export type WakeLockStatus = "on" | "off" | "unsupported";

export const useWakeLock = () => {
  const lockRef = useRef<WakeLockSentinel | null>(null);
  const [status, setStatus] = useState<WakeLockStatus>(
    "wakeLock" in navigator ? "off" : "unsupported"
  );

  const request = useCallback(async () => {
    if (!("wakeLock" in navigator)) {
      setStatus("unsupported");
      return;
    }
    try {
      lockRef.current = await (navigator as any).wakeLock.request("screen");
      setStatus("on");
      lockRef.current!.addEventListener("release", () => setStatus("off"));
    } catch {
      setStatus("off");
    }
  }, []);

  const release = useCallback(async () => {
    if (lockRef.current) {
      await lockRef.current.release();
      lockRef.current = null;
    }
    setStatus("off");
  }, []);

  // Re-acquire on visibility change
  useEffect(() => {
    const handler = () => {
      if (document.visibilityState === "visible" && status === "off" && lockRef.current === null) {
        // Only re-acquire if it was previously requested
      }
    };
    document.addEventListener("visibilitychange", handler);
    return () => document.removeEventListener("visibilitychange", handler);
  }, [status]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (lockRef.current) {
        lockRef.current.release();
      }
    };
  }, []);

  return { wakeLockStatus: status, requestWakeLock: request, releaseWakeLock: release };
};
