-- Excel Admission: database schema for Supabase.
-- Run once in the Supabase SQL editor (safe to re-run).
--
-- Security model: the website's server talks to Supabase with the secret
-- (service role) key, which bypasses row level security. RLS is switched on
-- with NO policies, so the public anon/publishable key can read or write
-- nothing at all — enquiries (names, phone numbers) stay private.

create table if not exists public.colleges (
  slug            text primary key,
  listing_number  integer not null default 0,
  data            jsonb   not null,
  updated_at      timestamptz not null default now()
);
create index if not exists colleges_listing_idx on public.colleges (listing_number);

create table if not exists public.pages (
  slug         text primary key check (slug ~ '^[a-z0-9][a-z0-9-]*$'),
  path         text not null unique,
  title        text not null default '',
  description  text not null default '',
  body         text not null default '',
  updated_at   timestamptz not null default now()
);

create table if not exists public.settings (
  id          integer primary key default 1 check (id = 1),
  data        jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);

create table if not exists public.enquiries (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  status      text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  name        text not null,
  phone       text not null,
  city        text,
  stage       text,
  course      text not null default '',
  locations   text[] not null default '{}',
  budget      text not null default '',
  college     text,
  page        text,
  notes       text
);
create index if not exists enquiries_created_idx on public.enquiries (created_at desc);

alter table public.colleges  enable row level security;
alter table public.pages     enable row level security;
alter table public.settings  enable row level security;
alter table public.enquiries enable row level security;

revoke all on public.colleges, public.pages, public.settings, public.enquiries from anon, authenticated;
grant select, insert, update, delete on public.colleges, public.pages, public.settings, public.enquiries to service_role;

-- Private bucket for images uploaded in the admin. The site serves them
-- itself at /uploads/<name>, with safe headers.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('uploads', 'uploads', false, 5242880,
        array['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml'])
on conflict (id) do nothing;
