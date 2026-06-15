-- Run this in the Supabase SQL Editor for your project.

create table if not exists trades (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  trade_date date not null,
  market text not null default 'MES',
  direction text not null check (direction in ('Long','Short')),
  setup text,
  entry_price numeric,
  stop_loss numeric,
  target_price numeric,
  exit_price numeric,
  result text check (result in ('Win','Loss','BE')),
  r_multiple numeric,
  rules_followed boolean,
  emotion_before text,
  emotion_after text,
  revenge_urge text check (revenge_urge in ('Low','Medium','High')),
  mistake text,
  lesson text
);

create table if not exists daily_log (
  id uuid primary key default gen_random_uuid(),
  log_date date not null unique,
  cookies_lost integer default 0,
  daily_pnl numeric,
  hit_daily_limit boolean,
  stopped_when_hit text check (stopped_when_hit in ('Y','N','NA')),
  overall_emotion text,
  notes text
);

create table if not exists settings (
  id int primary key default 1,
  account_size numeric not null default 0,
  daily_cookie_limit integer not null default 2
);

insert into settings (id, account_size, daily_cookie_limit)
values (1, 0, 2)
on conflict (id) do nothing;

-- Optional: enable Row Level Security and allow anon access for a personal journal.
-- For production, restrict with auth policies instead.
alter table trades enable row level security;
alter table daily_log enable row level security;
alter table settings enable row level security;

create policy "Allow all on trades" on trades for all using (true) with check (true);
create policy "Allow all on daily_log" on daily_log for all using (true) with check (true);
create policy "Allow all on settings" on settings for all using (true) with check (true);
