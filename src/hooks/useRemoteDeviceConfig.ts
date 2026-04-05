import { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

const POLL_INTERVAL_MS = 5000;
const DEFAULT_CAPTURE_INTERVAL_SEC = 600;

export interface RemoteDeviceConfig {
  isActive: boolean;
  captureIntervalSec: number;
}

interface UseRemoteDeviceConfigOptions {
  deviceId: string | null;
  enabled: boolean;
}

export const useRemoteDeviceConfig = ({ deviceId, enabled }: UseRemoteDeviceConfigOptions) => {
  const [config, setConfig] = useState<RemoteDeviceConfig>({
    isActive: true,
    captureIntervalSec: DEFAULT_CAPTURE_INTERVAL_SEC,
  });
  const [lastSyncAt, setLastSyncAt] = useState<Date | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchConfig = useCallback(async () => {
    if (!deviceId) return;
    try {
      const { data, error } = await supabase
        .from("camera_devices_v2" as any)
        .select("is_active, capture_interval_sec")
        .eq("id", deviceId)
        .maybeSingle();

      if (error) {
        console.warn("[remote-config] Fetch error:", error.message);
        setSyncError(error.message);
        return;
      }

      if (!data) {
        console.warn("[remote-config] Device row not found, keeping current config");
        setSyncError("Device row not found");
        return;
      }

      const row = data as any;
      const newConfig: RemoteDeviceConfig = {
        isActive: row.is_active ?? true,
        captureIntervalSec: row.capture_interval_sec ?? DEFAULT_CAPTURE_INTERVAL_SEC,
      };

      setConfig(prev => {
        if (prev.isActive !== newConfig.isActive || prev.captureIntervalSec !== newConfig.captureIntervalSec) {
          console.log("[remote-config] Config changed:", prev, "→", newConfig);
        }
        return newConfig;
      });
      setSyncError(null);
      setLastSyncAt(new Date());
    } catch (err: any) {
      console.warn("[remote-config] Unexpected error:", err.message);
      setSyncError(err.message);
    }
  }, [deviceId]);

  // Start/stop polling
  useEffect(() => {
    if (!enabled || !deviceId) {
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
      return;
    }

    // Fetch immediately
    fetchConfig();

    // Then poll
    pollRef.current = setInterval(fetchConfig, POLL_INTERVAL_MS);

    return () => {
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
    };
  }, [enabled, deviceId, fetchConfig]);

  return { config, lastSyncAt, syncError, syncNow: fetchConfig };
};
