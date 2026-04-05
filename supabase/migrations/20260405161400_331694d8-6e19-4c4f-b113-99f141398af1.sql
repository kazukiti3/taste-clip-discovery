ALTER TABLE public.camera_captures
  ADD COLUMN IF NOT EXISTS vision_status text DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS vision_has_person boolean,
  ADD COLUMN IF NOT EXISTS vision_person_count integer,
  ADD COLUMN IF NOT EXISTS vision_result_json jsonb,
  ADD COLUMN IF NOT EXISTS vision_analyzed_at timestamptz,
  ADD COLUMN IF NOT EXISTS vision_error_message text;