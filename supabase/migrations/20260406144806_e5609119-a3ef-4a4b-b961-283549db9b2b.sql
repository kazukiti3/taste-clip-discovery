INSERT INTO public.shop_settings (shop_id, setting_key, setting_value)
VALUES ('b0a31bcb-9812-41ac-a742-df488811e890', 'editor_password', 'test1234')
ON CONFLICT (shop_id, setting_key) DO UPDATE SET setting_value = 'test1234', updated_at = now();