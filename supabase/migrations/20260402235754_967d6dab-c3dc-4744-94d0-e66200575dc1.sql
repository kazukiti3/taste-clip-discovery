INSERT INTO public.camera_devices_v2 (shop_id, device_name, device_type, is_active)
VALUES
  ('b0a31bcb-9812-41ac-a742-df488811e890', 'goroichi-iphone', 'iphone', true),
  ('b0a31bcb-9812-41ac-a742-df488811e890', 'goroichi-android', 'android', true)
ON CONFLICT (shop_id, device_name) DO NOTHING;