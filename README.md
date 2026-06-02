# THE CRYPT

A horror movie recommendation web app. Browse a seeded catalog, filter by
subgenre and mood, let a creepy hand pick a random film for you, save favorites
and a watchlist, and leave ratings and reviews.

Built with Next.js 16 (App Router, React 19, TypeScript), Tailwind v4 and
Supabase (Postgres, Auth, Row Level Security).

## Stack notes

- Auth, data and security all run on Supabase. Every user table is protected
  by Row Level Security, so a user can only read and write their own favorites,
  watchlist and reviews. The movie catalog is public read.
- Sessions are kept fresh in `proxy.ts`. In Next 16 the old `middleware`
  convention was renamed to `proxy`, and `cookies()` is now async.
- The random picker calls the `random_movie()` Postgres function over RPC.

## Run it locally

1. Install dependencies:

   npm install

2. The Supabase project is already created and seeded. The keys are in
   `.env.local` (the publishable key is a public client key, safe to ship).
   If you ever recreate the project, run `supabase/schema.sql` in the Supabase
   SQL editor and update `.env.local`.

3. In Supabase: Authentication > Providers > Email, turn off "Confirm email"
   so you can sign up and log in instantly during the demo.

4. Start the dev server:

   npm run dev

   Open http://localhost:3000

## Project layout

- `app/page.tsx` home: hero, random picker, filters, movie grid
- `app/movies/[id]/page.tsx` movie detail, lists, reviews
- `app/watchlist/page.tsx` the user's favorites and watchlist (protected)
- `app/login`, `app/register` auth screens
- `app/actions/*` server actions for auth, lists and reviews
- `lib/supabase/*` browser client, server client, session proxy helper
- `components/RandomMovie.tsx` the creepy hand, box and face reveal
- `proxy.ts` session refresh and route protection
- `supabase/schema.sql` full database schema, RLS, triggers and seed data
