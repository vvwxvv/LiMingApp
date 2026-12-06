"use client";

import { useContext, useMemo, useCallback } from "react";
import { LanguageContext } from "@/components/contexts/LanguageContext";
import useData from "@/hooks/useData";
import useFont from '@/hooks/useFont';
import { filterByLanguage } from "@/utils/filterByLanguage";
import { pickGalleryAbout } from "@/utils/pickGalleryAbout";

/**
 * useAboutData
 *
 * Fetches About data and separates gallery from artist entries.
 *
 * ── Logic ───────────────────────────────────────────────────
 *   About.artist === "" or null  →  galleryAbout (public page)
 *   About.artist !== ""          →  artistAbouts (profiles)
 *
 * Returns:
 *   galleryAbout   – single About entry for gallery (artist empty)
 *   artistAbouts   – array of artist-profile About entries
 *   isLoading / error / refetch
 */
export default function useAboutData() {
  const { isCn } = useContext(LanguageContext);
  const { fontFamily } = useFont();

  const {
    data: raw = [],
    isLoading,
    error,
    refetch,
  } = useData("/api/about");

  // Language filter
  const filtered = useMemo(() => filterByLanguage(raw, isCn), [raw, isCn]);

  // Split: gallery (artist empty) vs artist profiles.
  //
  // The empty-artist rule assumed the gallery entry is the one without an artist
  // name. Real data does not always look like that: the current store has two
  // About rows, both with artist = "Li Ming", so the rule produced NO gallery
  // entry and /contact rendered "No about data available" while /about still had
  // a bio. Fall back to the first entry: a gallery page with one about block is
  // the normal case, and an empty page is never the right answer.
  const galleryAbout = useMemo(() => pickGalleryAbout(filtered), [filtered]);

  const artistAbouts = useMemo(
    () => filtered.filter((a) => a?.artist && a.artist.trim() !== ""),
    [filtered]
  );

  const handleRetry = useCallback(() => refetch?.(), [refetch]);

  return {
    isCn,
    fontFamily,
    galleryAbout,
    artistAbouts,
    data: filtered,
    isLoading,
    error,
    handleRetry,
    refetch: handleRetry,
  };
}
