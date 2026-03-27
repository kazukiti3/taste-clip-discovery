
CREATE TABLE public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id uuid REFERENCES public.shops(id) ON DELETE CASCADE NOT NULL,
  reviewer_name text NOT NULL DEFAULT '匿名',
  rating integer NOT NULL DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  comment text NOT NULL DEFAULT '',
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public read reviews" ON public.reviews
  FOR SELECT TO public USING (true);

CREATE POLICY "public insert reviews" ON public.reviews
  FOR INSERT TO public WITH CHECK (true);

CREATE INDEX idx_reviews_shop_id ON public.reviews(shop_id);
