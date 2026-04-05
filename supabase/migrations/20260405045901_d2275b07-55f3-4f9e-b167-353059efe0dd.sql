
-- Update genre for specific restaurants based on user request and categories
UPDATE shops SET genre = 'Cafe' WHERE name IN ('Cafe Apartment', 'BEL Coffee');
UPDATE shops SET genre = 'Cơm Tấm' WHERE name IN ('Cơm Tấm Bụi Sài Gòn', 'Cơm Tấm Mộc');
UPDATE shops SET genre = 'Phở' WHERE name IN ('Phở Quỳnh PVC', 'Phở Hùng');
UPDATE shops SET genre = 'Bánh Mì' WHERE name IN ('Bánh Mì Phú Duy');
-- Set genres based on categories for other shops
UPDATE shops SET genre = '焼肉' WHERE name = 'Gyu-Kaku Japanese BBQ' AND genre IS NULL;
UPDATE shops SET genre = '寿司' WHERE name IN ('Ichiban Sushi', 'Kiyota Sushi Sake', 'Kyoichi Japanese Restaurant') AND genre IS NULL;
UPDATE shops SET genre = '居酒屋' WHERE name = 'Kaku Izakaya' AND genre IS NULL;
UPDATE shops SET genre = 'ラーメン' WHERE name = 'Ippudo Vietnam' AND genre IS NULL;
UPDATE shops SET genre = '和食' WHERE name = 'Fujiro Japanese Restaurant' AND genre IS NULL;
UPDATE shops SET genre = 'ベトナム料理' WHERE name IN ('Bếp Mẹ Ỉn', 'Bún Bò Huế Đông Ba', 'Cơm Gà Tam Kỳ Hồng Nga', 'Den Long - Home Cooked Vietnamese Restaurant', 'Di Mai Ben Thanh - Vietnamese Restaurant', 'Gánh - Truly Vietnamese Cuisine', 'Hủ Tiếu Nam Vang Liến') AND genre IS NULL;
UPDATE shops SET genre = 'BBQ' WHERE name IN ('Hana BBQ & Hot Pot Buffet', 'Bacchus Restaurant') AND genre IS NULL;
UPDATE shops SET genre = 'Bánh Xèo' WHERE name = 'Bánh Xèo 46A' AND genre IS NULL;
