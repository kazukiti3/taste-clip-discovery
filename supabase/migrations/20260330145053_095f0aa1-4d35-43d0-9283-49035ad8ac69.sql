
-- Create captures table
CREATE TABLE public.captures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id text NOT NULL,
  image_path text NOT NULL,
  captured_at timestamptz NOT NULL,
  upload_status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Create indexes
CREATE INDEX idx_captures_store_id ON public.captures (store_id);
CREATE INDEX idx_captures_captured_at ON public.captures (captured_at DESC);
CREATE INDEX idx_captures_store_captured ON public.captures (store_id, captured_at DESC);

-- Enable RLS
ALTER TABLE public.captures ENABLE ROW LEVEL SECURITY;

-- Public insert (for MVP - device uploads without auth)
CREATE POLICY "public insert captures" ON public.captures FOR INSERT TO public WITH CHECK (true);
-- Public read
CREATE POLICY "public read captures" ON public.captures FOR SELECT TO public USING (true);

-- Create capture_devices table (future-friendly)
CREATE TABLE public.capture_devices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id text NOT NULL,
  device_name text NOT NULL,
  device_type text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.capture_devices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read capture_devices" ON public.capture_devices FOR SELECT TO public USING (true);
CREATE POLICY "public insert capture_devices" ON public.capture_devices FOR INSERT TO public WITH CHECK (true);

-- Create storage bucket for captures
INSERT INTO storage.buckets (id, name, public) VALUES ('captures', 'captures', true);

-- Storage RLS: allow public uploads and reads
CREATE POLICY "public upload captures" ON storage.objects FOR INSERT TO public WITH CHECK (bucket_id = 'captures');
CREATE POLICY "public read captures" ON storage.objects FOR SELECT TO public USING (bucket_id = 'captures');
