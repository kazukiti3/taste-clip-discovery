
-- Add occupancy status columns to seats table
ALTER TABLE public.seats
ADD COLUMN IF NOT EXISTS current_status text NOT NULL DEFAULT 'unknown',
ADD COLUMN IF NOT EXISTS status_source text NOT NULL DEFAULT 'ai',
ADD COLUMN IF NOT EXISTS ai_suggested_status text DEFAULT 'unknown',
ADD COLUMN IF NOT EXISTS last_ai_update_at timestamptz,
ADD COLUMN IF NOT EXISTS last_manual_update_at timestamptz,
ADD COLUMN IF NOT EXISTS manual_lock_until timestamptz;

-- Camera-to-seat mapping rectangles
CREATE TABLE public.camera_seat_mappings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  camera_id uuid NOT NULL REFERENCES public.camera_devices_v2(id) ON DELETE CASCADE,
  seat_id uuid NOT NULL REFERENCES public.seats(id) ON DELETE CASCADE,
  shop_id uuid NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  x numeric NOT NULL DEFAULT 0,
  y numeric NOT NULL DEFAULT 0,
  width numeric NOT NULL DEFAULT 100,
  height numeric NOT NULL DEFAULT 100,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(camera_id, seat_id)
);

ALTER TABLE public.camera_seat_mappings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admin read own mappings" ON public.camera_seat_mappings
  FOR SELECT TO authenticated
  USING (shop_id = get_admin_shop_id(auth.uid()));

CREATE POLICY "admin insert own mappings" ON public.camera_seat_mappings
  FOR INSERT TO authenticated
  WITH CHECK (shop_id = get_admin_shop_id(auth.uid()));

CREATE POLICY "admin update own mappings" ON public.camera_seat_mappings
  FOR UPDATE TO authenticated
  USING (shop_id = get_admin_shop_id(auth.uid()))
  WITH CHECK (shop_id = get_admin_shop_id(auth.uid()));

CREATE POLICY "admin delete own mappings" ON public.camera_seat_mappings
  FOR DELETE TO authenticated
  USING (shop_id = get_admin_shop_id(auth.uid()));

-- Detection history for smoothing
CREATE TABLE public.seat_detection_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seat_id uuid NOT NULL REFERENCES public.seats(id) ON DELETE CASCADE,
  shop_id uuid NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  camera_capture_id uuid REFERENCES public.camera_captures(id) ON DELETE SET NULL,
  detected boolean NOT NULL DEFAULT false,
  confidence numeric,
  detected_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.seat_detection_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admin read own detection_history" ON public.seat_detection_history
  FOR SELECT TO authenticated
  USING (shop_id = get_admin_shop_id(auth.uid()));

CREATE POLICY "admin insert own detection_history" ON public.seat_detection_history
  FOR INSERT TO authenticated
  WITH CHECK (shop_id = get_admin_shop_id(auth.uid()));

-- Service role inserts from edge function need no policy (uses service role key)

-- Index for fast smoothing queries
CREATE INDEX idx_seat_detection_history_seat_recent
  ON public.seat_detection_history(seat_id, detected_at DESC);

-- Function to update seat status with smoothing logic
CREATE OR REPLACE FUNCTION public.update_seat_occupancy(
  _seat_id uuid,
  _detected boolean,
  _confidence numeric,
  _shop_id uuid,
  _capture_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _recent_count int;
  _detected_count int;
  _new_status text;
  _is_locked boolean;
BEGIN
  -- Insert detection record
  INSERT INTO seat_detection_history (seat_id, shop_id, camera_capture_id, detected, confidence)
  VALUES (_seat_id, _shop_id, _capture_id, _detected, _confidence);

  -- Check if manually locked
  SELECT (manual_lock_until IS NOT NULL AND manual_lock_until > now())
  INTO _is_locked
  FROM seats WHERE id = _seat_id;

  -- Get last 3 detections for smoothing
  SELECT count(*), count(*) FILTER (WHERE detected = true)
  INTO _recent_count, _detected_count
  FROM (
    SELECT detected FROM seat_detection_history
    WHERE seat_id = _seat_id
    ORDER BY detected_at DESC LIMIT 3
  ) sub;

  -- Determine status: 2/3 detected = occupied, 3 misses = vacant
  IF _detected_count >= 2 THEN
    _new_status := 'occupied';
  ELSIF _recent_count >= 3 AND _detected_count = 0 THEN
    _new_status := 'vacant';
  ELSE
    _new_status := 'unknown';
  END IF;

  -- Update seat
  UPDATE seats SET
    ai_suggested_status = _new_status,
    last_ai_update_at = now(),
    current_status = CASE WHEN _is_locked THEN current_status ELSE _new_status END,
    status_source = CASE WHEN _is_locked THEN status_source ELSE 'ai' END
  WHERE id = _seat_id;
END;
$$;
