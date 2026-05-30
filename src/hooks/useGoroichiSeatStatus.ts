import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface GoroichiSeatRow {
  seat_id: string;
  seat_label: string | null;
  status: string | null;
  is_occupied: boolean | null;
  confidence: number | null;
  updated_at: string | null;
  camera_id: string | null;
  store_id: string;
  shop_id: string;
}

export const GOROICHI_STORE_ID = "goroichi_hcm";
export const GOROICHI_SHOP_ID = "b0a31bcb-9812-41ac-a742-df488811e890";
export const GOROICHI_SEAT_ORDER = ["C01", "C02", "C03", "T01", "T02"];

export const useGoroichiSeatStatus = () => {
  return useQuery({
    queryKey: ["seat_status", GOROICHI_STORE_ID],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("seat_status")
        .select("seat_id, seat_label, status, is_occupied, confidence, updated_at, camera_id, store_id, shop_id")
        .eq("store_id", GOROICHI_STORE_ID)
        .in("seat_id", GOROICHI_SEAT_ORDER)
        .order("seat_id", { ascending: true });
      if (error) {
        console.warn("[useGoroichiSeatStatus]", error.message);
        return [] as GoroichiSeatRow[];
      }
      return (data ?? []) as GoroichiSeatRow[];
    },
    refetchInterval: 5000,
    refetchIntervalInBackground: false,
  });
};
