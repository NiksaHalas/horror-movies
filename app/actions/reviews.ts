"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type ReviewState = { error: string | null; ok: boolean };

export async function upsertReview(
  movieId: number,
  _prev: ReviewState,
  formData: FormData
): Promise<ReviewState> {
  const rating = Number(formData.get("rating"));
  const body = String(formData.get("body") ?? "").trim();

  if (!rating || rating < 1 || rating > 10) {
    return { error: "Pick a rating between 1 and 10.", ok: false };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You must be logged in.", ok: false };

  const { error } = await supabase.from("reviews").upsert(
    {
      user_id: user.id,
      movie_id: movieId,
      rating,
      body: body || null,
    },
    { onConflict: "user_id,movie_id" }
  );

  if (error) return { error: error.message, ok: false };

  revalidatePath(`/movies/${movieId}`);
  return { error: null, ok: true };
}

export async function deleteReview(movieId: number): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from("reviews")
    .delete()
    .eq("user_id", user.id)
    .eq("movie_id", movieId);

  revalidatePath(`/movies/${movieId}`);
}
