
CREATE TABLE public.shop_coupons (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  shop_id uuid NOT NULL,
  title text NOT NULL,
  description text,
  discount_type text NOT NULL DEFAULT 'percent',
  discount_value numeric NOT NULL DEFAULT 0,
  valid_from date NOT NULL DEFAULT CURRENT_DATE,
  valid_until date NOT NULL DEFAULT (CURRENT_DATE + 7),
  max_uses integer NOT NULL DEFAULT 50,
  used_count integer NOT NULL DEFAULT 0,
  is_auto boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.shop_coupons ENABLE ROW LEVEL SECURITY;

-- Anyone can read active coupons
CREATE POLICY "public read active coupons"
ON public.shop_coupons
FOR SELECT
USING (true);

-- Shop admins can insert coupons for their shop
CREATE POLICY "admin insert own coupons"
ON public.shop_coupons
FOR INSERT
TO authenticated
WITH CHECK (shop_id = get_admin_shop_id(auth.uid()));

-- Shop admins can update their own shop's coupons
CREATE POLICY "admin update own coupons"
ON public.shop_coupons
FOR UPDATE
TO authenticated
USING (shop_id = get_admin_shop_id(auth.uid()))
WITH CHECK (shop_id = get_admin_shop_id(auth.uid()));

-- Shop admins can delete their own shop's coupons
CREATE POLICY "admin delete own coupons"
ON public.shop_coupons
FOR DELETE
TO authenticated
USING (shop_id = get_admin_shop_id(auth.uid()));

CREATE INDEX idx_shop_coupons_shop_id ON public.shop_coupons(shop_id);
CREATE INDEX idx_shop_coupons_active ON public.shop_coupons(is_active, valid_until);
