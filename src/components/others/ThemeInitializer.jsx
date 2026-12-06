"use client";

import { useEffect } from "react";
import { useTheme } from "next-themes";

/**
 * Keeps the document in sync with the active theme.
 *
 * next-themes writes the `class` (and localStorage) by itself; this adds the
 * `data-theme` attribute our CSS keys off, on every resolved-theme change and on
 * a cross-tab storage event.
 *
 * It used to ALSO write the palette inline:
 *
 *   root.style.setProperty("--background-primary", isDark ? "var(--color-fg)" : "var(--color-bg)");
 *   root.style.setProperty("--text-primary", isDark ? "var(--color-bg)" : "var(--color-fg)");
 *
 * Inline styles beat every stylesheet, so those two lines silently overrode the
 * CSS palette - including tokens.css. Dark mode "worked" only because this code
 * replicated two colours; every other themed value stayed light. The palette now
 * lives in tokens.css + globals.css (one block per mode), so the attribute is all
 * this component has to set.
 */
const applyTheme = (theme) => {
  const isDark = theme === "dark";
  const root = document.documentElement;
  root.setAttribute("data-theme", isDark ? "dark" : "light");
  root.classList.toggle("dark", isDark);
  root.classList.toggle("light", !isDark);
};

export default function ThemeInitializer() {
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    try {
      applyTheme(resolvedTheme || localStorage.getItem("theme") || "light");
    } catch (error) {
      console.error("Theme initialization error:", error);
    }
  }, [resolvedTheme]);

  // Another tab switching the theme.
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === "theme" && e.newValue) applyTheme(e.newValue);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return null;
}
