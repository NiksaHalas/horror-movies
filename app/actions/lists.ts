"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ListType } from "@/lib/types";

export type ListResult = { error: string | null; inList: boolean };

export async function toggleList(
  movieId: number,
  listType: ListType,
  currentlyIn: boolean
): Promise<ListResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be logged in.", inList: currentlyIn };
  }

  if (currentlyIn) {
    const { error } = await supabase
      .from("user_movie_lists")
      .delete()
      .eq("user_id", user.id)
      .eq("movie_id", movieId)
      .eq("list_type", listType);
    if (error) return { error: error.message, inList: true };
  } else {
    const { error } = await supabase
      .from("user_movie_lists")
      .insert({ user_id: user.id, movie_id: movieId, list_type: listType });
    if (error) return { error: error.message, inList: false };
  }

  revalidatePath(`/movies/${movieId}`);
  revalidatePath("/watchlist");
  return { error: null, inList: !currentlyIn };
}
