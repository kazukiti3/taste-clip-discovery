import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface ShopEditSubmission {
  id: string;
  shop_id: string;
  submitted_by: string;
  budget_min: number | null;
  budget_max: number | null;
  genre: string | null;
  recommended_dishes: string | null;
  notes: string | null;
  appetizer_score: number | null;
  main_score: number | null;
  dessert_score: number | null;
  drink_score: number | null;
  atmosphere_score: number | null;
  service_score: number | null;
  total_satisfaction_score: number | null;
  status: string;
  created_at: string;
  reviewed_at: string | null;
  reviewed_by: string | null;
}

export function useMySubmissions(userId: string | undefined) {
  return useQuery({
    queryKey: ["my_submissions", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("shop_edit_submissions" as any)
        .select("*")
        .eq("submitted_by", userId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as ShopEditSubmission[];
    },
  });
}

export function useAllSubmissions(isAdmin: boolean) {
  return useQuery({
    queryKey: ["all_submissions"],
    enabled: isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("shop_edit_submissions" as any)
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as ShopEditSubmission[];
    },
  });
}

export function useCreateSubmission() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (submission: Omit<ShopEditSubmission, "id" | "status" | "created_at" | "reviewed_at" | "reviewed_by">) => {
      const { data, error } = await supabase
        .from("shop_edit_submissions" as any)
        .insert(submission as any)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my_submissions"] });
      queryClient.invalidateQueries({ queryKey: ["all_submissions"] });
    },
  });
}

export function useUpdateSubmissionStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status, reviewerId }: { id: string; status: string; reviewerId: string }) => {
      const { error } = await supabase
        .from("shop_edit_submissions" as any)
        .update({
          status,
          reviewed_at: new Date().toISOString(),
          reviewed_by: reviewerId,
        } as any)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all_submissions"] });
      queryClient.invalidateQueries({ queryKey: ["my_submissions"] });
    },
  });
}
