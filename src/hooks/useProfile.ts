import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface Profile {
  id: string;
  email: string | null;
  display_name: string | null;
  role: string;
  invite_code_used: string | null;
  created_at: string;
  updated_at: string;
}

export function useProfile(userId: string | undefined) {
  const queryClient = useQueryClient();

  const { data: profile, isLoading, error } = useQuery({
    queryKey: ["profile", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles" as any)
        .select("*")
        .eq("id", userId!)
        .single();
      if (error) throw error;
      return data as unknown as Profile;
    },
  });

  const updateProfile = useMutation({
    mutationFn: async (updates: { display_name?: string }) => {
      const { error } = await supabase
        .from("profiles" as any)
        .update({ ...updates, updated_at: new Date().toISOString() } as any)
        .eq("id", userId!);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile", userId] });
    },
  });

  const isContributor = profile?.role === "contributor" || profile?.role === "admin";
  const isAdmin = profile?.role === "admin";

  return { profile, isLoading, error, updateProfile, isContributor, isAdmin };
}
