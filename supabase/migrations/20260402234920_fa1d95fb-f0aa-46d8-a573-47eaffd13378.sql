ALTER TABLE public.camera_devices_v2
  ADD COLUMN IF NOT EXISTS installation_id text UNIQUE,
  ADD COLUMN IF NOT EXISTS user_agent text,
  ADD COLUMN IF NOT EXISTS platform_label text,
  ADD COLUMN IF NOT EXISTS last_known_media_device_id text;

-- Ensure unique constraint on (shop_id, device_name) if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'camera_devices_v2_shop_id_device_name_key'
  ) THEN
    ALTER TABLE public.camera_devices_v2 ADD CONSTRAINT camera_devices_v2_shop_id_device_name_key UNIQUE (shop_id, device_name);
  END IF;
END $$;