-- Requests from the website's Book a demo form.
-- The browser writes here directly with the public key, so the checks below are the real validation,
-- and visitors can add a request but never read, change or delete one.
-- shortcut: no rate limit on inserts; add one (an Edge Function or the backend) if spam shows up
create table public.demo_requests (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) <= 100 and name ~ '\S'),
  restaurant text not null check (char_length(restaurant) <= 150 and restaurant ~ '\S'),
  restaurant_type text not null check (restaurant_type in
    ('Restaurant', 'Café', 'Quick-service', 'Fine dining', 'Cloud kitchen', 'Chain or franchise')),
  phone text not null check (phone ~ '^\+?[0-9][0-9 ()-]{6,18}$'),
  email text not null check (char_length(email) <= 254 and email ~ '^[^@\s]+@[^@\s]+$'),
  message text not null default '' check (char_length(message) <= 2000)
);

alter table public.demo_requests enable row level security;
revoke all on public.demo_requests from anon, authenticated;
grant insert (name, restaurant, restaurant_type, phone, email, message) on public.demo_requests to anon;
create policy "Anyone can request a demo" on public.demo_requests for insert to anon with check (true);
