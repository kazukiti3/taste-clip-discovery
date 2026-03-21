
-- Add source column to reservations
ALTER TABLE public.reservations ADD COLUMN IF NOT EXISTS source text NOT NULL DEFAULT 'online';

-- Allow admins to insert walk-in reservations
CREATE POLICY "Shop admins can insert walk-in reservations"
ON public.reservations
FOR INSERT
TO authenticated
WITH CHECK (shop_id = get_admin_shop_id(auth.uid()));
