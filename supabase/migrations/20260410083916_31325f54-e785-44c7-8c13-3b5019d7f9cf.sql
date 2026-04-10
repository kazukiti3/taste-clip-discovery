
ALTER TABLE public.shop_edit_submissions
  ADD COLUMN IF NOT EXISTS seat_count integer,
  ADD COLUMN IF NOT EXISTS has_credit_card boolean,
  ADD COLUMN IF NOT EXISTS spoken_languages text[],
  ADD COLUMN IF NOT EXISTS selected_categories text[];
