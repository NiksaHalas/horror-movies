-- ============================================================
-- HORROR MOVIE APP  |  Supabase schema
-- Run this once in: Supabase Dashboard > SQL Editor > New query
-- Safe to re-run (policies and triggers are dropped first).
-- ============================================================


-- ------------------------------------------------------------
-- 1. CATALOG TABLES (the movie data)
-- ------------------------------------------------------------

create table if not exists public.movies (
  id           bigint generated always as identity primary key,
  title        text not null,
  release_year smallint,
  director     text,
  synopsis     text,
  poster_url   text,            -- leave null, UI renders a styled fallback
  runtime_min  smallint,
  age_rating   text,
  scare_level  smallint check (scare_level between 1 and 5),
  created_at   timestamptz not null default now()
);

create table if not exists public.subgenres (
  id   bigint generated always as identity primary key,
  name text not null,
  slug text not null unique
);

create table if not exists public.moods (
  id   bigint generated always as identity primary key,
  name text not null,
  slug text not null unique
);

-- many to many: a movie has several subgenres / moods
create table if not exists public.movie_subgenres (
  movie_id    bigint not null references public.movies(id) on delete cascade,
  subgenre_id bigint not null references public.subgenres(id) on delete cascade,
  primary key (movie_id, subgenre_id)
);

create table if not exists public.movie_moods (
  movie_id bigint not null references public.movies(id) on delete cascade,
  mood_id  bigint not null references public.moods(id) on delete cascade,
  primary key (movie_id, mood_id)
);


-- ------------------------------------------------------------
-- 2. USER TABLES
-- ------------------------------------------------------------

create table if not exists public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  username   text unique,
  avatar_url text,
  created_at timestamptz not null default now()
);

-- favorites and watchlist live in one table, separated by list_type
create table if not exists public.user_movie_lists (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references auth.users(id) on delete cascade,
  movie_id   bigint not null references public.movies(id) on delete cascade,
  list_type  text not null check (list_type in ('favorite','watchlist')),
  created_at timestamptz not null default now(),
  unique (user_id, movie_id, list_type)
);

-- rating and review combined, one per user per movie
create table if not exists public.reviews (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references auth.users(id) on delete cascade,
  movie_id   bigint not null references public.movies(id) on delete cascade,
  rating     smallint not null check (rating between 1 and 10),
  body       text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, movie_id)
);


-- ------------------------------------------------------------
-- 3. VIEW: average rating per movie
-- security_invoker so the caller RLS applies
-- ------------------------------------------------------------

create or replace view public.movie_rating_stats
with (security_invoker = true) as
select
  m.id                              as movie_id,
  round(avg(r.rating)::numeric, 1)  as avg_rating,
  count(r.id)                       as review_count
from public.movies m
left join public.reviews r on r.movie_id = m.id
group by m.id;


-- ------------------------------------------------------------
-- 4. RPC: pick one random movie (used by the creepy reveal)
-- ------------------------------------------------------------

create or replace function public.random_movie()
returns setof public.movies
language sql stable
as $$
  select * from public.movies order by random() limit 1;
$$;


-- ------------------------------------------------------------
-- 5. TRIGGERS
-- ------------------------------------------------------------

-- automatically create a profile row when a user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, username)
  values (new.id, split_part(new.email, '@', 1));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- keep reviews.updated_at fresh
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists reviews_set_updated_at on public.reviews;
create trigger reviews_set_updated_at
  before update on public.reviews
  for each row execute function public.set_updated_at();


-- ------------------------------------------------------------
-- 6. ROW LEVEL SECURITY
-- ------------------------------------------------------------

alter table public.movies          enable row level security;
alter table public.subgenres       enable row level security;
alter table public.moods           enable row level security;
alter table public.movie_subgenres enable row level security;
alter table public.movie_moods     enable row level security;
alter table public.profiles        enable row level security;
alter table public.user_movie_lists enable row level security;
alter table public.reviews         enable row level security;

-- catalog: readable by everyone (even logged out)
drop policy if exists "catalog read movies" on public.movies;
create policy "catalog read movies" on public.movies for select using (true);

drop policy if exists "catalog read subgenres" on public.subgenres;
create policy "catalog read subgenres" on public.subgenres for select using (true);

drop policy if exists "catalog read moods" on public.moods;
create policy "catalog read moods" on public.moods for select using (true);

drop policy if exists "catalog read movie_subgenres" on public.movie_subgenres;
create policy "catalog read movie_subgenres" on public.movie_subgenres for select using (true);

drop policy if exists "catalog read movie_moods" on public.movie_moods;
create policy "catalog read movie_moods" on public.movie_moods for select using (true);

-- profiles: public read, owner writes
drop policy if exists "profiles read" on public.profiles;
create policy "profiles read" on public.profiles for select using (true);

drop policy if exists "profiles insert own" on public.profiles;
create policy "profiles insert own" on public.profiles for insert with check (auth.uid() = id);

drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- lists: owner only
drop policy if exists "lists select own" on public.user_movie_lists;
create policy "lists select own" on public.user_movie_lists for select using (auth.uid() = user_id);

drop policy if exists "lists insert own" on public.user_movie_lists;
create policy "lists insert own" on public.user_movie_lists for insert with check (auth.uid() = user_id);

drop policy if exists "lists delete own" on public.user_movie_lists;
create policy "lists delete own" on public.user_movie_lists for delete using (auth.uid() = user_id);

-- reviews: public read, owner writes
drop policy if exists "reviews read" on public.reviews;
create policy "reviews read" on public.reviews for select using (true);

drop policy if exists "reviews insert own" on public.reviews;
create policy "reviews insert own" on public.reviews for insert with check (auth.uid() = user_id);

drop policy if exists "reviews update own" on public.reviews;
create policy "reviews update own" on public.reviews for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "reviews delete own" on public.reviews;
create policy "reviews delete own" on public.reviews for delete using (auth.uid() = user_id);


-- ------------------------------------------------------------
-- 7. SEED DATA
-- ------------------------------------------------------------

insert into public.subgenres (name, slug) values
  ('Slasher', 'slasher'),
  ('Supernatural', 'supernatural'),
  ('Psychological', 'psychological'),
  ('Paranormal', 'paranormal'),
  ('Zombie', 'zombie'),
  ('Monster', 'monster'),
  ('Folk Horror', 'folk-horror'),
  ('Found Footage', 'found-footage'),
  ('Cosmic Horror', 'cosmic-horror'),
  ('Body Horror', 'body-horror'),
  ('Demonic', 'demonic')
on conflict (slug) do nothing;

insert into public.moods (name, slug) values
  ('Atmospheric', 'atmospheric'),
  ('Jump Scare', 'jump-scare'),
  ('Disturbing', 'disturbing'),
  ('Suspenseful', 'suspenseful'),
  ('Gory', 'gory'),
  ('Creepy', 'creepy'),
  ('Dread', 'dread'),
  ('Gloomy', 'gloomy')
on conflict (slug) do nothing;

insert into public.movies (title, release_year, director, synopsis, runtime_min, age_rating, scare_level) values
  ('The Exorcist', 1973, 'William Friedkin', 'A young girl is possessed and two priests fight for her soul.', 122, 'R', 5),
  ('Hereditary', 2018, 'Ari Aster', 'A grieving family unravels a terrifying inherited fate.', 127, 'R', 5),
  ('The Shining', 1980, 'Stanley Kubrick', 'A winter caretaker descends into madness inside an empty hotel.', 146, 'R', 4),
  ('Get Out', 2017, 'Jordan Peele', 'A weekend with the family hides a sinister secret.', 104, 'R', 4),
  ('A Nightmare on Elm Street', 1984, 'Wes Craven', 'A killer hunts teenagers inside their dreams.', 91, 'R', 4),
  ('The Conjuring', 2013, 'James Wan', 'Paranormal investigators face a malevolent presence in a farmhouse.', 112, 'R', 4),
  ('It Follows', 2014, 'David Robert Mitchell', 'A relentless entity follows whoever carries a curse.', 100, 'R', 4),
  ('The Texas Chain Saw Massacre', 1974, 'Tobe Hooper', 'Friends stumble onto a family of cannibal killers.', 83, 'R', 4),
  ('The Thing', 1982, 'John Carpenter', 'An alien organism imitates its victims in an Antarctic base.', 109, 'R', 5),
  ('Midsommar', 2019, 'Ari Aster', 'A Swedish festival turns into a daylight nightmare.', 148, 'R', 4),
  ('Halloween', 1978, 'John Carpenter', 'An escaped killer stalks a small town on Halloween night.', 91, 'R', 4),
  ('The Babadook', 2014, 'Jennifer Kent', 'A widow and her son are tormented by a creature from a book.', 94, 'NR', 4),
  ('Sinister', 2012, 'Scott Derrickson', 'A writer finds home movies tied to a string of murders.', 110, 'R', 4),
  ('Train to Busan', 2016, 'Yeon Sang-ho', 'Passengers fight to survive a zombie outbreak on a train.', 118, 'NR', 4),
  ('The Witch', 2015, 'Robert Eggers', 'A Puritan family is torn apart by an evil in the woods.', 92, 'R', 4),
  ('The Ring', 2002, 'Gore Verbinski', 'A cursed tape kills its viewers seven days after watching.', 115, 'PG-13', 4)
on conflict do nothing;

-- movie to subgenre links
insert into public.movie_subgenres (movie_id, subgenre_id)
select m.id, s.id
from public.movies m
join public.subgenres s on true
where (m.title, s.slug) in (values
  ('The Exorcist','demonic'), ('The Exorcist','supernatural'),
  ('Hereditary','supernatural'), ('Hereditary','psychological'), ('Hereditary','demonic'),
  ('The Shining','psychological'), ('The Shining','supernatural'),
  ('Get Out','psychological'),
  ('A Nightmare on Elm Street','slasher'), ('A Nightmare on Elm Street','supernatural'),
  ('The Conjuring','paranormal'), ('The Conjuring','supernatural'), ('The Conjuring','demonic'),
  ('It Follows','supernatural'),
  ('The Texas Chain Saw Massacre','slasher'),
  ('The Thing','monster'), ('The Thing','body-horror'),
  ('Midsommar','folk-horror'), ('Midsommar','psychological'),
  ('Halloween','slasher'),
  ('The Babadook','psychological'), ('The Babadook','supernatural'),
  ('Sinister','supernatural'), ('Sinister','found-footage'),
  ('Train to Busan','zombie'),
  ('The Witch','folk-horror'), ('The Witch','supernatural'),
  ('The Ring','supernatural'), ('The Ring','paranormal')
)
on conflict do nothing;

-- movie to mood links
insert into public.movie_moods (movie_id, mood_id)
select m.id, mo.id
from public.movies m
join public.moods mo on true
where (m.title, mo.slug) in (values
  ('The Exorcist','disturbing'), ('The Exorcist','dread'),
  ('Hereditary','dread'), ('Hereditary','disturbing'), ('Hereditary','atmospheric'),
  ('The Shining','atmospheric'), ('The Shining','dread'),
  ('Get Out','suspenseful'), ('Get Out','creepy'),
  ('A Nightmare on Elm Street','jump-scare'), ('A Nightmare on Elm Street','gory'),
  ('The Conjuring','jump-scare'), ('The Conjuring','creepy'),
  ('It Follows','dread'), ('It Follows','atmospheric'),
  ('The Texas Chain Saw Massacre','gory'), ('The Texas Chain Saw Massacre','disturbing'),
  ('The Thing','gory'), ('The Thing','dread'),
  ('Midsommar','disturbing'), ('Midsommar','gloomy'),
  ('Halloween','suspenseful'), ('Halloween','creepy'),
  ('The Babadook','creepy'), ('The Babadook','gloomy'),
  ('Sinister','creepy'), ('Sinister','jump-scare'),
  ('Train to Busan','suspenseful'), ('Train to Busan','gory'),
  ('The Witch','atmospheric'), ('The Witch','gloomy'),
  ('The Ring','creepy'), ('The Ring','dread')
)
on conflict do nothing;

-- ============================================================
-- Done. Tables, security, functions and 16 seeded movies ready.
-- ============================================================
