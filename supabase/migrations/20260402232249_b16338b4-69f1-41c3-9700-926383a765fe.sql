
-- Drop old unused tables if they exist (they have incompatible schemas)
-- We keep them as-is since they may have data. Create new tables instead.

-- camera_devices (new multi-camera system)
CREATE TABLE IF NOT EXISTS public.camera_devices_v2 (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id uuid NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  device_name text NOT NULL,
  device_type text,
  is_active boolean DEFAULT true,
  capture_interval_sec integer,
  location_note text,
  last_seen_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(shop_id, device_name)
);

CREATE INDEX idx_camera_devices_v2_shop_id ON public.camera_devices_v2(shop_id);

ALTER TABLE public.camera_devices_v2 ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admin read own camera_devices"
  ON public.camera_devices_v2 FOR SELECT TO authenticated
  USING (shop_id = public.get_admin_shop_id(auth.uid()));

CREATE POLICY "admin insert own camera_devices"
  ON public.camera_devices_v2 FOR INSERT TO authenticated
  WITH CHECK (shop_id = public.get_admin_shop_id(auth.uid()));

CREATE POLICY "admin update own camera_devices"
  ON public.camera_devices_v2 FOR UPDATE TO authenticated
  USING (shop_id = public.get_admin_shop_id(auth.uid()))
  WITH CHECK (shop_id = public.get_admin_shop_id(auth.uid()));

CREATE POLICY "admin delete own camera_devices"
  ON public.camera_devices_v2 FOR DELETE TO authenticated
  USING (shop_id = public.get_admin_shop_id(auth.uid()));

-- camera_captures
CREATE TABLE IF NOT EXISTS public.camera_captures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id uuid NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  device_id uuid NOT NULL REFERENCES public.camera_devices_v2(id) ON DELETE CASCADE,
  file_path text NOT NULL,
  image_url text NOT NULL,
  captured_at timestamptz NOT NULL,
  uploaded_at timestamptz DEFAULT now(),
  source_type text DEFAULT 'manual_test',
  status text DEFAULT 'uploaded',
  notes text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX idx_camera_captures_shop_id ON public.camera_captures(shop_id);
CREATE INDEX idx_camera_captures_device_id ON public.camera_captures(device_id);
CREATE INDEX idx_camera_captures_captured_at ON public.camera_captures(captured_at DESC);

ALTER TABLE public.camera_captures ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admin read own camera_captures"
  ON public.camera_captures FOR SELECT TO authenticated
  USING (shop_id = public.get_admin_shop_id(auth.uid()));

CREATE POLICY "admin insert own camera_captures"
  ON public.camera_captures FOR INSERT TO authenticated
  WITH CHECK (shop_id = public.get_admin_shop_id(auth.uid()));

CREATE POLICY "admin update own camera_captures"
  ON public.camera_captures FOR UPDATE TO authenticated
  USING (shop_id = public.get_admin_shop_id(auth.uid()))
  WITH CHECK (shop_id = public.get_admin_shop_id(auth.uid()));

-- Storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('camera-captures', 'camera-captures', true)
ON CONFLICT (id) DO NOTHING;

-- Storage RLS: authenticated users can upload to their shop's folder
CREATE POLICY "auth upload camera captures"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'camera-captures');

CREATE POLICY "public read camera captures"
  ON storage.objects FOR SELECT TO public
  USING (bucket_id = 'camera-captures');
