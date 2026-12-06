"use client";

/**
 * LangAttribute — keeps <html lang> honest.
 *
 * The layout is a client component and the language lives in a cookie / local
 * storage read by LanguageProvider, so the server always renders lang="en".
 * This corrects it after hydration and on every toggle:
 *   - screen readers pick the right voice,
 *   - search engines record the actual content language,
 *   - CSS :lang() rules start working for Chinese.
 */

import { useContext, useEffect } from "react";
import { LanguageContext } from "@/components/contexts/LanguageContext";

export default function LangAttribute() {
  const { isCn } = useContext(LanguageContext);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.lang = isCn ? "zh-CN" : "en";
  }, [isCn]);

  return null;
}
