INSERT INTO public.shop_admins (user_id, shop_id, email)
VALUES (
  'ca4091e4-2385-4bcb-81cb-a283960bc940',
  'b0a31bcb-9812-41ac-a742-df488811e890',
  'admin@test.com'
)
ON CONFLICT DO NOTHING;