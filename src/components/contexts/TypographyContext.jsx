"use client";

/**
 * TypographyProvider — one place that knows the saved type settings.
 *
 * The settings live in the Meta document (edited at /manager/typography), so
 * the whole site — public pages, manager lists, footers — reads the SAME
 * values. Components ask for a role and get a family, a size and a
 * line-height; they never invent numbers of their own.
 */

import React, { createContext, useContext, useEffect, useMemo } from "react";
import useSiteMeta from "@/hooks/useSiteMeta";
import { LanguageContext } from "@/components/contexts/LanguageContext";
import {
  DEFAULT_TYPOGRAPHY,
  normalizeTypography,
  resolveFontFamily,
  typographyCss,
} from "@/lib/typography";

const TypographyContext = createContext(DEFAULT_TYPOGRAPHY);

export function TypographyProvider({ children }) {
  // pageLoad:false — typography must never hold the page-load gate hostage.
  const { meta } = useSiteMeta({ pageLoad: false });
  const { isCn } = useContext(LanguageContext);
  const settings = useMemo(
    () => normalizeTypography(meta?.typography),
    [meta?.typography]
  );
  const css = typographyCss(settings, isCn ? "zh" : "en");

  // Mirror onto :root so plain CSS (and any non-React surface) can use them.
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--font-zh", resolveFontFamily("body", "zh", settings.site.families));
    root.style.setProperty("--font-en", resolveFontFamily("body", "en", settings.site.families));

  }, [settings]);

  return (
    <TypographyContext.Provider value={settings}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      {children}
    </TypographyContext.Provider>
  );
}

/** The full saved settings: { families, roles }. */
export const useTypeSettings = () => useContext(TypographyContext);

