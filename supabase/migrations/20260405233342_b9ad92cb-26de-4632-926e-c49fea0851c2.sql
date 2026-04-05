
-- 1. Profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text,
  display_name text,
  role text NOT NULL DEFAULT 'normal_user',
  invite_code_used text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile" ON public.profiles FOR SELECT TO authenticated USING (id = auth.uid());
CREATE POLICY "Users can update own display_name" ON public.profiles FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());

-- 2. Invite codes table
CREATE TABLE IF NOT EXISTS public.invite_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  role_to_grant text NOT NULL DEFAULT 'contributor',
  is_active boolean NOT NULL DEFAULT true,
  max_uses integer,
  used_count integer NOT NULL DEFAULT 0,
  expires_at timestamptz,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE public.invite_codes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Only admins can read invite_codes" ON public.invite_codes FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Only admins can manage invite_codes" ON public.invite_codes FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- Seed initial invite code
INSERT INTO public.invite_codes (code, role_to_grant, is_active, max_uses) VALUES ('TASTE-DIAMOND-001', 'contributor', true, 100);

-- 3. Browsing history table
CREATE TABLE IF NOT EXISTS public.browsing_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  shop_id uuid NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  viewed_at timestamptz DEFAULT now()
);
ALTER TABLE public.browsing_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own history" ON public.browsing_history FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users can insert own history" ON public.browsing_history FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

-- 4. Shop edit submissions table
CREATE TABLE IF NOT EXISTS public.shop_edit_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id uuid NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  submitted_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  budget_min integer,
  budget_max integer,
  genre text,
  recommended_dishes text,
  notes text,
  appetizer_score numeric(2,1),
  main_score numeric(2,1),
  dessert_score numeric(2,1),
  drink_score numeric(2,1),
  atmosphere_score numeric(2,1),
  service_score numeric(2,1),
  total_satisfaction_score numeric(2,1),
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz DEFAULT now(),
  reviewed_at timestamptz,
  reviewed_by uuid REFERENCES auth.users(id)
);
ALTER TABLE public.shop_edit_submissions ENABLE ROW LEVEL SECURITY;

-- Helper function to get user role securely
CREATE OR REPLACE FUNCTION public.get_user_role(_user_id uuid)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = _user_id LIMIT 1
$$;

CREATE POLICY "Contributors can insert submissions" ON public.shop_edit_submissions
  FOR INSERT TO authenticated WITH CHECK (
    submitted_by = auth.uid() AND
    public.get_user_role(auth.uid()) IN ('contributor', 'admin')
  );
CREATE POLICY "Users can read own submissions" ON public.shop_edit_submissions
  FOR SELECT TO authenticated USING (
    submitted_by = auth.uid() OR public.get_user_role(auth.uid()) = 'admin'
  );
CREATE POLICY "Admins can update submissions" ON public.shop_edit_submissions
  FOR UPDATE TO authenticated USING (
    public.get_user_role(auth.uid()) = 'admin'
  ) WITH CHECK (
    public.get_user_role(auth.uid()) = 'admin'
  );

-- 5. Unique constraint on favorites (if not already present)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'favorites_user_shop_unique'
  ) THEN
    ALTER TABLE public.favorites ADD CONSTRAINT favorites_user_shop_unique UNIQUE (user_id, shop_id);
  END IF;
END $$;

-- 6. Secure signup function with invite code validation
CREATE OR REPLACE FUNCTION public.handle_new_user_signup()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _invite_code text;
  _role text := 'normal_user';
  _display_name text;
  _code_record record;
BEGIN
  _invite_code := NEW.raw_user_meta_data ->> 'invite_code';
  _display_name := COALESCE(NEW.raw_user_meta_data ->> 'display_name', '');

  IF _invite_code IS NOT NULL AND _invite_code <> '' THEN
    SELECT * INTO _code_record FROM public.invite_codes
    WHERE code = _invite_code
      AND is_active = true
      AND (expires_at IS NULL OR expires_at > now())
      AND (max_uses IS NULL OR used_count < max_uses);

    IF _code_record IS NOT NULL THEN
      _role := _code_record.role_to_grant;
      UPDATE public.invite_codes SET used_count = used_count + 1 WHERE id = _code_record.id;
    END IF;
  END IF;

  INSERT INTO public.profiles (id, email, display_name, role, invite_code_used)
  VALUES (NEW.id, NEW.email, _display_name, _role, NULLIF(_invite_code, ''));

  RETURN NEW;
END;
$$;

-- Create trigger on auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user_signup();
