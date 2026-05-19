import { supabase } from "@/integrations/supabase/client";

const sanitizeForPath = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9_-]/g, "_").replace(/_+/g, "_");

export const generateCameraCapturePath = (
  shopId: string,
  deviceName: string,
  timestamp: number
): string => {
  const d = new Date(timestamp);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const ts = d.toISOString().replace(/[:.]/g, "").slice(0, 15);
  const rand = Math.random().toString(36).slice(2, 8);
  const safeName = sanitizeForPath(deviceName);
  return `${shopId}/${safeName}/${yyyy}/${mm}/${dd}/${ts}-${rand}.jpg`;
};

export const uploadCameraCapture = async (
  blob: Blob,
  shopId: string,
  deviceId: string,
  deviceName: string
): Promise<{ filePath: string; imageUrl: string; error?: string }> => {
  const now = Date.now();
  const filePath = generateCameraCapturePath(shopId, deviceName, now);

  const { error: uploadError } = await supabase.storage
    .from("camera-captures")
    .upload(filePath, blob, {
      contentType: "image/jpeg",
      upsert: false,
      cacheControl: "31536000",
    });

  if (uploadError) {
    return { filePath, imageUrl: "", error: uploadError.message };
  }

  const { data: urlData } = supabase.storage
    .from("camera-captures")
    .getPublicUrl(filePath);

  return { filePath, imageUrl: urlData.publicUrl };
};
