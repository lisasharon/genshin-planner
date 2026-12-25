create table if not exists rosters (
  owner text primary key,
  owned jsonb not null default '[]'::jsonb,
  levels jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists rate_hits (
  id text primary key,
  owner text not null default '',
  bucket text not null,
  at_ms bigint not null
);

create index if not exists rate_hits_owner on rate_hits (owner, bucket, at_ms);
