
ALTER TABLE public.reviews ADD COLUMN photo_url text DEFAULT NULL;

CREATE POLICY "public delete reviews"
ON public.reviews
FOR DELETE
TO public
USING (true);
