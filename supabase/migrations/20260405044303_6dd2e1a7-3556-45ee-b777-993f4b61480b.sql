
-- Create table for user-uploaded restaurant photos
CREATE TABLE public.shop_photos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  file_path TEXT NOT NULL,
  uploader_name TEXT NOT NULL DEFAULT '匿名',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.shop_photos ENABLE ROW LEVEL SECURITY;

-- Anyone can view photos
CREATE POLICY "public read shop_photos" ON public.shop_photos
  FOR SELECT TO public USING (true);

-- Anyone can upload photos
CREATE POLICY "public insert shop_photos" ON public.shop_photos
  FOR INSERT TO public WITH CHECK (true);

-- Create storage bucket for shop photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('shop-photos', 'shop-photos', true)
ON CONFLICT (id) DO NOTHING;

-- Allow public read on shop-photos bucket
CREATE POLICY "public read shop-photos" ON storage.objects
  FOR SELECT TO public USING (bucket_id = 'shop-photos');

-- Allow public upload to shop-photos bucket  
CREATE POLICY "public insert shop-photos" ON storage.objects
  FOR INSERT TO public WITH CHECK (bucket_id = 'shop-photos');
