create table if not exists genshin_rosters (
  user_id text primary key,
  owned jsonb not null default '[]'::jsonb,
  levels jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
