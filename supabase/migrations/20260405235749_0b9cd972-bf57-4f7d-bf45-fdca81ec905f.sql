CREATE OR REPLACE FUNCTION public.upgrade_with_invite_code(_user_id uuid, _code text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  _code_record record;
  _current_role text;
BEGIN
  -- Check current role
  SELECT role INTO _current_role FROM public.profiles WHERE id = _user_id;
  IF _current_role IS NULL THEN
    RETURN 'error:profile_not_found';
  END IF;
  IF _current_role IN ('contributor', 'admin') THEN
    RETURN 'error:already_contributor';
  END IF;

  -- Validate invite code
  SELECT * INTO _code_record FROM public.invite_codes
  WHERE code = _code
    AND is_active = true
    AND (expires_at IS NULL OR expires_at > now())
    AND (max_uses IS NULL OR used_count < max_uses);

  IF _code_record IS NULL THEN
    RETURN 'error:invalid_code';
  END IF;

  -- Upgrade user
  UPDATE public.profiles
  SET role = _code_record.role_to_grant,
      invite_code_used = _code,
      updated_at = now()
  WHERE id = _user_id;

  -- Increment usage
  UPDATE public.invite_codes SET used_count = used_count + 1 WHERE id = _code_record.id;

  RETURN 'success';
END;
$$;