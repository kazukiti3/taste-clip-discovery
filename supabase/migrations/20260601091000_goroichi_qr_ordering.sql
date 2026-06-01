CREATE TABLE IF NOT EXISTS public.goroichi_reservation_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id uuid NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  guest_name text NOT NULL,
  party_size integer NOT NULL DEFAULT 1,
  reservation_date date NOT NULL,
  reservation_time time NOT NULL,
  request_note text,
  status text NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz
);

CREATE TABLE IF NOT EXISTS public.goroichi_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id uuid NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  seat_code text NOT NULL,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  note text,
  status text NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz
);

CREATE TABLE IF NOT EXISTS public.goroichi_staff_calls (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id uuid NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  seat_code text NOT NULL,
  message text,
  status text NOT NULL DEFAULT 'open',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz
);

CREATE INDEX IF NOT EXISTS idx_goroichi_reservation_requests_shop_created
  ON public.goroichi_reservation_requests(shop_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_goroichi_orders_shop_created
  ON public.goroichi_orders(shop_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_goroichi_staff_calls_shop_created
  ON public.goroichi_staff_calls(shop_id, created_at DESC);

ALTER TABLE public.goroichi_reservation_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goroichi_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goroichi_staff_calls ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public insert goroichi reservations" ON public.goroichi_reservation_requests;
DROP POLICY IF EXISTS "public read goroichi reservations" ON public.goroichi_reservation_requests;
DROP POLICY IF EXISTS "public update goroichi reservations" ON public.goroichi_reservation_requests;
DROP POLICY IF EXISTS "public insert goroichi orders" ON public.goroichi_orders;
DROP POLICY IF EXISTS "public read goroichi orders" ON public.goroichi_orders;
DROP POLICY IF EXISTS "public update goroichi orders" ON public.goroichi_orders;
DROP POLICY IF EXISTS "public insert goroichi staff calls" ON public.goroichi_staff_calls;
DROP POLICY IF EXISTS "public read goroichi staff calls" ON public.goroichi_staff_calls;
DROP POLICY IF EXISTS "public update goroichi staff calls" ON public.goroichi_staff_calls;

CREATE POLICY "public insert goroichi reservations"
  ON public.goroichi_reservation_requests FOR INSERT TO public
  WITH CHECK (shop_id = 'b0a31bcb-9812-41ac-a742-df488811e890'::uuid);

CREATE POLICY "public read goroichi reservations"
  ON public.goroichi_reservation_requests FOR SELECT TO public
  USING (shop_id = 'b0a31bcb-9812-41ac-a742-df488811e890'::uuid);

CREATE POLICY "public update goroichi reservations"
  ON public.goroichi_reservation_requests FOR UPDATE TO public
  USING (shop_id = 'b0a31bcb-9812-41ac-a742-df488811e890'::uuid)
  WITH CHECK (shop_id = 'b0a31bcb-9812-41ac-a742-df488811e890'::uuid);

CREATE POLICY "public insert goroichi orders"
  ON public.goroichi_orders FOR INSERT TO public
  WITH CHECK (shop_id = 'b0a31bcb-9812-41ac-a742-df488811e890'::uuid);

CREATE POLICY "public read goroichi orders"
  ON public.goroichi_orders FOR SELECT TO public
  USING (shop_id = 'b0a31bcb-9812-41ac-a742-df488811e890'::uuid);

CREATE POLICY "public update goroichi orders"
  ON public.goroichi_orders FOR UPDATE TO public
  USING (shop_id = 'b0a31bcb-9812-41ac-a742-df488811e890'::uuid)
  WITH CHECK (shop_id = 'b0a31bcb-9812-41ac-a742-df488811e890'::uuid);

CREATE POLICY "public insert goroichi staff calls"
  ON public.goroichi_staff_calls FOR INSERT TO public
  WITH CHECK (shop_id = 'b0a31bcb-9812-41ac-a742-df488811e890'::uuid);

CREATE POLICY "public read goroichi staff calls"
  ON public.goroichi_staff_calls FOR SELECT TO public
  USING (shop_id = 'b0a31bcb-9812-41ac-a742-df488811e890'::uuid);

CREATE POLICY "public update goroichi staff calls"
  ON public.goroichi_staff_calls FOR UPDATE TO public
  USING (shop_id = 'b0a31bcb-9812-41ac-a742-df488811e890'::uuid)
  WITH CHECK (shop_id = 'b0a31bcb-9812-41ac-a742-df488811e890'::uuid);

NOTIFY pgrst, 'reload schema';
