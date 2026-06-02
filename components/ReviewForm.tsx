"use client";

import { useActionState, useState } from "react";
import { upsertReview, type ReviewState } from "@/app/actions/reviews";

const initial: ReviewState = { error: null, ok: false };

export default function ReviewForm({
  movieId,
  initialRating,
  initialBody,
}: {
  movieId: number;
  initialRating?: number;
  initialBody?: string | null;
}) {
  const action = upsertReview.bind(null, movieId);
  const [state, formAction, pending] = useActionState(action, initial);
  const [rating, setRating] = useState(initialRating ?? 7);

  return (
    <form action={formAction} className="space-y-4 rounded-xl border border-border bg-card/60 p-5">
      <h3 className="font-creep text-2xl text-blood-bright">
        {initialRating ? "Edit your verdict" : "Leave your verdict"}
      </h3>

      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-xs uppercase tracking-wider text-muted">
            Fear rating
          </label>
          <span className="text-blood-bright text-sm">
            {rating}/10 {"\u2620".repeat(Math.round(rating / 2))}
          </span>
        </div>
        <input
          name="rating"
          type="range"
          min={1}
          max={10}
          value={rating}
          onChange={(e) => setRating(Number(e.target.value))}
          className="blood-range w-full"
        />
      </div>

      <div>
        <label className="block text-xs uppercase tracking-wider text-muted mb-1">
          Your thoughts (optional)
        </label>
        <textarea
          name="body"
          rows={3}
          defaultValue={initialBody ?? ""}
          placeholder="What did it do to you?"
          className="w-full rounded border border-border bg-black/50 px-3 py-2 outline-none focus:border-blood-bright resize-none"
        />
      </div>

      {state.error && <p className="text-sm text-blood-bright">{state.error}</p>}
      {state.ok && <p className="text-sm text-green-400">Saved.</p>}

      <button
        type="submit"
        disabled={pending}
        className="rounded bg-blood px-5 py-2 text-sm font-semibold text-bone hover:bg-blood-bright transition-colors disabled:opacity-50"
      >
        {pending ? "..." : "Submit"}
      </button>
    </form>
  );
}
