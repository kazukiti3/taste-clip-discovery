
-- Insert seats for Goroichi (shop_id: b0a31bcb-9812-41ac-a742-df488811e890)
-- Counter seats: 6 individual 1-person seats
INSERT INTO public.seats (shop_id, seat_name, seat_type, capacity, x, y, width, height, display_order, is_active)
VALUES
  ('b0a31bcb-9812-41ac-a742-df488811e890', 'カウンター1', 'counter', 1, 50, 50, 80, 60, 1, true),
  ('b0a31bcb-9812-41ac-a742-df488811e890', 'カウンター2', 'counter', 1, 140, 50, 80, 60, 2, true),
  ('b0a31bcb-9812-41ac-a742-df488811e890', 'カウンター3', 'counter', 1, 230, 50, 80, 60, 3, true),
  ('b0a31bcb-9812-41ac-a742-df488811e890', 'カウンター4', 'counter', 1, 320, 50, 80, 60, 4, true),
  ('b0a31bcb-9812-41ac-a742-df488811e890', 'カウンター5', 'counter', 1, 410, 50, 80, 60, 5, true),
  ('b0a31bcb-9812-41ac-a742-df488811e890', 'カウンター6', 'counter', 1, 500, 50, 80, 60, 6, true),
  -- Table seats
  ('b0a31bcb-9812-41ac-a742-df488811e890', 'テーブルA', 'table', 4, 50, 200, 140, 100, 7, true),
  ('b0a31bcb-9812-41ac-a742-df488811e890', 'テーブルB', 'table', 4, 250, 200, 140, 100, 8, true),
  ('b0a31bcb-9812-41ac-a742-df488811e890', 'テーブルC', 'table', 2, 450, 200, 120, 90, 9, true),
  -- Private room
  ('b0a31bcb-9812-41ac-a742-df488811e890', '個室', 'private', 6, 50, 370, 180, 120, 10, true);

-- Insert shop admin for Goroichi (no user_id yet — will be linked when admin signs up)
INSERT INTO public.shop_admins (shop_id, email, password_hint)
VALUES
  ('b0a31bcb-9812-41ac-a742-df488811e890', 'admin@goroichi.com', 'goroichi2024');
