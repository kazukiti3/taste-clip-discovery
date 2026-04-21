-- Screenshot uploads
CREATE TABLE public.screenshot_uploads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id uuid NOT NULL,
  uploaded_by uuid,
  image_url text NOT NULL,
  file_path text NOT NULL,
  status text NOT NULL DEFAULT 'uploading',
  detected_rows integer,
  detected_cols integer,
  error_message text,
  created_at timestamptz NOT NULL DEFAULT now(),
  processed_at timestamptz
);

ALTER TABLE public.screenshot_uploads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admin read own screenshot_uploads"
  ON public.screenshot_uploads FOR SELECT TO authenticated
  USING (shop_id = get_admin_shop_id(auth.uid()));

CREATE POLICY "admin insert own screenshot_uploads"
  ON public.screenshot_uploads FOR INSERT TO authenticated
  WITH CHECK (shop_id = get_admin_shop_id(auth.uid()));

CREATE POLICY "admin update own screenshot_uploads"
  ON public.screenshot_uploads FOR UPDATE TO authenticated
  USING (shop_id = get_admin_shop_id(auth.uid()))
  WITH CHECK (shop_id = get_admin_shop_id(auth.uid()));

CREATE POLICY "admin delete own screenshot_uploads"
  ON public.screenshot_uploads FOR DELETE TO authenticated
  USING (shop_id = get_admin_shop_id(auth.uid()));

-- Camera crops
CREATE TABLE public.screenshot_camera_crops (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  upload_id uuid NOT NULL REFERENCES public.screenshot_uploads(id) ON DELETE CASCADE,
  shop_id uuid NOT NULL,
  camera_name text,
  scene_type text NOT NULL DEFAULT 'unknown',
  is_seating_candidate boolean NOT NULL DEFAULT false,
  cropped_image_url text NOT NULL,
  cropped_image_path text NOT NULL,
  bbox_x integer NOT NULL DEFAULT 0,
  bbox_y integer NOT NULL DEFAULT 0,
  bbox_width integer NOT NULL DEFAULT 0,
  bbox_height integer NOT NULL DEFAULT 0,
  grid_row integer,
  grid_col integer,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_crops_upload ON public.screenshot_camera_crops(upload_id);
CREATE INDEX idx_crops_shop ON public.screenshot_camera_crops(shop_id);

ALTER TABLE public.screenshot_camera_crops ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admin read own crops"
  ON public.screenshot_camera_crops FOR SELECT TO authenticated
  USING (shop_id = get_admin_shop_id(auth.uid()));

CREATE POLICY "admin insert own crops"
  ON public.screenshot_camera_crops FOR INSERT TO authenticated
  WITH CHECK (shop_id = get_admin_shop_id(auth.uid()));

CREATE POLICY "admin update own crops"
  ON public.screenshot_camera_crops FOR UPDATE TO authenticated
  USING (shop_id = get_admin_shop_id(auth.uid()))
  WITH CHECK (shop_id = get_admin_shop_id(auth.uid()));

CREATE POLICY "admin delete own crops"
  ON public.screenshot_camera_crops FOR DELETE TO authenticated
  USING (shop_id = get_admin_shop_id(auth.uid()));

-- Selected camera sources
CREATE TABLE public.shop_analysis_camera_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id uuid NOT NULL,
  crop_id uuid REFERENCES public.screenshot_camera_crops(id) ON DELETE SET NULL,
  camera_name text,
  scene_type text NOT NULL DEFAULT 'unknown',
  source_image_url text NOT NULL,
  source_image_path text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_sources_shop ON public.shop_analysis_camera_sources(shop_id);

ALTER TABLE public.shop_analysis_camera_sources ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admin read own analysis sources"
  ON public.shop_analysis_camera_sources FOR SELECT TO authenticated
  USING (shop_id = get_admin_shop_id(auth.uid()));

CREATE POLICY "admin insert own analysis sources"
  ON public.shop_analysis_camera_sources FOR INSERT TO authenticated
  WITH CHECK (shop_id = get_admin_shop_id(auth.uid()));

CREATE POLICY "admin update own analysis sources"
  ON public.shop_analysis_camera_sources FOR UPDATE TO authenticated
  USING (shop_id = get_admin_shop_id(auth.uid()))
  WITH CHECK (shop_id = get_admin_shop_id(auth.uid()));

CREATE POLICY "admin delete own analysis sources"
  ON public.shop_analysis_camera_sources FOR DELETE TO authenticated
  USING (shop_id = get_admin_shop_id(auth.uid()));