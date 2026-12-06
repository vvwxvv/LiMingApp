// One rule for every manager data page: a row shows only in its own language.
// No language tag -> EN (the site default). Use this in every manager layout so
// no single page can drift from the rule.
"use client";

import { useContext, useMemo } from "react";
import { LanguageContext } from "@/components/contexts/LanguageContext";

/** THE rule: strict match on the row's language; untagged rows are EN. */
export function inLanguage(row, isCn) {
  return String(row?.language || "EN").toUpperCase() === (isCn ? "CN" : "EN");
}

/** Pure helper: raw rows in, current-language rows out. */
export function filterByLanguage(rows, isCn) {
  return (rows || []).filter((r) => inLanguage(r, isCn));
}

/** Layout-level hook: give it raw rows, get the current language's rows. */
export default function useLanguageRows(rows) {
  const { isCn } = useContext(LanguageContext);
  return useMemo(() => filterByLanguage(rows, isCn), [rows, isCn]);
}
