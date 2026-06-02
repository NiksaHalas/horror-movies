"use client";

import { useEffect, useState } from "react";
import PosterFallback from "@/components/PosterFallback";

const WIKI_POSTER_SLUGS: Record<string, string> = {
  "The Exorcist": "The_Exorcist",
  Hereditary: "Hereditary_(film)",
  "The Shining": "The_Shining_(film)",
  "Get Out": "Get_Out",
  "A Nightmare on Elm Street": "A_Nightmare_on_Elm_Street",
  "The Conjuring": "The_Conjuring",
  "It Follows": "It_Follows",
  "The Texas Chain Saw Massacre": "The_Texas_Chain_Saw_Massacre",
  "The Thing": "The_Thing_(1982_film)",
  Midsommar: "Midsommar",
  Halloween: "Halloween_(1978_film)",
  "The Babadook": "The_Babadook",
  Sinister: "Sinister_(film)",
  "Train to Busan": "Train_to_Busan",
  "The Witch": "The_Witch_(2015_film)",
  "The Ring": "The_Ring_(2002_film)",
};

export default function MoviePoster({
  src,
  title,
}: {
  src: string | null;
  title: string;
}) {
  const [wikiPoster, setWikiPoster] = useState<{
    title: string;
    src: string;
  } | null>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  useEffect(() => {
    if (src) return;

    const slug = WIKI_POSTER_SLUGS[title];
    if (!slug) return;

    const controller = new AbortController();

    async function resolvePoster() {
      try {
        const response = await fetch(
          `https://en.wikipedia.org/api/rest_v1/page/summary/${slug}`,
          { signal: controller.signal }
        );
        if (!response.ok) return;

        const data = (await response.json()) as {
          originalimage?: { source?: string };
          thumbnail?: { source?: string };
        };
        const nextSrc = data.originalimage?.source ?? data.thumbnail?.source;
        if (nextSrc) setWikiPoster({ title, src: nextSrc });
      } catch {
        return;
      }
    }

    void resolvePoster();

    return () => controller.abort();
  }, [src, title]);

  const resolvedSrc = src ?? (wikiPoster?.title === title ? wikiPoster.src : null);

  if (!resolvedSrc || failedSrc === resolvedSrc) {
    return <PosterFallback title={title} className="absolute inset-0" />;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={resolvedSrc}
      alt={title}
      className="absolute inset-0 h-full w-full object-cover"
      onError={() => setFailedSrc(resolvedSrc)}
    />
  );
}
