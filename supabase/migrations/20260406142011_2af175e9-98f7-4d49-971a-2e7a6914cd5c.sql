
-- 1. Create shop_settings table for editor password
CREATE TABLE public.shop_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id uuid NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  setting_key text NOT NULL,
  setting_value text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(shop_id, setting_key)
);

ALTER TABLE public.shop_settings ENABLE ROW LEVEL SECURITY;

-- Only shop admins can read/write their own shop settings
CREATE POLICY "Shop admins can read own settings"
ON public.shop_settings FOR SELECT TO authenticated
USING (shop_id = get_admin_shop_id(auth.uid()));

CREATE POLICY "Shop admins can insert own settings"
ON public.shop_settings FOR INSERT TO authenticated
WITH CHECK (shop_id = get_admin_shop_id(auth.uid()));

CREATE POLICY "Shop admins can update own settings"
ON public.shop_settings FOR UPDATE TO authenticated
USING (shop_id = get_admin_shop_id(auth.uid()))
WITH CHECK (shop_id = get_admin_shop_id(auth.uid()));

CREATE POLICY "Shop admins can delete own settings"
ON public.shop_settings FOR DELETE TO authenticated
USING (shop_id = get_admin_shop_id(auth.uid()));

-- 2. Add INSERT/DELETE policies for seats table (shop admins only)
CREATE POLICY "Shop admins can insert own shop seats"
ON public.seats FOR INSERT TO authenticated
WITH CHECK (shop_id = get_admin_shop_id(auth.uid()));

CREATE POLICY "Shop admins can delete own shop seats"
ON public.seats FOR DELETE TO authenticated
USING (shop_id = get_admin_shop_id(auth.uid()));

-- 3. Create a verify_editor_password function (security definer)
CREATE OR REPLACE FUNCTION public.verify_editor_password(_shop_id uuid, _password text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.shop_settings
    WHERE shop_id = _shop_id
      AND setting_key = 'editor_password'
      AND setting_value = _password
  )
$$;
