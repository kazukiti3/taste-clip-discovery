-- TEMPORARY: Allow anyone to update shop image_url for mass thumbnail production
-- TODO: Tighten this policy to admin-only after initial thumbnail setup is complete
CREATE POLICY "temporary public update shop image_url"
ON public.shops
FOR UPDATE
TO anon
USING (true)
WITH CHECK (true);