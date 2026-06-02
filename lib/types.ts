export type Movie = {
  id: number;
  title: string;
  release_year: number | null;
  director: string | null;
  synopsis: string | null;
  poster_url: string | null;
  runtime_min: number | null;
  age_rating: string | null;
  scare_level: number | null;
  created_at: string;
};

export type Tag = { id: number; name: string; slug: string };

export type RatingStats = {
  movie_id: number;
  avg_rating: number | null;
  review_count: number;
};

export type Review = {
  id: number;
  user_id: string;
  movie_id: number;
  rating: number;
  body: string | null;
  created_at: string;
  updated_at: string;
  profiles?: { username: string | null } | null;
};

// Shape returned by the catalog query on the home page
export type MovieListItem = Movie & {
  movie_subgenres: { subgenres: Tag | null }[];
  movie_moods: { moods: Tag | null }[];
};

export type ListType = "favorite" | "watchlist";
