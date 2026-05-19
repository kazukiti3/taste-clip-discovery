import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface ShopPhoto {
  id: string;
  shop_id: string;
  image_url: string;
  file_path: string;
  uploader_name: string;
  created_at: string;
}

export const useShopPhotos = (shopId?: string) => {
  return useQuery({
    queryKey: ["shop_photos", shopId],
    queryFn: async () => {
      if (!shopId) return [];
      const { data, error } = await supabase
        .from("shop_photos")
        .select("*")
        .eq("shop_id", shopId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as ShopPhoto[];
    },
    enabled: !!shopId,
  });
};

export const useAddShopPhoto = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ shopId, file }: { shopId: string; file: File }) => {
      const ext = file.name.split(".").pop() || "jpg";
      const rand = Math.random().toString(36).slice(2, 8);
      const filePath = `${shopId}/${Date.now()}-${rand}.${ext}`;

      const { error: uploadErr } = await supabase.storage
        .from("shop-photos")
        .upload(filePath, file, {
          contentType: file.type,
          upsert: false,
          cacheControl: "31536000",
        });
      if (uploadErr) throw uploadErr;

      const { data: urlData } = supabase.storage
        .from("shop-photos")
        .getPublicUrl(filePath);

      const { error: insertErr } = await supabase
        .from("shop_photos")
        .insert({ shop_id: shopId, image_url: urlData.publicUrl, file_path: filePath } as any);
      if (insertErr) throw insertErr;

      return urlData.publicUrl;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["shop_photos", vars.shopId] });
    },
  });
};
