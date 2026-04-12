import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface ShopCoupon {
  id: string;
  shop_id: string;
  title: string;
  description: string | null;
  discount_type: string;
  discount_value: number;
  valid_from: string;
  valid_until: string;
  max_uses: number;
  used_count: number;
  is_auto: boolean;
  is_active: boolean;
  created_at: string;
}

export const useShopCoupons = (shopId: string | undefined) => {
  return useQuery({
    queryKey: ["shop_coupons", shopId],
    queryFn: async () => {
      if (!shopId) return [];
      const today = new Date().toISOString().slice(0, 10);
      const { data, error } = await supabase
        .from("shop_coupons")
        .select("*")
        .eq("shop_id", shopId)
        .eq("is_active", true)
        .gte("valid_until", today)
        .lte("valid_from", today)
        .order("is_auto", { ascending: false })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data || []) as unknown as ShopCoupon[];
    },
    enabled: !!shopId,
  });
};
