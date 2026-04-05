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
    retry: 2,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId!)
        .single();
      if (error) {
        console.error("Profile fetch error:", error);
        throw error;
      }
      return data as Profile;
    },
  });

  const updateProfile = useMutation({
    mutationFn: async (updates: { display_name?: string }) => {
      const { error } = await supabase
        .from("profiles")
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq("id", userId!);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile", userId] });
    },
  });

  const upgradeWithCode = useMutation({
    mutationFn: async (code: string) => {
      const { data, error } = await supabase.rpc("upgrade_with_invite_code", {
        _user_id: userId!,
        _code: code.trim().toUpperCase(),
      });
      if (error) throw error;
      const result = data as string;
      if (result.startsWith("error:")) {
        const errorType = result.replace("error:", "");
        const messages: Record<string, string> = {
          profile_not_found: "プロフィールが見つかりません",
          already_contributor: "すでにコントリビューターです",
          invalid_code: "招待コードが無効です。コードを確認してください。",
        };
        throw new Error(messages[errorType] || "不明なエラーが発生しました");
      }
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile", userId] });
    },
  });

  const isContributor = profile?.role === "contributor" || profile?.role === "admin";
  const isAdmin = profile?.role === "admin";

  return { profile, isLoading, error, updateProfile, upgradeWithCode, isContributor, isAdmin };
}
