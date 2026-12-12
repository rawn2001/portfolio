-- =====================================================================
--  Declare YOUR account as the (only) administrator.
--
--  1. Supabase Dashboard → Authentication → Users → "Add user" → "Create new user".
--     Enter your email + a strong password of your choice (tick "Auto Confirm User").
--     (No password is hardcoded anywhere in this project.)
--  2. Replace the email below with the one you just created, then run this in the SQL Editor.
--  3. Authentication → Sign In / Providers → Email: DISABLE "Allow new users to sign up".
--     (Even if left enabled, a stranger could not do anything: only users listed in
--      admin_users pass the Row Level Security checks.)
-- =====================================================================
insert into public.admin_users (user_id)
select id from auth.users where email = 'rawnekakremi2021@gmail.com'
on conflict do nothing;

-- Check: must return one row.
select u.email, a.created_at from public.admin_users a join auth.users u on u.id = a.user_id;
