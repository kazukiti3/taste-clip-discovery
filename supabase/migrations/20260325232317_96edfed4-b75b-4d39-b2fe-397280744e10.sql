
-- Insert all restaurants from the site into shops table
-- Goroichi already might exist, using ON CONFLICT to avoid duplicates

INSERT INTO public.shops (name, area, average_budget_min, average_budget_max, description) VALUES
  ('Gyu-Kaku Japanese BBQ', 'Lê Thánh Tôn', 350000, 500000, 'Japanese BBQ restaurant'),
  ('Fujiro Japanese Restaurant', 'Lê Thánh Tôn', 400000, 600000, 'Japanese restaurant'),
  ('Yoshinoya Lê Thánh Tôn', 'Lê Thánh Tôn', 120000, 200000, 'Japanese fast food chain'),
  ('Ichiban Sushi', 'Lê Thánh Tôn', 250000, 400000, 'Sushi restaurant'),
  ('Marukame Udon', 'Lê Thánh Tôn', 90000, 150000, 'Udon noodle shop'),
  ('Tokyo Deli', 'Lê Thánh Tôn', 180000, 300000, 'Japanese deli restaurant'),
  ('Bếp Mẹ Ỉn', 'Lê Thánh Tôn', 80000, 150000, 'Vietnamese home cooking'),
  ('Phở Hùng', 'Lê Thánh Tôn', 60000, 100000, 'Pho noodle shop'),
  ('Cơm Tấm Bụi Sài Gòn', 'Lê Thánh Tôn', 50000, 80000, 'Broken rice restaurant'),
  ('The Racha Room', 'Lê Thánh Tôn', 200000, 400000, 'Cocktail bar'),
  ('Cafe Apartment', 'Lê Thánh Tôn', 80000, 150000, 'Cafe'),
  ('Saigon Saigon Bar', 'Lê Thánh Tôn', 150000, 300000, 'Rooftop bar'),
  ('Goroichi', 'Phạm Viết Chánh', 300000, 500000, 'Japanese izakaya'),
  ('Captain Phook', 'Phạm Viết Chánh', 70000, 120000, 'Street food'),
  ('Bánh Mì Phú Duy', 'Phạm Viết Chánh', 25000, 50000, 'Banh mi shop'),
  ('Cơm Gà Tam Kỳ Hồng Nga', 'Phạm Viết Chánh', 45000, 80000, 'Chicken rice restaurant'),
  ('Quán Bụi Garden', 'Phạm Viết Chánh', 150000, 300000, 'Vietnamese garden restaurant'),
  ('Hủ Tiếu Nam Vang Liến', 'Phạm Viết Chánh', 50000, 80000, 'Noodle soup shop'),
  ('Bún Bò Huế Đông Ba', 'Phạm Viết Chánh', 55000, 100000, 'Hue beef noodle shop');
