-- Run this SQL in your Supabase Project SQL Editor to prepare tables for Biyahero : Rest Stop.

create table if not exists public.app_users (
  id text primary key,
  username text not null unique,
  password_hash text not null,
  created_at timestamptz not null default now()
);

create index if not exists app_users_username_idx
  on public.app_users (username);

create table if not exists public.journal_tickets (
  id text primary key,
  user_id text not null references public.app_users(id) on delete cascade,
  serial text not null,
  date_label text not null,
  punched_at_label text not null,
  prompt text not null,
  entry_text text not null,
  created_at timestamptz not null default now()
);

alter table public.journal_tickets
  add column if not exists user_id text references public.app_users(id) on delete cascade;

create index if not exists journal_tickets_user_created_idx
  on public.journal_tickets (user_id, created_at desc);

create table if not exists public.check_ins (
  id text primary key,
  user_id text not null references public.app_users(id) on delete cascade,
  time_of_day text not null,
  mood text not null,
  mood_note text not null default '',
  stress_level integer not null check (stress_level between 1 and 5),
  stress_driver text not null default '',
  likert_scores jsonb not null default '{}'::jsonb,
  saved_at text not null,
  created_at timestamptz not null default now()
);

alter table public.check_ins
  add column if not exists user_id text references public.app_users(id) on delete cascade;

create index if not exists check_ins_user_created_idx
  on public.check_ins (user_id, created_at desc);

-- Enable Row Level Security (RLS) with default policies for server-side SUPABASE_ANON_KEY.
-- Because SUPABASE_URL and SUPABASE_ANON_KEY are kept strictly on the server (/api/*),
-- all queries enforce verified user_id filtering before reading or mutating rows.
alter table public.app_users enable row level security;
alter table public.journal_tickets enable row level security;
alter table public.check_ins enable row level security;

drop policy if exists "Allow anon read app_users" on public.app_users;
create policy "Allow anon read app_users"
  on public.app_users for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow anon insert app_users" on public.app_users;
create policy "Allow anon insert app_users"
  on public.app_users for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Allow anon read journal_tickets" on public.journal_tickets;
create policy "Allow anon read journal_tickets"
  on public.journal_tickets for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow anon insert journal_tickets" on public.journal_tickets;
create policy "Allow anon insert journal_tickets"
  on public.journal_tickets for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Allow anon update journal_tickets" on public.journal_tickets;
create policy "Allow anon update journal_tickets"
  on public.journal_tickets for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Allow anon delete journal_tickets" on public.journal_tickets;
create policy "Allow anon delete journal_tickets"
  on public.journal_tickets for delete
  to anon, authenticated
  using (true);

drop policy if exists "Allow anon read check_ins" on public.check_ins;
create policy "Allow anon read check_ins"
  on public.check_ins for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow anon insert check_ins" on public.check_ins;
create policy "Allow anon insert check_ins"
  on public.check_ins for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Allow anon update check_ins" on public.check_ins;
create policy "Allow anon update check_ins"
  on public.check_ins for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Allow anon delete check_ins" on public.check_ins;
create policy "Allow anon delete check_ins"
  on public.check_ins for delete
  to anon, authenticated
  using (true);

create table if not exists public.community_pins (
  id text primary key,
  image_url text not null,
  caption text not null,
  author_label text not null default 'Commuter',
  created_at timestamptz not null default now()
);

create index if not exists community_pins_created_idx
  on public.community_pins (created_at desc);

create table if not exists public.community_notes (
  id text primary key,
  quote text not null,
  author text not null default '— Fellow Commuter',
  variant text not null default 'card',
  tilt text not null default 'left',
  created_at timestamptz not null default now()
);

create index if not exists community_notes_created_idx
  on public.community_notes (created_at desc);

alter table public.community_pins enable row level security;
alter table public.community_notes enable row level security;

drop policy if exists "Allow anon read community_pins" on public.community_pins;
create policy "Allow anon read community_pins"
  on public.community_pins for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow anon insert community_pins" on public.community_pins;
create policy "Allow anon insert community_pins"
  on public.community_pins for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Allow anon read community_notes" on public.community_notes;
create policy "Allow anon read community_notes"
  on public.community_notes for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow anon insert community_notes" on public.community_notes;
create policy "Allow anon insert community_notes"
  on public.community_notes for insert
  to anon, authenticated
  with check (true);

