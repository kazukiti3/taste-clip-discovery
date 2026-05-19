import { supabase } from "@/integrations/supabase/client";

export const generateCapturePath = (storeId: string, timestamp: number): string => {
  const d = new Date(timestamp);
  const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return `stores/${storeId}/${dateStr}/${timestamp}.jpg`;
};

export const uploadCapture = async (
  blob: Blob,
  storeId: string
): Promise<{ path: string; publicUrl: string; error?: string }> => {
  const now = Date.now();
  const filePath = generateCapturePath(storeId, now);
  const capturedAt = new Date(now).toISOString();

  // Upload to storage
  const { error: uploadError } = await supabase.storage
    .from("captures")
    .upload(filePath, blob, {
      contentType: "image/jpeg",
      upsert: false,
      cacheControl: "31536000",
    });

  if (uploadError) {
    // Insert failed record
    await supabase.from("captures" as any).insert({
      store_id: storeId,
      image_path: filePath,
      captured_at: capturedAt,
      upload_status: "failed",
    });
    return { path: filePath, publicUrl: "", error: uploadError.message };
  }

  const { data: urlData } = supabase.storage.from("captures").getPublicUrl(filePath);

  // Insert success record
  await supabase.from("captures" as any).insert({
    store_id: storeId,
    image_path: filePath,
    captured_at: capturedAt,
    upload_status: "success",
  });

  return { path: filePath, publicUrl: urlData.publicUrl };
};
