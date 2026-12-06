"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * useManagerList — the one list fetch for manager pages.
 *
 * It keeps "the list is empty" and "the list did not load" apart. Before this,
 * a 401/429/network failure ended in setRows([]), so the page rendered a clean
 * empty table and the user had no way to tell data loss from a failed request.
 */
export default function useManagerList(endpoint) {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset error before fetch
    setError(null);
    (async () => {
      try {
        const res = await fetch(endpoint, { cache: "no-store" });
        if (cancelled) return;
        if (res.status === 401 || res.status === 403) { setError("auth"); return; }
        if (res.status === 429) { setError("busy"); return; }
        if (!res.ok) { setError("other"); return; }
        const json = await res.json();
        if (cancelled) return;
        setRows((Array.isArray(json) ? json : json.data) || []);
      } catch {
        if (!cancelled) setError("net");
      }
    })();
    return () => { cancelled = true; };
  }, [endpoint, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);

  return { rows, setRows, error, reload, loading: rows === null && !error };
}
