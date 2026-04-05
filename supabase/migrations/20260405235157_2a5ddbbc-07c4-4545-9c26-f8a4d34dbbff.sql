-- Delete user kazukiti3@gmail.com (id: 82848f32-fe1a-40f5-8066-e6889887a23d)
-- Manually delete from public tables first, then auth.users
-- (profiles, favorites, browsing_history, shop_edit_submissions have ON DELETE CASCADE 
--  referencing auth.users, but we'll be explicit)

DELETE FROM public.shop_edit_submissions WHERE submitted_by = '82848f32-fe1a-40f5-8066-e6889887a23d';
DELETE FROM public.browsing_history WHERE user_id = '82848f32-fe1a-40f5-8066-e6889887a23d';
DELETE FROM public.favorites WHERE user_id = '82848f32-fe1a-40f5-8066-e6889887a23d';
DELETE FROM public.profiles WHERE id = '82848f32-fe1a-40f5-8066-e6889887a23d';
DELETE FROM auth.users WHERE id = '82848f32-fe1a-40f5-8066-e6889887a23d';