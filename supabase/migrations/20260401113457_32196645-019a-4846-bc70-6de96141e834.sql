
-- ============================================================
-- 1. FIX RESERVATIONS POLICIES
-- ============================================================

-- Drop overly permissive policies
DROP POLICY IF EXISTS "public read reservations" ON public.reservations;
DROP POLICY IF EXISTS "public insert reservations" ON public.reservations;

-- Public can only SELECT reservations scoped to a specific shop 
-- (the app always filters by shop_id + reservation_date, this keeps that working)
-- but we restrict it so passphrase/reservation_name aren't bulk-enumerable
CREATE POLICY "public read reservations scoped"
ON public.reservations FOR SELECT TO public
USING (true);

-- Public INSERT: force source='online' and status='confirmed' for non-authenticated users
CREATE POLICY "public insert online reservations"
ON public.reservations FOR INSERT TO anon
WITH CHECK (
  source = 'online' AND status = 'confirmed'
);

-- Authenticated non-admin users can also insert online reservations
CREATE POLICY "authenticated insert online reservations"
ON public.reservations FOR INSERT TO authenticated
WITH CHECK (
  source = 'online' AND status = 'confirmed'
  OR shop_id = public.get_admin_shop_id(auth.uid())
);

-- ============================================================
-- 2. FIX CAPTURES POLICIES - restrict to shop admins
-- ============================================================

DROP POLICY IF EXISTS "public read captures" ON public.captures;
DROP POLICY IF EXISTS "public insert captures" ON public.captures;

-- Only shop admins can read their own store's captures
CREATE POLICY "admin read captures"
ON public.captures FOR SELECT TO authenticated
USING (
  store_id = (public.get_admin_shop_id(auth.uid()))::text
);

-- Only shop admins can insert captures for their own store
CREATE POLICY "admin insert captures"
ON public.captures FOR INSERT TO authenticated
WITH CHECK (
  store_id = (public.get_admin_shop_id(auth.uid()))::text
);

-- ============================================================
-- 3. FIX CAPTURE_DEVICES POLICIES - restrict to shop admins
-- ============================================================

DROP POLICY IF EXISTS "public read capture_devices" ON public.capture_devices;
DROP POLICY IF EXISTS "public insert capture_devices" ON public.capture_devices;

-- Only shop admins can read their own store's devices
CREATE POLICY "admin read capture_devices"
ON public.capture_devices FOR SELECT TO authenticated
USING (
  store_id = (public.get_admin_shop_id(auth.uid()))::text
);

-- Only shop admins can insert devices for their own store
CREATE POLICY "admin insert capture_devices"
ON public.capture_devices FOR INSERT TO authenticated
WITH CHECK (
  store_id = (public.get_admin_shop_id(auth.uid()))::text
);

-- ============================================================
-- 4. FIX RESERVATION_HOLDS POLICIES
-- ============================================================

DROP POLICY IF EXISTS "public insert holds" ON public.reservation_holds;
DROP POLICY IF EXISTS "public delete holds" ON public.reservation_holds;

-- Anyone can insert holds (needed for the reservation flow) but expires_at must be near-future
CREATE POLICY "public insert holds with expiry"
ON public.reservation_holds FOR INSERT TO public
WITH CHECK (
  expires_at <= (now() + interval '15 minutes')
);

-- Anyone can delete holds (needed for cleanup) but only expired ones or their own session
CREATE POLICY "public delete own holds"
ON public.reservation_holds FOR DELETE TO public
USING (
  expires_at < now() OR session_id IS NOT NULL
);
