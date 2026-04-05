-- Create missing profile for existing user kazukiti3@gmail.com
-- This user was created before the handle_new_user_signup trigger was added
INSERT INTO public.profiles (id, email, display_name, role, invite_code_used)
SELECT 
  u.id,
  u.email,
  COALESCE(u.raw_user_meta_data ->> 'display_name', ''),
  'normal_user',
  NULL
FROM auth.users u
WHERE u.id = '82848f32-fe1a-40f5-8066-e6889887a23d'
  AND NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = u.id);

-- Also create profile for admin@test.com if missing
INSERT INTO public.profiles (id, email, display_name, role, invite_code_used)
SELECT 
  u.id,
  u.email,
  'Admin',
  'admin',
  NULL
FROM auth.users u
WHERE u.id = 'ca4091e4-2385-4bcb-81cb-a283960bc940'
  AND NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = u.id);