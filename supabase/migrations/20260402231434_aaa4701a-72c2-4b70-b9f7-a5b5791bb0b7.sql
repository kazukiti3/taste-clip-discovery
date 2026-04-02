
UPDATE shops SET sub_area = 'bt-vietnamese' WHERE area = 'Bến Thành' AND name IN (
  'Bánh Xèo 46A', 'Den Long - Home Cooked Vietnamese Restaurant', 'Di Mai Ben Thanh - Vietnamese Restaurant',
  'Hoang''s Kitchen - Vietnamese Cuisine & Vegan Food', 'Phở Hòa Pasteur', 'Phở Việt Nam - Phạm Hồng Thái',
  'Propaganda Vietnamese Bistro', 'Ruth''s House (Taste of Vietnam)', 'Vietnam House Restaurant'
);

UPDATE shops SET sub_area = 'bt-international' WHERE area = 'Bến Thành' AND name IN (
  'Cloud Nine Sai Gon Restaurant', 'Cocotte Ben Thanh', 'Italiani''s Pizza - Ben Thanh',
  'Kampung Melayu Halal Restaurant', 'Marcel Gourmet Burger - Calmette', 'Natraj Indian Restaurant',
  'San Fu Lou Cantonese Kitchen'
);

UPDATE shops SET sub_area = 'bt-dining-bar' WHERE area = 'Bến Thành' AND name IN (
  'Hoa Túc Saigon', 'NÚC Concept Kitchen & Bar', 'Soul Ben Thanh Restaurant & Bar',
  'The Running Bean - Nguyễn Văn Thủ'
);
