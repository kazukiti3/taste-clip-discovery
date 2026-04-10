-- Allow anonymous users to insert overview info submissions
CREATE POLICY "public insert overview submissions"
ON public.shop_edit_submissions
FOR INSERT
TO anon
WITH CHECK (true);

-- Allow public to read submissions for aggregation
CREATE POLICY "public read submissions for aggregation"
ON public.shop_edit_submissions
FOR SELECT
TO anon
USING (true);