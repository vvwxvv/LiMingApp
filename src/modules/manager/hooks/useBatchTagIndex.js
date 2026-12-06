"use client";

/**
 * useBatchTagIndex / makeTagResolvers
 *
 * Image, video and web rows carry a tag, not an artist. buildImageSourceIndex
 * turns a tag into the record it names (a work, or the exhibition that work was
 * in) and, through it, the artist(s). The batch pages use this to offer
 * "Artist" and "Work / Exhibition" as filters and as group-by dimensions.
 *
 * Two collections are enough for that question: works and shows. Pulling every
 * collection into a manager page would cost five requests for a dimension
 * almost nobody filters on.
 */

import { useMemo } from "react";
import useData from "@/hooks/useData";
import { buildImageSourceIndex } from "@/modules/site/pages/images/hooks/useImageSourceIndex";

/** Resolvers over a built index, ready for the facet configs. */
export function makeTagResolvers(index, isCn = false) {
  return {
    artistOf: (row) => index?.resolveImageSource?.(row)?.artists?.[0] || "",
    sourceOf: (row) => index?.resolveImageSource?.(row) || null,
    // single: a CN batch page shows 李明, an EN one shows Li Ming (no mixing).
    labelFor: (name) =>
      index?.labelFor?.(name, { lang: isCn ? "cn" : "en", single: true }) || name,
  };
}

export default function useBatchTagIndex() {
  const { data: artworks = [] } = useData("/api/artwork?fields=title,artist,related_exhibition");
  const { data: exhibitions = [] } = useData("/api/exhibition");

  return useMemo(
    () =>
      buildImageSourceIndex({
        artworks: Array.isArray(artworks) ? artworks : [],
        exhibitions: Array.isArray(exhibitions) ? exhibitions : [],
      }),
    [artworks, exhibitions]
  );
}

