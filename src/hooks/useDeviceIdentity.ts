import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { CameraDevice } from "@/hooks/useCameraDevices";

const INSTALL_KEY = "camera_installation_id";

const generateInstallationId = (): string => crypto.randomUUID();

const detectPlatformLabel = (): string => {
  const ua = navigator.userAgent;
  if (/iPhone/i.test(ua)) return "iPhone Safari";
  if (/iPad/i.test(ua)) return "iPad Safari";
  if (/Android/i.test(ua)) return "Android Chrome";
  if (/Windows/i.test(ua)) return "Windows";
  if (/Mac/i.test(ua)) return "Mac";
  return "Unknown";
};

export type IdentityStatus = "loading" | "recognized" | "needs_registration" | "error";

export const useDeviceIdentity = (shopId: string | null) => {
  const [status, setStatus] = useState<IdentityStatus>("loading");
  const [matchedDevice, setMatchedDevice] = useState<CameraDevice | null>(null);
  const [availableDevices, setAvailableDevices] = useState<CameraDevice[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const resolve = useCallback(async () => {
    if (!shopId) {
      setStatus("error");
      setErrorMessage("No shop context");
      return;
    }

    setStatus("loading");
    setErrorMessage(null);

    const installId = localStorage.getItem(INSTALL_KEY);
    console.log("[device-identity] shopId:", shopId, "installId:", installId);

    // Fetch all active devices for this shop
    const { data: devices, error } = await supabase
      .from("camera_devices_v2")
      .select("*")
      .eq("shop_id", shopId)
      .eq("is_active", true)
      .order("created_at");

    if (error) {
      setStatus("error");
      setErrorMessage(error.message);
      return;
    }

    const devList = (devices || []) as unknown as CameraDevice[];
    console.log("[device-identity] Devices returned:", devList.length, devList.map((d: any) => ({
      id: d.id, name: d.device_name, installation_id: d.installation_id, is_active: d.is_active,
    })));
    setAvailableDevices(devList);

    if (installId) {
      // Try to find a device bound to this installation
      const match = devList.find((d: any) => d.installation_id === installId);
      if (match) {
        console.log("[device-identity] ✅ Recognized device:", match.device_name, match.id);
        setMatchedDevice(match);
        setStatus("recognized");

        // Update last_seen_at silently
        supabase
          .from("camera_devices_v2" as any)
          .update({ last_seen_at: new Date().toISOString(), user_agent: navigator.userAgent } as any)
          .eq("id", match.id)
          .then(() => {});
        return;
      }
      console.log("[device-identity] ⚠️ installId in localStorage but no matching device. localStorage:", installId,
        "DB values:", devList.map((d: any) => d.installation_id));
    } else {
      console.log("[device-identity] No installation_id in localStorage — first-time visit");
    }

    // No match — needs registration
    if (devList.length === 0) {
      setStatus("error");
      setErrorMessage("No camera devices registered for this shop. Add devices in the Devices tab first.");
      return;
    }

    setStatus("needs_registration");
  }, [shopId]);

  useEffect(() => {
    resolve();
  }, [resolve]);

  const registerDevice = useCallback(async (deviceId: string) => {
    const device = availableDevices.find((d) => d.id === deviceId);
    if (!device) {
      setErrorMessage("Device not found");
      return false;
    }

    // Check if already bound to another installation
    if ((device as any).installation_id) {
      setErrorMessage(`This device is already registered to another browser. Clear the binding first from admin.`);
      return false;
    }

    const installId = generateInstallationId();
    const platformLabel = detectPlatformLabel();

    console.log("[device-identity] Registering:", device.device_name, "installId:", installId, "platform:", platformLabel);

    const { error } = await supabase
      .from("camera_devices_v2" as any)
      .update({
        installation_id: installId,
        user_agent: navigator.userAgent,
        platform_label: platformLabel,
        last_seen_at: new Date().toISOString(),
      } as any)
      .eq("id", deviceId);

    if (error) {
      setErrorMessage(error.message);
      return false;
    }

    localStorage.setItem(INSTALL_KEY, installId);
    setMatchedDevice({ ...device, installation_id: installId } as any);
    setStatus("recognized");
    return true;
  }, [availableDevices]);

  const captureMediaDeviceInfo = useCallback(async (deviceId: string) => {
    try {
      const mediaDevices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = mediaDevices.filter((d) => d.kind === "videoinput");
      if (videoDevices.length > 0 && videoDevices[0].deviceId) {
        await supabase
          .from("camera_devices_v2" as any)
          .update({ last_known_media_device_id: videoDevices[0].deviceId } as any)
          .eq("id", deviceId);
      }
    } catch {
      // Non-critical
    }
  }, []);

  return {
    status,
    matchedDevice,
    availableDevices,
    errorMessage,
    registerDevice,
    resolve,
    captureMediaDeviceInfo,
  };
};
