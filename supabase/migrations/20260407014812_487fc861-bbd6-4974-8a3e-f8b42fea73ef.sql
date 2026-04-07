CREATE POLICY "Shop admins can update own shop"
ON public.shops
FOR UPDATE
TO authenticated
USING (id = get_admin_shop_id(auth.uid()))
WITH CHECK (id = get_admin_shop_id(auth.uid()));