/**
 * useNewsSlugData - one news item, resolved from the bibliography collection.
 *
 * The /news list is a bibliography list (books, reviews, videos), so its detail
 * page must read the SAME collection. It used to render the exhibition detail
 * component and match against /api/exhibition, which has no records of its own:
 * every /news/<slug> therefore showed "not found".
 *
 * Matching mirrors the list: exact slug first, then a punctuation-insensitive
 * form, so /news/moss-and-ink-reviewed and Moss and Ink - reviewed both resolve.
 */
import { useEffect, useState } from "react";
import { slugify } from "@/utils/stringUtils";

const loose = (text) =>
  String(text ?? "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "");

export default function useNewsSlugData(slugParam, initialItem = null) {
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    // A Server Component may already have resolved this item.
    if (initialItem) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- early return (initialItem provided)
      setLoading(false);
      return undefined;
    }
    const raw = Array.isArray(slugParam) ? slugParam[0] : slugParam;
    const slug = raw ? decodeURIComponent(raw) : "";
    const controller = new AbortController();
    let cancelled = false;

    if (!slug) {
      setLoading(false);
      setNotFound(true);
      return () => controller.abort();
    }

    setLoading(true);
    setNotFound(false);

    (async () => {
      try {
        const res = await fetch("/api/bibliography", { cache: "no-store", signal: controller.signal });
        if (!res.ok) throw new Error("HTTP " + res.status);
        const json = await res.json();
        const list = Array.isArray(json?.data) ? json.data : [];
        const match =
          list.find((entry) => slugify(entry.title) === slug) ||
          list.find((entry) => loose(entry.title) === loose(slug)) ||
          null;
        if (cancelled) return;
        setItem(match);
        setNotFound(!match);
      } catch (error) {
        if (cancelled || controller.signal.aborted) return;
        console.error("[news] could not load the item", error?.message);
        setNotFound(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [slugParam, initialItem]);

  return { item, loading, notFound };
}
