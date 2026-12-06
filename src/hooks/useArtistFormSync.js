"use client";

import { useEffect } from "react";
import { getArtistNameFromEnv, shouldHideArtistField } from "@/utils/artistUtils";

/**
 * Artist sites keep a hidden `artist` field in sync with the database records
 * (About.artist / ArtistContact.artist_name). Shared by every manager form so
 * the rule lives in one place instead of one useEffect per form.
 */
export default function useArtistFormSync({ form, enabled = true, language }) {
  const locked = shouldHideArtistField();

  useEffect(() => {
    if (!locked || !enabled) return;
    const lang = String(language || form?.getValues?.("language") || "EN").toUpperCase();
    const value = getArtistNameFromEnv(lang);
    if (value && form?.getValues?.("artist") !== value) {
      form.setValue("artist", value, { shouldDirty: false, shouldValidate: false });
    }
  }, [locked, enabled, language, form]);
}
