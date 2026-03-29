import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export function useFavorites(userId: string | undefined) {
  const queryClient = useQueryClient();

  const { data: favoriteShopIds = [], isLoading } = useQuery({
    queryKey: ["favorites", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("favorites")
        .select("shop_id")
        .eq("user_id", userId!);
      if (error) throw error;
      return data.map((f) => f.shop_id);
    },
  });

  const { data: favoriteShops = [] } = useQuery({
    queryKey: ["favorite-shops", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data: favs, error: fErr } = await supabase
        .from("favorites")
        .select("shop_id, created_at")
        .eq("user_id", userId!)
        .order("created_at", { ascending: false });
      if (fErr) throw fErr;
      if (!favs.length) return [];

      const shopIds = favs.map((f) => f.shop_id);
      const { data: shops, error: sErr } = await supabase
        .from("shops")
        .select("*")
        .in("id", shopIds)
        .eq("is_active", true);
      if (sErr) throw sErr;

      // Preserve order from favorites
      return shopIds
        .map((id) => shops?.find((s) => s.id === id))
        .filter(Boolean) as typeof shops;
    },
  });

  const isFavorited = (shopId: string) => favoriteShopIds.includes(shopId);

  const toggleFavorite = useMutation({
    mutationFn: async (shopId: string) => {
      if (!userId) throw new Error("Not logged in");
      if (isFavorited(shopId)) {
        const { error } = await supabase
          .from("favorites")
          .delete()
          .eq("user_id", userId)
          .eq("shop_id", shopId);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("favorites")
          .insert({ user_id: userId, shop_id: shopId });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites", userId] });
      queryClient.invalidateQueries({ queryKey: ["favorite-shops", userId] });
    },
  });

  return { favoriteShopIds, favoriteShops, isFavorited, toggleFavorite, isLoading };
}
