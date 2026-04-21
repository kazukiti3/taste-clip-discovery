
-- Screenshot layout templates: one per shop (can have multiple, but only one active recommended)
CREATE TABLE public.screenshot_layout_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id uuid NOT NULL,
  name text NOT NULL DEFAULT 'Default',
  reference_image_url text,
  reference_image_path text,
  reference_width integer,
  reference_height integer,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Layout regions: rectangles drawn on the reference screenshot, in PERCENT (0-100) units
CREATE TABLE public.screenshot_layout_regions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id uuid NOT NULL REFERENCES public.screenshot_layout_templates(id) ON DELETE CASCADE,
  shop_id uuid NOT NULL,
  camera_name text NOT NULL DEFAULT 'Camera',
  x numeric NOT NULL DEFAULT 0,
  y numeric NOT NULL DEFAULT 0,
  width numeric NOT NULL DEFAULT 25,
  height numeric NOT NULL DEFAULT 25,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  -- The auto-created camera_devices_v2 row that represents this region in Mapping/Gallery
  device_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_layout_templates_shop ON public.screenshot_layout_templates(shop_id);
CREATE INDEX idx_layout_regions_template ON public.screenshot_layout_regions(template_id);
CREATE INDEX idx_layout_regions_shop ON public.screenshot_layout_regions(shop_id);

ALTER TABLE public.screenshot_layout_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.screenshot_layout_regions ENABLE ROW LEVEL SECURITY;

-- RLS: shop admins manage their own
CREATE POLICY "admin read templates" ON public.screenshot_layout_templates
  FOR SELECT TO authenticated USING (shop_id = get_admin_shop_id(auth.uid()));
CREATE POLICY "admin insert templates" ON public.screenshot_layout_templates
  FOR INSERT TO authenticated WITH CHECK (shop_id = get_admin_shop_id(auth.uid()));
CREATE POLICY "admin update templates" ON public.screenshot_layout_templates
  FOR UPDATE TO authenticated USING (shop_id = get_admin_shop_id(auth.uid()))
  WITH CHECK (shop_id = get_admin_shop_id(auth.uid()));
CREATE POLICY "admin delete templates" ON public.screenshot_layout_templates
  FOR DELETE TO authenticated USING (shop_id = get_admin_shop_id(auth.uid()));

CREATE POLICY "admin read regions" ON public.screenshot_layout_regions
  FOR SELECT TO authenticated USING (shop_id = get_admin_shop_id(auth.uid()));
CREATE POLICY "admin insert regions" ON public.screenshot_layout_regions
  FOR INSERT TO authenticated WITH CHECK (shop_id = get_admin_shop_id(auth.uid()));
CREATE POLICY "admin update regions" ON public.screenshot_layout_regions
  FOR UPDATE TO authenticated USING (shop_id = get_admin_shop_id(auth.uid()))
  WITH CHECK (shop_id = get_admin_shop_id(auth.uid()));
CREATE POLICY "admin delete regions" ON public.screenshot_layout_regions
  FOR DELETE TO authenticated USING (shop_id = get_admin_shop_id(auth.uid()));

-- Trigger to keep updated_at fresh
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;

CREATE TRIGGER trg_layout_templates_updated
  BEFORE UPDATE ON public.screenshot_layout_templates
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TRIGGER trg_layout_regions_updated
  BEFORE UPDATE ON public.screenshot_layout_regions
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
