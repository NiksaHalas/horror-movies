"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import type { Tag } from "@/lib/types";

export default function Filters({
  subgenres,
  moods,
}: {
  subgenres: Tag[];
  moods: Tag[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const currentGenre = params.get("genre") ?? "";
  const currentMood = params.get("mood") ?? "";

  function update(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    router.push(`${pathname}?${next.toString()}`);
  }

  const selectClass =
    "rounded border border-border bg-black/50 px-3 py-2 text-sm outline-none focus:border-blood-bright";

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="flex flex-col gap-1">
        <label className="text-[10px] uppercase tracking-wider text-muted">
          Subgenre
        </label>
        <select
          value={currentGenre}
          onChange={(e) => update("genre", e.target.value)}
          className={selectClass}
        >
          <option value="">All subgenres</option>
          {subgenres.map((g) => (
            <option key={g.slug} value={g.slug}>
              {g.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-[10px] uppercase tracking-wider text-muted">
          Mood
        </label>
        <select
          value={currentMood}
          onChange={(e) => update("mood", e.target.value)}
          className={selectClass}
        >
          <option value="">Any mood</option>
          {moods.map((m) => (
            <option key={m.slug} value={m.slug}>
              {m.name}
            </option>
          ))}
        </select>
      </div>

      {(currentGenre || currentMood) && (
        <button
          onClick={() => router.push(pathname)}
          className="text-sm text-muted hover:text-blood-bright underline underline-offset-4 pb-2"
        >
          Clear
        </button>
      )}
    </div>
  );
}
