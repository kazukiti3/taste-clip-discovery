
-- Split the single counter seat into 6 individual counter seats
-- First insert the new individual counter seats
INSERT INTO public.seats (shop_id, seat_name, seat_type, capacity, x, y, width, height, is_active, display_order)
VALUES
  ('8ee7f07e-4ac5-4e36-ba9b-c36f587240e3', 'カウンター1', 'counter', 1, 120, 500, 60, 50, true, 7),
  ('8ee7f07e-4ac5-4e36-ba9b-c36f587240e3', 'カウンター2', 'counter', 1, 185, 500, 60, 50, true, 8),
  ('8ee7f07e-4ac5-4e36-ba9b-c36f587240e3', 'カウンター3', 'counter', 1, 250, 500, 60, 50, true, 9),
  ('8ee7f07e-4ac5-4e36-ba9b-c36f587240e3', 'カウンター4', 'counter', 1, 315, 500, 60, 50, true, 10),
  ('8ee7f07e-4ac5-4e36-ba9b-c36f587240e3', 'カウンター5', 'counter', 1, 380, 500, 60, 50, true, 11),
  ('8ee7f07e-4ac5-4e36-ba9b-c36f587240e3', 'カウンター6', 'counter', 1, 445, 500, 60, 50, true, 12);

-- Deactivate the old combined counter seat
UPDATE public.seats SET is_active = false WHERE id = 'c6b6b3af-e24b-484b-8ab4-65027f711568';

-- Allow admins to insert seats (for future use)
-- Allow admins to update seats
CREATE POLICY "Shop admins can update own shop seats"
ON public.seats
FOR UPDATE
TO authenticated
USING (shop_id = (SELECT shop_id FROM public.shop_admins WHERE user_id = auth.uid() LIMIT 1))
WITH CHECK (shop_id = (SELECT shop_id FROM public.shop_admins WHERE user_id = auth.uid() LIMIT 1));
