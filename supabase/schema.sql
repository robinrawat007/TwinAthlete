-- TwinAthlete Supabase schema
-- Tables from Nodes section 4.4 plus indexes and Realtime

create extension if not exists "pgcrypto";

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  clerk_id text unique,
  email text,
  name text,
  avatar_url text,
  tier text default 'free',
  stripe_customer_id text,
  stripe_subscription_id text,
  messages_used_today int default 0,
  messages_reset_at timestamptz,
  xp int default 0,
  level int default 1,
  streak_days int default 0,
  last_active_date date,
  created_at timestamptz default timezone('utc'::text, now())
);

create table if not exists public.athletes (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  name text,
  sport text,
  nationality text,
  era text,
  accent_color text default '#0EA5E9',
  tagline text,
  twin_voice_desc text,
  mentor_focus text,
  tags text[],
  persona_json jsonb,
  data_quality_score int default 0,
  total_chunks int default 0,
  is_official bool default false,
  is_seed bool default false,
  status text default 'building',
  image_url text,
  famous_quote text,
  search_count int default 0,
  last_ingested_at timestamptz,
  created_at timestamptz default timezone('utc'::text, now())
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  athlete_id uuid references public.athletes(id) on delete cascade,
  mode text default 'chat',
  title text,
  created_at timestamptz default timezone('utc'::text, now()),
  updated_at timestamptz default timezone('utc'::text, now())
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid references public.conversations(id) on delete cascade,
  role text,
  content text,
  tokens_used int,
  created_at timestamptz default timezone('utc'::text, now())
);

create table if not exists public.sphere_posts (
  id uuid primary key default gen_random_uuid(),
  athlete_id uuid references public.athletes(id) on delete cascade,
  user_id uuid references public.users(id) on delete cascade,
  content text,
  post_type text default 'discussion',
  upvotes int default 0,
  created_at timestamptz default timezone('utc'::text, now())
);

create table if not exists public.user_achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  badge_id text,
  badge_name text,
  badge_description text,
  athlete_id uuid references public.athletes(id),
  earned_at timestamptz default timezone('utc'::text, now())
);

create table if not exists public.twin_battles (
  id uuid primary key default gen_random_uuid(),
  athlete1_id uuid references public.athletes(id) on delete cascade,
  athlete2_id uuid references public.athletes(id) on delete cascade,
  topic text,
  athlete1_response text,
  athlete2_response text,
  votes_athlete1 int default 0,
  votes_athlete2 int default 0,
  created_by uuid references public.users(id) on delete cascade,
  expires_at timestamptz,
  created_at timestamptz default timezone('utc'::text, now())
);

create table if not exists public.pipeline_jobs (
  id uuid primary key default gen_random_uuid(),
  athlete_id uuid references public.athletes(id) on delete cascade,
  status text default 'queued',
  current_stage text,
  progress_pct int default 0,
  chunks_added int default 0,
  sources_found text[],
  error_message text,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz default timezone('utc'::text, now())
);

-- Indexes
create index if not exists idx_athletes_slug on public.athletes (slug);
create index if not exists idx_athletes_status on public.athletes (status);
create index if not exists idx_messages_conversation_id on public.messages (conversation_id);
create index if not exists idx_sphere_posts_athlete_id on public.sphere_posts (athlete_id);
create index if not exists idx_pipeline_jobs_athlete_id on public.pipeline_jobs (athlete_id);

-- Supabase Realtime publication
do $$
begin
  if not exists (
    select 1 from pg_publication where pubname = 'supabase_realtime'
  ) then
    create publication supabase_realtime
      for table public.twin_battles, public.sphere_posts, public.pipeline_jobs;
  else
    alter publication supabase_realtime
      add table public.twin_battles, public.sphere_posts, public.pipeline_jobs;
  end if;
end
$$;

