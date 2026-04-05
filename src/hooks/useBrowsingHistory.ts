import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface BrowsingHistoryItem {
  id: string;
  user_id: string;
  shop_id: string;
  viewed_at: string;
  shop?: {
    id: string;
    name: string;
    image_url: string | null;
    area: string | null;
    rating: number | null;
    price_display: string | null;
  };
}

export function useBrowsingHistory(userId: string | undefined) {
  const queryClient = useQueryClient();

  const { data: history = [], isLoading } = useQuery({
    queryKey: ["browsing_history", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("browsing_history" as any)
        .select("*")
        .eq("user_id", userId!)
        .order("viewed_at", { ascending: false })
        .limit(30);
      if (error) throw error;

      const items = data as unknown as BrowsingHistoryItem[];
      if (items.length === 0) return [];

      const shopIds = [...new Set(items.map(i => i.shop_id))];
      const { data: shops } = await supabase
        .from("shops")
        .select("id, name, image_url, area, rating, price_display")
        .in("id", shopIds);

      return items.map(item => ({
        ...item,
        shop: (shops as any[])?.find(s => s.id === item.shop_id),
      }));
    },
  });

  const addView = useMutation({
    mutationFn: async (shopId: string) => {
      if (!userId) return;
      const { error } = await supabase
        .from("browsing_history" as any)
        .insert({ user_id: userId, shop_id: shopId } as any);
      if (error && !error.message.includes("duplicate")) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["browsing_history", userId] });
    },
  });

  return { history, isLoading, addView };
}
