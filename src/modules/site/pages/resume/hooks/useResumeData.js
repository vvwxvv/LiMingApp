// hooks/useResumeData.js
"use client";

import { useContext, useEffect, useMemo, useCallback, useState } from "react";
import { LanguageContext } from "@/components/contexts/LanguageContext";
import useData from "@/hooks/useData";
import { filterByLanguage } from "@/utils/filterByLanguage";
import { groupByType } from "@/modules/site/pages/resume/utils/resumeUtils";

/**
 * useResumeData
 * Fetches /api/resume, filters by the current language, and groups the entries
 * by `type` (the section heading) in first-seen order.
 */export default function useResumeData(initialData) {
  const { isCn } = useContext(LanguageContext);

  const { data: raw = [], isLoading, error, refetch } = useData("/api/resume", null, false, { initialData, skipInitialFetch: Array.isArray(initialData) });

  const [groupOrder, setGroupOrder] = useState([]);
  useEffect(() => {
    fetch("/api/meta", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { const g = j && (j.data || j).groupOrder; if (Array.isArray(g)) setGroupOrder(g); })
      .catch(() => {});
  }, []);

  const data = useMemo(() => filterByLanguage(raw, isCn), [raw, isCn]);
  const groups = useMemo(() => groupByType(data, groupOrder), [data, groupOrder]);

  const handleRetry = useCallback(() => refetch?.(), [refetch]);

  return {
    isCn,
    data,
    groups,
    isLoading,
    error,
    handleRetry,
    refetch: handleRetry,
  };
}
