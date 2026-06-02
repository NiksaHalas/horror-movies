import { createClient } from "@/lib/supabase/server";
import Filters from "@/components/Filters";
import MovieCard from "@/components/MovieCard";
import RandomMovie from "@/components/RandomMovie";
import type { MovieListItem, Tag, RatingStats } from "@/lib/types";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ genre?: string; mood?: string }>;
}) {
  const { genre, mood } = await searchParams;
  const supabase = await createClient();

  const [{ data: subgenres }, { data: moods }, { data: movies }, { data: stats }] =
    await Promise.all([
      supabase.from("subgenres").select("id, name, slug").order("name"),
      supabase.from("moods").select("id, name, slug").order("name"),
      supabase
        .from("movies")
        .select(
          `id, title, release_year, director, synopsis, poster_url, runtime_min,
           age_rating, scare_level, created_at,
           movie_subgenres ( subgenres ( id, name, slug ) ),
           movie_moods ( moods ( id, name, slug ) )`
        )
        .order("title"),
      supabase.from("movie_rating_stats").select("movie_id, avg_rating, review_count"),
    ]);

  const ratingMap = new Map<number, RatingStats>(
    (stats ?? []).map((s) => [s.movie_id as number, s as RatingStats])
  );

  const all = (movies ?? []) as unknown as MovieListItem[];
  const filtered = all.filter((m) => {
    const genreOk =
      !genre || m.movie_subgenres.some((s) => s.subgenres?.slug === genre);
    const moodOk = !mood || m.movie_moods.some((x) => x.moods?.slug === mood);
    return genreOk && moodOk;
  });

  return (
    <div className="space-y-10">
      <section className="text-center pt-4">
        <h1 className="font-creep text-6xl sm:text-7xl text-blood-bright flicker">
          THE CRYPT
        </h1>
        <p className="text-muted mt-3 max-w-xl mx-auto">
          Horror recommendations for the brave. Filter by subgenre and mood, or
          let the hand in the box pick your fate.
        </p>
      </section>

      <RandomMovie />

      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-creep text-3xl text-bone">The Collection</h2>
          <Filters subgenres={(subgenres ?? []) as Tag[]} moods={(moods ?? []) as Tag[]} />
        </div>

        {filtered.length === 0 ? (
          <p className="text-muted py-12 text-center">
            Nothing crawls out of that combination. Try another.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {filtered.map((m) => (
              <MovieCard key={m.id} movie={m} rating={ratingMap.get(m.id)} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
