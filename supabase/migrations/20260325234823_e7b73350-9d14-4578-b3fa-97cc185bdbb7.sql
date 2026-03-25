
ALTER TABLE public.shops
  ADD COLUMN IF NOT EXISTS has_private_room boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_family_friendly boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_couple_friendly boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS has_power_outlets boolean DEFAULT false;
