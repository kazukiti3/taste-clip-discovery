import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface KazRoomStatusRow {
  shop_id: string;
  shop_name: string;
  seat_key: string;
  seat_name: string;
  status: string | null;
  updated_at: string | null;
  is_stale: boolean | null;
  confidence: number | null;
  changed_ratio: number | null;
  blob_ratio: number | null;
  blob_area: number | null;
}

export type KazDisplayStatus = "empty" | "occupied" | "stale";

export const KAZ_SHOP_ID = "cd27f0bf-f6fe-4025-8980-8af9b3a7dad3";

export function deriveKazStatus(row: KazRoomStatusRow | null | undefined): KazDisplayStatus {
  if (!row || !row.updated_at) return "stale";
  const ageSec = (Date.now() - new Date(row.updated_at).getTime()) / 1000;
  if (row.is_stale || ageSec > 60) return "stale";
  if (row.status === "occupied") return "occupied";
  if (row.status === "empty") return "empty";
  return "stale";
}

export const useKazRoomStatus = () => {
  return useQuery({
    queryKey: ["kaz_room_live_status"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("kaz_room_live_status")
        .select("*")
        .or("shop_name.eq.Kazの部屋,seat_key.eq.Kaz")
        .limit(1)
        .maybeSingle();
      if (error) {
        console.warn("[useKazRoomStatus]", error.message);
        return null;
      }
      return (data as KazRoomStatusRow) || null;
    },
    refetchInterval: 5000,
    refetchIntervalInBackground: false,
  });
};