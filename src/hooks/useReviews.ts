import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface Review {
  id: string;
  shop_id: string;
  reviewer_name: string;
  rating: number;
  comment: string;
  photo_url: string | null;
  created_at: string;
}

export function useReviews(shopId: string | undefined) {
  return useQuery({
    queryKey: ["reviews", shopId],
    queryFn: async () => {
      if (!shopId) return [];
      const { data, error } = await supabase
        .from("reviews" as any)
        .select("*")
        .eq("shop_id", shopId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data || []) as unknown as Review[];
    },
    enabled: !!shopId,
  });
}

export function useAddReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (review: { shop_id: string; reviewer_name: string; rating: number; comment: string; photo_url?: string | null }) => {
      const { data, error } = await supabase
        .from("reviews" as any)
        .insert(review as any)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["reviews", variables.shop_id] });
    },
  });
}

export function useDeleteReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, shop_id }: { id: string; shop_id: string }) => {
      const { error } = await supabase
        .from("reviews" as any)
        .delete()
        .eq("id", id);
      if (error) throw error;
      return { id, shop_id };
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["reviews", variables.shop_id] });
    },
  });
}
