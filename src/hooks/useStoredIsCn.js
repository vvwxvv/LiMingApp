"use client";

/**
 * Reads the stored language flag once on mount.
 *
 * System pages (error / 404) can render outside the language provider, so they
 * cannot call useFont/useLanguage context. This hook keeps the same isCn flag
 * without adding a second source of truth.
 */

import { useEffect, useState } from "react";

export default function useStoredIsCn() {
  const [isCn, setIsCn] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage init (client-only)
    try { setIsCn(localStorage.getItem("isCn") === "true"); } catch { /* private mode */ }
  }, []);
  return isCn;
}

