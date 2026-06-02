import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import MoviePoster from "@/components/MoviePoster";
import ListButtons from "@/components/ListButtons";
import ReviewForm from "@/components/ReviewForm";
import DeleteReviewButton from "@/components/DeleteReviewButton";
import type { MovieListItem, Review } from "@/lib/types";

export default async function MoviePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const movieId = Number(id);
  if (!Number.isInteger(movieId)) notFound();

  const supabase = await createClient();

  const { data: movieData } = await supabase
    .from("movies")
    .select(
      `id, title, release_year, director, synopsis, poster_url, runtime_min,
       age_rating, scare_level, created_at,
       movie_subgenres ( subgenres ( id, name, slug ) ),
       movie_moods ( moods ( id, name, slug ) )`
    )
    .eq("id", movieId)
    .single();

  if (!movieData) notFound();
  const movie = movieData as unknown as MovieListItem;

  const [{ data: stats }, { data: reviewRows }, { data: auth }] =
    await Promise.all([
      supabase
        .from("movie_rating_stats")
        .select("avg_rating, review_count")
        .eq("movie_id", movieId)
        .single(),
      supabase
        .from("reviews")
        .select("id, user_id, movie_id, rating, body, created_at, updated_at")
        .eq("movie_id", movieId)
        .order("created_at", { ascending: false }),
      supabase.auth.getUser(),
    ]);

  const reviews = (reviewRows ?? []) as Review[];
  const user = auth.user;

  // Map usernames for the reviewers.
  const userIds = [...new Set(reviews.map((r) => r.user_id))];
  let nameMap = new Map<string, string | null>();
  if (userIds.length > 0) {
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, username")
      .in("id", userIds);
    nameMap = new Map((profiles ?? []).map((p) => [p.id as string, p.username]));
  }

  // Logged in user state: their lists and their own review.
  let isFavorite = false;
  let isWatchlist = false;
  if (user) {
    const { data: lists } = await supabase
      .from("user_movie_lists")
      .select("list_type")
      .eq("user_id", user.id)
      .eq("movie_id", movieId);
    isFavorite = (lists ?? []).some((l) => l.list_type === "favorite");
    isWatchlist = (lists ?? []).some((l) => l.list_type === "watchlist");
  }
  const ownReview = user ? reviews.find((r) => r.user_id === user.id) : undefined;

  const subgenres = movie.movie_subgenres.map((s) => s.subgenres).filter(Boolean);
  const moods = movie.movie_moods.map((m) => m.moods).filter(Boolean);

  return (
    <div className="space-y-10">
      <Link href="/" className="text-sm text-muted hover:text-blood-bright">
        &larr; Back to the crypt
      </Link>

      <div className="grid md:grid-cols-[260px_1fr] gap-8">
        <div className="relative aspect-[2/3] rounded-[8px] overflow-hidden border border-border texture-scratched-metal">
          <MoviePoster src={movie.poster_url} title={movie.title} />
        </div>

        <div className="space-y-4">
          <h1 className="font-creep text-5xl text-blood-bright">{movie.title}</h1>
          <p className="text-muted">
            {movie.release_year} {"//"} {movie.director} {"//"} {movie.runtime_min} min {"//"}{" "}
            {movie.age_rating}
          </p>
          <p className="text-lg">
            <span className="text-muted text-sm uppercase tracking-wider mr-2">
              Scare level
            </span>
            <span className="text-blood-bright">
              {"\u2620".repeat(movie.scare_level ?? 0)}
              <span className="opacity-25">
                {"\u2620".repeat(5 - (movie.scare_level ?? 0))}
              </span>
            </span>
          </p>

          {stats && stats.review_count > 0 && (
            <p>
              {"\u2605"} {stats.avg_rating} / 10 from {stats.review_count}{" "}
              {stats.review_count === 1 ? "verdict" : "verdicts"}
            </p>
          )}

          <p className="text-bone/90 leading-relaxed">{movie.synopsis}</p>

          <div className="flex flex-wrap gap-2 pt-1">
            {subgenres.map((g) => (
              <span key={g!.slug} className="text-xs uppercase tracking-wider rounded bg-blood/20 px-2 py-1">
                {g!.name}
              </span>
            ))}
            {moods.map((m) => (
              <span key={m!.slug} className="text-xs uppercase tracking-wider rounded border border-border px-2 py-1 text-muted">
                {m!.name}
              </span>
            ))}
          </div>

          <div className="pt-3">
            {user ? (
              <ListButtons movieId={movie.id} isFavorite={isFavorite} isWatchlist={isWatchlist} />
            ) : (
              <p className="text-sm text-muted">
                <Link href="/login" className="text-blood-bright hover:underline">
                  Enter the crypt
                </Link>{" "}
                to save this and leave a verdict.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="space-y-5">
        <h2 className="font-creep text-3xl text-bone">Verdicts</h2>

        {user && (
          <ReviewForm
            movieId={movie.id}
            initialRating={ownReview?.rating}
            initialBody={ownReview?.body}
          />
        )}

        {reviews.length === 0 ? (
          <p className="text-muted">No one has dared to speak yet.</p>
        ) : (
          <ul className="space-y-3">
            {reviews.map((r) => (
              <li key={r.id} className="rounded-lg border border-border bg-card/50 p-4">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">
                    {nameMap.get(r.user_id) ?? "anonymous"}
                  </span>
                  <span className="text-blood-bright text-sm">
                    {r.rating}/10 {"\u2620".repeat(Math.round(r.rating / 2))}
                  </span>
                </div>
                {r.body && <p className="text-bone/80 mt-2 text-sm">{r.body}</p>}
                {user && user.id === r.user_id && (
                  <div className="mt-2">
                    <DeleteReviewButton movieId={movie.id} />
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
