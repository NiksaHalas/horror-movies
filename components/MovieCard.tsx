import Link from "next/link";
import MoviePoster from "@/components/MoviePoster";
import type { MovieListItem } from "@/lib/types";

function ScareMeter({ level }: { level: number | null }) {
  const n = level ?? 0;
  return (
    <span title={`Scare level ${n}/5`} className="text-sm tracking-tight">
      {"\u2620".repeat(n)}
      <span className="opacity-25">{"\u2620".repeat(5 - n)}</span>
    </span>
  );
}

export default function MovieCard({
  movie,
  rating,
}: {
  movie: MovieListItem;
  rating?: { avg_rating: number | null; review_count: number };
}) {
  const subgenres = movie.movie_subgenres
    .map((s) => s.subgenres?.name)
    .filter(Boolean)
    .slice(0, 2);

  return (
    <Link
      href={`/movies/${movie.id}`}
      className="group overflow-hidden rounded-[8px] border border-border bg-card flex flex-col transition-colors hover:border-blood-bright texture-scratched-metal"
    >
      <div className="relative aspect-[2/3]">
        <MoviePoster src={movie.poster_url} title={movie.title} />
      </div>

      <div className="p-3 flex flex-col gap-1 min-h-[112px]">
        <h3 className="font-semibold leading-tight text-bone group-hover:text-blood-bright transition-colors">
          {movie.title}
        </h3>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
          <span>{movie.release_year}</span>
          <ScareMeter level={movie.scare_level} />
          {rating && rating.review_count > 0 && (
            <span className="text-bone/80">
              {"\u2605"} {rating.avg_rating} ({rating.review_count})
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-1 mt-1">
          {subgenres.map((g) => (
            <span
              key={g}
              className="text-[10px] uppercase tracking-wider rounded bg-blood/20 text-bone/80 px-1.5 py-0.5"
            >
              {g}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}
