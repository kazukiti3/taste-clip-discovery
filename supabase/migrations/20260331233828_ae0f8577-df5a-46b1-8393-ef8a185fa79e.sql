
INSERT INTO public.shops (name, area, sub_area, rating, price_display, description, open_time, close_time, phone, categories, is_active, average_budget_min, average_budget_max, total_seats, address) VALUES
-- Le Thanh Ton (8 more to reach 20)
('Pizza 4P''s Lê Thánh Tôn', 'Lê Thánh Tôn', 'ltt-local', 4.5, '$$', 'ホーチミンで大人気のピザレストラン。自家製チーズと薪窯焼きピザが名物。', '10:00', '22:00', '028 3622 0500', ARRAY['ピザ', 'イタリアン', 'カフェ'], true, 200000, 400000, 80, '8 Thủ Khoa Huân, Bến Thành, Quận 1'),
('Kaku Izakaya', 'Lê Thánh Tôn', 'ltt-japanese', 4.3, '$$', 'レタントン日本人街入口にある人気居酒屋。日本の雰囲気そのままの本格的な料理を提供。', '17:00', '23:00', '028 3827 1234', ARRAY['居酒屋', '日本料理', '焼き鳥'], true, 250000, 450000, 40, '15/7 Lê Thánh Tôn, Bến Nghé, Quận 1'),
('Yakimaru', 'Lê Thánh Tôn', 'ltt-japanese', 4.2, '$$', 'TOSISHOの向かいにある本格焼肉店。上質な和牛と新鮮な海鮮を炭火で。', '17:00', '23:30', '028 3824 5678', ARRAY['焼肉', 'BBQ', '日本料理'], true, 350000, 600000, 35, '15/5 Lê Thánh Tôn, Bến Nghé, Quận 1'),
('Sushi Rei', 'Lê Thánh Tôn', 'ltt-japanese', 4.6, '$$$$', 'プレミアム寿司専門店。新鮮なネタを職人が握る本格カウンター寿司。', '11:30', '14:00', '028 3825 9999', ARRAY['寿司', '日本料理', 'おまかせ'], true, 500000, 900000, 20, '17B Lê Thánh Tôn, Bến Nghé, Quận 1'),
('Ippudo Vietnam', 'Lê Thánh Tôn', 'ltt-japanese', 4.4, '$$', '博多発の世界的に有名なラーメンチェーン。濃厚豚骨ラーメンが絶品。', '10:00', '22:00', '028 3821 0088', ARRAY['ラーメン', '日本料理', 'ヌードル'], true, 150000, 280000, 60, '2 Hai Bà Trưng, Bến Nghé, Quận 1'),
('Noir. Dining in the Dark', 'Lê Thánh Tôn', 'ltt-bar', 4.5, '$$$', '完全暗闇の中で食事を楽しむユニークなファインダイニング。五感を刺激する特別な体験。', '18:00', '22:00', '028 6263 2525', ARRAY['ファインダイニング', 'フレンチ', '体験型'], true, 600000, 1200000, 30, '178/180D Hai Bà Trưng, Đa Kao, Quận 1'),
('Hum Vegetarian', 'Lê Thánh Tôn', 'ltt-local', 4.4, '$$', 'ベジタリアン・ビーガン料理の名店。美しい庭園と洗練されたベトナム風精進料理。', '10:00', '22:00', '028 3823 8920', ARRAY['ベジタリアン', 'ビーガン', 'ベトナム料理'], true, 120000, 250000, 50, '32 Võ Văn Tần, Quận 3'),
('Secret Garden', 'Lê Thánh Tôn', 'ltt-local', 4.3, '$$', '屋上にある隠れ家ベトナム料理レストラン。家庭的なベトナム料理とサイゴンの街並みを一望。', '11:00', '22:00', '028 3636 8948', ARRAY['ベトナム料理', '家庭料理', 'ルーフトップ'], true, 100000, 200000, 45, '158 Pasteur, Bến Nghé, Quận 1'),

-- Pham Viet Chanh (13 more to reach 20)
('Chuck''s Burger PVC', 'Phạm Viết Chánh', 'pvc-restaurant', 4.3, '$$', '手作りバーガー専門店。ダラット産の新鮮野菜と手ごねパティが自慢。', '10:00', '22:00', '0902 119 530', ARRAY['バーガー', 'アメリカン', 'ファストフード'], true, 100000, 200000, 30, '46 Phạm Viết Chánh, Bình Thạnh'),
('Hana BBQ & Hot Pot Buffet', 'Phạm Viết Chánh', 'pvc-restaurant', 4.2, '$$', '日韓式BBQとしゃぶしゃぶのビュッフェ。キッズエリアもあり家族連れに人気。', '11:00', '22:00', '1900 555 579', ARRAY['BBQ', '鍋', 'ビュッフェ'], true, 200000, 350000, 120, '25 Phạm Viết Chánh, Bình Thạnh'),
('Oliver''s Pizza', 'Phạm Viết Chánh', 'pvc-restaurant', 4.5, '$$', 'ホーチミン最高峰のピザ。ローマスタイルの四角いピザを木の板で提供。', '11:00', '22:00', '0933 502 638', ARRAY['ピザ', 'イタリアン'], true, 120000, 250000, 25, 'Hẻm 85 Phạm Viết Chánh, Bình Thạnh'),
('Here & Now Vegetarian', 'Phạm Viết Chánh', 'pvc-restaurant', 4.3, '$$', 'オーガニック精進料理レストラン。屋上菜園と癒しの空間が魅力。', '10:00', '21:00', '028 2253 8183', ARRAY['ベジタリアン', 'オーガニック', 'ベトナム料理'], true, 80000, 150000, 40, '74/1 Phạm Viết Chánh, Bình Thạnh'),
('Kyoichi Japanese Restaurant', 'Phạm Viết Chánh', 'pvc-restaurant', 4.3, '$$', 'ファンビエッチャンの隠れた日本食の名店。新鮮な食材と職人の技。', '12:00', '24:00', '028 6294 9795', ARRAY['日本料理', '寿司', '刺身'], true, 200000, 400000, 30, '34 Phạm Viết Chánh, Bình Thạnh'),
('Bacchus Restaurant', 'Phạm Viết Chánh', 'pvc-restaurant', 4.2, '$$', 'シーフード＆BBQグリルの人気店。オープンエアの広い空間でグループに最適。', '08:00', '21:00', '0938 105 455', ARRAY['シーフード', 'BBQ', 'ベトナム料理'], true, 150000, 300000, 60, '219E Phạm Viết Chánh, Bình Thạnh'),
('Kiyota Sushi Sake', 'Phạm Viết Chánh', 'pvc-restaurant', 4.4, '$$', '目の前で握る新鮮な寿司と50種類以上のメニュー。静かな雰囲気で本格和食。', '11:00', '22:00', '028 3510 2345', ARRAY['寿司', '日本料理', '日本酒'], true, 250000, 500000, 25, '39 Phạm Viết Chánh, Bình Thạnh'),
('Tacos Fuego', 'Phạm Viết Chánh', 'pvc-street', 4.3, '$$', 'サイゴンで本格メキシカン。スパイシーなタコスとブリトーが人気。', '11:00', '22:00', '0909 888 234', ARRAY['メキシカン', 'タコス', 'ストリートフード'], true, 80000, 160000, 20, '92 Phạm Viết Chánh, Bình Thạnh'),
('BEL Coffee', 'Phạm Viết Chánh', 'pvc-restaurant', 4.4, '$', 'おしゃれなインテリアと本格スペシャルティコーヒー。静かな作業スペースとしても人気。', '08:00', '22:00', '028 3636 7890', ARRAY['カフェ', 'コーヒー', 'デザート'], true, 50000, 100000, 35, '40/8 Phạm Viết Chánh, Bình Thạnh'),
('Phở Quỳnh PVC', 'Phạm Viết Chánh', 'pvc-street', 4.1, '$', '24時間営業の人気フォー店。深夜でも熱々の牛肉フォーが楽しめる。', '00:00', '23:59', '028 3848 5765', ARRAY['フォー', 'ベトナム料理', 'ヌードル'], true, 50000, 90000, 50, '323 Phạm Ngũ Lão, Quận 1'),
('Cơm Tấm Mộc', 'Phạm Viết Chánh', 'pvc-street', 4.3, '$', '壊れ米飯（コムタム）専門店。炭火焼ポークと特製ヌクチャムが絶品。', '06:00', '21:00', '028 3840 1234', ARRAY['コムタム', 'ベトナム料理', '定食'], true, 40000, 80000, 30, '55 Phạm Viết Chánh, Bình Thạnh'),
('Quán Ốc Tự Nhiên', 'Phạm Viết Chánh', 'pvc-street', 4.2, '$', '新鮮な貝料理専門の屋台風レストラン。ビールと一緒に楽しむサイゴンの夜。', '16:00', '23:00', '0903 456 789', ARRAY['シーフード', '貝料理', '屋台'], true, 80000, 180000, 45, '67 Phạm Viết Chánh, Bình Thạnh'),
('The Loft Café & Bistro', 'Phạm Viết Chánh', 'pvc-restaurant', 4.3, '$$', 'ロフト風のおしゃれカフェ＆ビストロ。ブランチメニューとクラフトカクテルが人気。', '08:00', '23:00', '028 3636 5678', ARRAY['カフェ', 'ビストロ', 'ブランチ'], true, 100000, 220000, 40, '71 Phạm Viết Chánh, Bình Thạnh');
