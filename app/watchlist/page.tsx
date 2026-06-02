import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import MovieCard from "@/components/MovieCard";
import type { MovieListItem } from "@/lib/types";

type Row = { list_type: "favorite" | "watchlist"; movies: MovieListItem | null };

export default async function WatchlistPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?redirect=/watchlist");

  const { data } = await supabase
    .from("user_movie_lists")
    .select(
      `list_type,
       movies (
         id, title, release_year, director, synopsis, poster_url, runtime_min,
         age_rating, scare_level, created_at,
         movie_subgenres ( subgenres ( id, name, slug ) ),
         movie_moods ( moods ( id, name, slug ) )
       )`
    )
    .eq("user_id", user.id);

  const rows = (data ?? []) as unknown as Row[];
  const favorites = rows.filter((r) => r.list_type === "favorite" && r.movies).map((r) => r.movies!);
  const watchlist = rows.filter((r) => r.list_type === "watchlist" && r.movies).map((r) => r.movies!);

  return (
    <div className="space-y-12">
      <h1 className="font-creep text-5xl text-blood-bright flicker">My Crypt</h1>

      <Section title="Favorites" icon={"\u2665"} movies={favorites} empty="No favorites yet. Go find something that haunts you." />
      <Section title="Watchlist" icon={"\u2620"} movies={watchlist} empty="Your watchlist is empty. The dark is patient." />
    </div>
  );
}

function Section({
  title,
  icon,
  movies,
  empty,
}: {
  title: string;
  icon: string;
  movies: MovieListItem[];
  empty: string;
}) {
  return (
    <section className="space-y-4">
      <h2 className="font-creep text-3xl text-bone">
        {icon} {title}
      </h2>
      {movies.length === 0 ? (
        <p className="text-muted">{empty}</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {movies.map((m) => (
            <MovieCard key={m.id} movie={m} />
          ))}
        </div>
      )}
    </section>
  );
}
