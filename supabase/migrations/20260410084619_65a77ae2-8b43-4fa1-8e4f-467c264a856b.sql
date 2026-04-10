
CREATE POLICY "public insert shops"
ON public.shops
FOR INSERT
TO public
WITH CHECK (true);
