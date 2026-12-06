// useBatchEditTokens.js
// Shared design-token hook for all batch-edit UI components.
// Import this wherever you need themed colours instead of hardcoding.
"use client";

import { useDarkMode }     from "@/hooks/useDarkMode";

/**
 * Returns a flat object of design tokens derived from the current
 * dark-mode state and reverse-theme colours.
 *
 * Usage:
 *   const tok = useBatchEditTokens();
 *   <Box sx={{ color: tok.text, background: tok.bgCard }} />
 */
export default function useBatchEditTokens() {
  const isDark = useDarkMode();
    return {
    isDark,
    text:        "var(--color-fg)",
    muted:       isDark ? "var(--text-primary)" : "var(--text-primary)",
    hint:        isDark ? "var(--text-primary)" : "var(--text-primary)",
    // Manager surfaces are intentionally transparent — borders carry the
    // structure, never filled grey/white blocks.
    bg:          "transparent",
    bgCard:      "transparent",
    bgHover:     "transparent",
    bgSelected:  "transparent",
    border:      "var(--color-border)",
    borderSoft:  "var(--hairline)",
    accentNew:   "var(--color-success)",
    accentEdit:  "var(--color-warning)",
    accentOrder: "var(--color-info)",
    bgOrder:     "transparent",
  };
}