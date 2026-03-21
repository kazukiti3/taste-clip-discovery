
-- Tighten the reservation update policy to only allow updates on reservations belonging to the admin's shop
DROP POLICY IF EXISTS "Shop admins can update reservations" ON public.reservations;

CREATE OR REPLACE FUNCTION public.get_admin_shop_id(_user_id uuid)
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT shop_id FROM public.shop_admins WHERE user_id = _user_id LIMIT 1
$$;

CREATE POLICY "Shop admins can update own shop reservations"
ON public.reservations FOR UPDATE
TO authenticated
USING (shop_id = public.get_admin_shop_id(auth.uid()))
WITH CHECK (shop_id = public.get_admin_shop_id(auth.uid()));
