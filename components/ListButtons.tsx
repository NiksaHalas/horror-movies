"use client";

import { useState, useTransition } from "react";
import { toggleList } from "@/app/actions/lists";
import type { ListType } from "@/lib/types";

function Toggle({
  movieId,
  listType,
  initial,
  label,
  iconOn,
  iconOff,
}: {
  movieId: number;
  listType: ListType;
  initial: boolean;
  label: string;
  iconOn: string;
  iconOff: string;
}) {
  const [inList, setInList] = useState(initial);
  const [pending, start] = useTransition();

  function click() {
    start(async () => {
      const res = await toggleList(movieId, listType, inList);
      if (!res.error) setInList(res.inList);
    });
  }

  return (
    <button
      onClick={click}
      disabled={pending}
      className={`flex items-center gap-2 rounded px-4 py-2 text-sm border transition-colors disabled:opacity-50 ${
        inList
          ? "border-blood-bright bg-blood/20 text-blood-bright"
          : "border-border hover:border-blood-bright"
      }`}
    >
      <span>{inList ? iconOn : iconOff}</span>
      {inList ? `In ${label}` : `Add to ${label}`}
    </button>
  );
}

export default function ListButtons({
  movieId,
  isFavorite,
  isWatchlist,
}: {
  movieId: number;
  isFavorite: boolean;
  isWatchlist: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-3">
      <Toggle
        movieId={movieId}
        listType="favorite"
        initial={isFavorite}
        label="favorites"
        iconOn={"\u2665"}
        iconOff={"\u2661"}
      />
      <Toggle
        movieId={movieId}
        listType="watchlist"
        initial={isWatchlist}
        label="watchlist"
        iconOn={"\u2620"}
        iconOff={"\u271A"}
      />
    </div>
  );
}
