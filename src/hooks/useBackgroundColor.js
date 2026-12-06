"use client";

import { useMemo } from "react";
import { usePathname } from "next/navigation";

/**
 * Which surface does this page paint?
 *
 * The hook answers that one question and nothing else. Colours come from the
 * token layer, so this file never needs to know what black or white means:
 * `var(--color-bg)` is white in the light theme and black in the dark one.
 *
 * History: this used to be 389 lines of ~30 identical "transparent" blocks, each
 * repeating `color: isDarkMode ? 'var(--color-bg)' : 'var(--color-fg)'`. Both consumers only ever
 * read `backgroundColor` and `getBackgroundStyle()`, so the rest was dead weight
 * that also pinned the site to two hard-coded colours. The test in
 * tests/use-background-color-tokens.test.mjs keeps it honest.
 *
 * @param {string|null} customColor - artist-chosen page tint (hex); only the page uses it
 * @param {Object}  options
 * @param {boolean} options.useCustomColor - honour customColor (default true)
 * @param {boolean} options.isDarkMode - kept for callers; the token layer already knows
 */
const useBackgroundColor = (customColor = null, options = {}) => {
  const { useCustomColor = true } = options;
  const pathname = usePathname();
  const isManagerPage = Boolean(pathname && pathname.includes("/manager"));

  // Only the page itself gets a background: a custom tint when the caller has
  // one, nothing inside the manager shell (the canvas owns that area), and the
  // theme background everywhere else.
  const backgroundColor = useMemo(() => {
    if (isManagerPage) return "transparent";
    if (useCustomColor && customColor) return customColor;
    return "var(--color-bg)";
  }, [customColor, useCustomColor, isManagerPage]);

  // Every nested surface is transparent: children inherit whatever the page set.
  // The parameter is accepted for call-site compatibility and ignored on purpose.
  const getBackgroundStyle = () => ({
    backgroundColor: "transparent",
    background: "transparent",
    color: "var(--color-fg)",
  });

  return { backgroundColor, getBackgroundStyle };
};

export default useBackgroundColor;
