
-- Add missing columns to shops table for frontend display
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS rating numeric(2,1) DEFAULT 4.0;
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS image_url text;
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS video_url text;
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS sub_area text;
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS price_display text;
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS categories text[] DEFAULT '{}';

-- Update all shops with their frontend data
-- Lê Thánh Tôn - Japanese
UPDATE public.shops SET rating=4.5, sub_area='ltt-japanese', price_display='¥2,100〜 / 350,000₫〜', video_url='https://hqnsakexmqjtsewymbgk.supabase.co/storage/v1/object/public/videos/shops/yakiniku.mp4', categories=ARRAY['焼肉','BBQ','日本料理'], open_time='11:00', close_time='23:00', phone='+84-28-2345-6789', total_seats=60 WHERE name='Gyu-Kaku Japanese BBQ';

UPDATE public.shops SET rating=4.3, sub_area='ltt-japanese', price_display='¥2,400〜 / 400,000₫〜', video_url='https://hqnsakexmqjtsewymbgk.supabase.co/storage/v1/object/public/videos/shops/cuud.mp4', categories=ARRAY['和食','寿司','天ぷら'], open_time='11:30', close_time='22:00', phone='+84-28-3456-7890', total_seats=28, description='和食の職人が営むLê Thánh Tôn通りの隠れ家的レストラン。刺身、天ぷら、寿司が自慢。' WHERE name='Fujiro Japanese Restaurant';

UPDATE public.shops SET rating=4.0, sub_area='ltt-japanese', price_display='¥720〜 / 120,000₫〜', video_url='https://hqnsakexmqjtsewymbgk.supabase.co/storage/v1/object/public/videos/shops/yosinoya-t1.mp4', categories=ARRAY['牛丼','定食','ファストフード'], open_time='7:00', close_time='22:00', phone='+84-28-4567-8901', total_seats=40, description='日本でもお馴染みの牛丼チェーン。ホーチミンでも変わらぬ味を提供。' WHERE name='Yoshinoya Lê Thánh Tôn';

UPDATE public.shops SET rating=4.2, sub_area='ltt-japanese', price_display='¥1,500〜 / 250,000₫〜', video_url='https://hqnsakexmqjtsewymbgk.supabase.co/storage/v1/object/public/videos/shops/zundouya.mp4', categories=ARRAY['寿司','日本料理'], open_time='11:00', close_time='22:00', total_seats=35 WHERE name='Ichiban Sushi';

UPDATE public.shops SET rating=4.4, sub_area='ltt-japanese', price_display='¥540〜 / 90,000₫〜', video_url='https://hqnsakexmqjtsewymbgk.supabase.co/storage/v1/object/public/videos/shops/tenya_haneda_t1.mp4', categories=ARRAY['うどん','日本料理'], open_time='10:00', close_time='21:00', total_seats=30 WHERE name='Marukame Udon';

UPDATE public.shops SET rating=4.1, sub_area='ltt-japanese', price_display='¥1,080〜 / 180,000₫〜', video_url='https://hqnsakexmqjtsewymbgk.supabase.co/storage/v1/object/public/videos/shops/ringarhat.mp4', categories=ARRAY['日本料理','定食'], open_time='10:00', close_time='22:00', total_seats=40 WHERE name='Tokyo Deli';

-- Lê Thánh Tôn - Local
UPDATE public.shops SET rating=4.6, sub_area='ltt-local', price_display='¥480〜 / 80,000₫〜', categories=ARRAY['ベトナム料理','家庭料理','フォー'], open_time='10:00', close_time='21:30', total_seats=45, description='地元で愛されるベトナム家庭料理の店。新鮮な食材を使った素朴な味わい。' WHERE name='Bếp Mẹ Ỉn';

UPDATE public.shops SET rating=4.2, sub_area='ltt-local', price_display='¥360〜 / 60,000₫〜', categories=ARRAY['フォー','ベトナム料理'], open_time='6:00', close_time='22:00', total_seats=50 WHERE name='Phở Hùng';

UPDATE public.shops SET rating=4.3, sub_area='ltt-local', price_display='¥300〜 / 50,000₫〜', categories=ARRAY['ベトナム料理','定食'], open_time='6:30', close_time='21:00', total_seats=35 WHERE name='Cơm Tấm Bụi Sài Gòn';

-- Lê Thánh Tôn - Bar
UPDATE public.shops SET rating=4.5, sub_area='ltt-bar', price_display='¥1,200〜 / 200,000₫〜', categories=ARRAY['バー','カクテル'], open_time='17:00', close_time='01:00', total_seats=50 WHERE name='The Racha Room';

UPDATE public.shops SET rating=4.4, sub_area='ltt-bar', price_display='¥480〜 / 80,000₫〜', categories=ARRAY['カフェ'], open_time='8:00', close_time='22:00', total_seats=30 WHERE name='Cafe Apartment';

UPDATE public.shops SET rating=4.3, sub_area='ltt-bar', price_display='¥900〜 / 150,000₫〜', categories=ARRAY['バー','ルーフトップ'], open_time='16:00', close_time='00:00', total_seats=60 WHERE name='Saigon Saigon Bar';

-- Phạm Viết Chánh
UPDATE public.shops SET rating=4.8, sub_area='pvc-street', price_display='¥1,800〜 / 300,000₫〜', video_url='https://hqnsakexmqjtsewymbgk.supabase.co/storage/v1/object/public/videos/shops/yakiniku.mp4', categories=ARRAY['焼肉','炭火焼','日本料理'], open_time='17:00', close_time='23:00', phone='+84-28-1234-5678', total_seats=35, description='ホーチミン・Phạm Viết Chánh通りにある本格炭火焼肉店。厳選された和牛と新鮮な海鮮を炭火で楽しめる。日本人オーナーが手がけるこだわりの空間。' WHERE name='Goroichi';

UPDATE public.shops SET rating=4.4, sub_area='pvc-street', price_display='¥420〜 / 70,000₫〜', categories=ARRAY['タイ料理','ヌードル','屋台'], open_time='10:00', close_time='22:00', total_seats=20, description='Phạm Viết Chánh通りの人気屋台。タイ風ヌードルが名物。' WHERE name='Captain Phook';

UPDATE public.shops SET rating=4.7, sub_area='pvc-street', price_display='¥150〜 / 25,000₫〜', categories=ARRAY['バインミー','屋台'], open_time='6:00', close_time='20:00', total_seats=10 WHERE name='Bánh Mì Phú Duy';

UPDATE public.shops SET rating=4.5, sub_area='pvc-street', price_display='¥270〜 / 45,000₫〜', categories=ARRAY['ベトナム料理','定食'], open_time='10:00', close_time='21:00', total_seats=30 WHERE name='Cơm Gà Tam Kỳ Hồng Nga';

UPDATE public.shops SET rating=4.5, sub_area='pvc-restaurant', price_display='¥900〜 / 150,000₫〜', categories=ARRAY['ベトナム料理','ガーデン'], open_time='10:00', close_time='22:00', total_seats=60 WHERE name='Quán Bụi Garden';

UPDATE public.shops SET rating=4.3, sub_area='pvc-restaurant', price_display='¥300〜 / 50,000₫〜', categories=ARRAY['ヌードル','ベトナム料理'], open_time='6:00', close_time='21:00', total_seats=25 WHERE name='Hủ Tiếu Nam Vang Liến';

UPDATE public.shops SET rating=4.4, sub_area='pvc-restaurant', price_display='¥330〜 / 55,000₫〜', categories=ARRAY['ベトナム料理','ヌードル'], open_time='6:30', close_time='21:30', total_seats=30 WHERE name='Bún Bò Huế Đông Ba';

-- Delete the old Japanese test shop
DELETE FROM public.shops WHERE name='らーめん ずんどう屋';
