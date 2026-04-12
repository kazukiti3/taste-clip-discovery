import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface ShopRow {
  id: string;
  name: string;
  area: string | null;
  sub_area: string | null;
  rating: number | null;
  price_display: string | null;
  image_url: string | null;
  video_url: string | null;
  description: string | null;
  open_time: string | null;
  close_time: string | null;
  last_order_time: string | null;
  phone: string | null;
  total_seats: number | null;
  average_budget_min: number | null;
  average_budget_max: number | null;
  categories: string[] | null;
  genre: string | null;
  is_active: boolean | null;
  has_private_room: boolean | null;
  is_family_friendly: boolean | null;
  is_couple_friendly: boolean | null;
  has_power_outlets: boolean | null;
  staff_count: number | null;
  created_at: string | null;
}

export const useShops = () => {
  return useQuery({
    queryKey: ["shops"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("shops")
        .select("*")
        .eq("is_active", true)
        .order("name");

      if (error) throw error;
      return data as unknown as ShopRow[];
    },
  });
};
