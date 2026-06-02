"use client";

import { useTransition } from "react";
import { deleteReview } from "@/app/actions/reviews";

export default function DeleteReviewButton({ movieId }: { movieId: number }) {
  const [pending, start] = useTransition();
  return (
    <button
      onClick={() => start(() => deleteReview(movieId))}
      disabled={pending}
      className="text-xs text-muted hover:text-blood-bright underline underline-offset-2 disabled:opacity-50"
    >
      {pending ? "..." : "Delete"}
    </button>
  );
}
