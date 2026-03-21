
-- Add user_id column to shop_admins to link with Supabase Auth
ALTER TABLE public.shop_admins
ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- Add unique constraint on user_id
ALTER TABLE public.shop_admins
ADD CONSTRAINT shop_admins_user_id_unique UNIQUE (user_id);

-- Enable RLS on shop_admins (already exists but ensure)
ALTER TABLE public.shop_admins ENABLE ROW LEVEL SECURITY;

-- Policy: authenticated users can read their own shop_admin record
CREATE POLICY "Users can read own shop_admin"
ON public.shop_admins FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- Allow UPDATE on reservations for authenticated users (for status changes)
CREATE POLICY "Shop admins can update reservations"
ON public.reservations FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);
