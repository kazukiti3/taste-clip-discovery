import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface CameraDevice {
  id: string;
  shop_id: string;
  device_name: string;
  device_type: string | null;
  is_active: boolean;
  capture_interval_sec: number | null;
  location_note: string | null;
  last_seen_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CameraCapture {
  id: string;
  shop_id: string;
  device_id: string;
  file_path: string;
  image_url: string;
  captured_at: string;
  uploaded_at: string;
  source_type: string;
  status: string;
  notes: string | null;
  created_at: string;
}

export const useCameraDevices = (shopIdInput: string | null) => {
  const shopId = shopIdInput && shopIdInput.trim() !== "" ? shopIdInput : null;
  const queryClient = useQueryClient();

  const devicesQuery = useQuery({
    queryKey: ["camera-devices", shopId],
    queryFn: async () => {
      if (!shopId) return [];
      const { data, error } = await supabase
        .from("camera_devices_v2" as any)
        .select("*")
        .eq("shop_id", shopId)
        .order("created_at");
      if (error) throw error;
      return (data || []) as unknown as CameraDevice[];
    },
    enabled: !!shopId,
  });

  const addDevice = useMutation({
    mutationFn: async (device: {
      shop_id: string;
      device_name: string;
      device_type?: string;
      location_note?: string;
      capture_interval_sec?: number;
    }) => {
      const { data, error } = await supabase
        .from("camera_devices_v2" as any)
        .insert(device)
        .select()
        .single();
      if (error) throw error;
      return data as unknown as CameraDevice;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["camera-devices", shopId] }),
  });

  const updateDevice = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<CameraDevice> & { id: string }) => {
      const { error } = await supabase
        .from("camera_devices_v2" as any)
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["camera-devices", shopId] }),
  });

  const deleteDevice = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("camera_devices_v2" as any)
        .delete()
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["camera-devices", shopId] }),
  });

  return {
    devices: devicesQuery.data || [],
    isLoading: devicesQuery.isLoading,
    addDevice,
    updateDevice,
    deleteDevice,
    refetch: devicesQuery.refetch,
  };
};

export const useCameraCaptures = (shopIdInput: string | null, deviceId: string | null) => {
  const shopId = shopIdInput && shopIdInput.trim() !== "" ? shopIdInput : null;
  const queryClient = useQueryClient();

  const capturesQuery = useQuery({
    queryKey: ["camera-captures", shopId, deviceId],
    queryFn: async () => {
      if (!shopId) return [];
      let query = supabase
        .from("camera_captures" as any)
        .select("*")
        .eq("shop_id", shopId)
        .order("captured_at", { ascending: false })
        .limit(50);
      if (deviceId) query = query.eq("device_id", deviceId);
      const { data, error } = await query;
      if (error) throw error;
      return (data || []) as unknown as CameraCapture[];
    },
    enabled: !!shopId,
  });

  const insertCapture = useMutation({
    mutationFn: async (capture: {
      shop_id: string;
      device_id: string;
      file_path: string;
      image_url: string;
      captured_at: string;
      source_type?: string;
      status?: string;
    }) => {
      const { data, error } = await supabase
        .from("camera_captures" as any)
        .insert(capture)
        .select()
        .single();
      if (error) throw error;
      // Update device last_seen_at
      await supabase
        .from("camera_devices_v2" as any)
        .update({ last_seen_at: new Date().toISOString() })
        .eq("id", capture.device_id);
      return data as unknown as CameraCapture;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["camera-captures", shopId] });
      queryClient.invalidateQueries({ queryKey: ["camera-devices", shopId] });
    },
  });

  return {
    captures: capturesQuery.data || [],
    isLoading: capturesQuery.isLoading,
    insertCapture,
    refetch: capturesQuery.refetch,
  };
};
