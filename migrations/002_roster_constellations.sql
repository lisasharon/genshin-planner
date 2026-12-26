alter table genshin_rosters
  add column if not exists constellations jsonb not null default '{}'::jsonb;
