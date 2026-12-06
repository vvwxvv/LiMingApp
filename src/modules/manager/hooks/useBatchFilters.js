"use client";

/**
 * useBatchFilters — the state half of the batch-edit filter bar.
 *
 * Three things kept apart:
 *   choice       the editor's facet selection (persisted per collection);
 *                null means "never chosen", so the app-type default applies
 *   enabledKeys  that choice filtered down to the facets this page actually has
 *   values       the chosen value per facet — never persisted, because a
 *                remembered filter that silently hides rows after a reload is a
 *                trap, not a convenience
 *
 * Defaults come from defaultFacetKeys(): an Artist Website starts without the
 * artist facet, a gallery starts with it.
 */

import { useCallback, useMemo, useState } from "react";
import {
  defaultFacetKeys,
  loadFacetKeys,
  saveFacetKeys,
} from "@/modules/manager/utils/batch_edit/batchFilterOptions";

export default function useBatchFilters(entity, specs = []) {
  const [choice, setChoice] = useState(() => loadFacetKeys(entity));
  const [values, setValues] = useState({});
  // Facets that pre-select a value (language): the page opens on the records of
  // the current UI language; picking another value — or All — is remembered for
  // the session only, so a reload is always "this language, everything".
  const [preset, setPreset] = useState({});

  // The selection is derived, not stored in an effect: no cascading render and
  // no moment where the toolbar shows facets the rows cannot answer.
  const enabledKeys = useMemo(() => {
    const available = new Set(specs.map((spec) => spec.key));
    const base = choice && choice.length ? choice : defaultFacetKeys(entity);
    return base.filter((k) => available.has(k));
  }, [choice, specs, entity]);

  const toggleKey = useCallback(
    (facetKey) => {
      const next = enabledKeys.includes(facetKey)
        ? enabledKeys.filter((k) => k !== facetKey)
        : [...enabledKeys, facetKey];
      saveFacetKeys(entity, next);
      setChoice(next);
      // Switching a facet off clears its value so it cannot keep hiding rows.
      setValues((prev) => {
        if (!(facetKey in prev)) return prev;
        const cleared = { ...prev };
        delete cleared[facetKey];
        return cleared;
      });
    },
    [entity, enabledKeys]
  );

  const setValue = useCallback((facetKey, nextValue) => {
    const isPreset = specs.some((spec) => spec.key === facetKey && spec.defaultValue);
    if (isPreset) {
      // "" means All: the editor explicitly wants both languages.
      setPreset((prev) => ({ ...prev, [facetKey]: nextValue ?? "" }));
      return;
    }
    setValues((prev) => {
      const next = { ...prev };
      if (nextValue === "" || nextValue === null || nextValue === undefined) {
        delete next[facetKey];
      } else {
        next[facetKey] = nextValue;
      }
      return next;
    });
  }, [specs]);

  const clear = useCallback(() => {
    setValues({});
    setPreset({});
  }, []);

  const activeSpecs = useMemo(
    () => specs.filter((spec) => enabledKeys.includes(spec.key)),
    [specs, enabledKeys]
  );

  const activeValues = useMemo(() => {
    const out = {};
    for (const spec of activeSpecs) {
      if (values[spec.key]) out[spec.key] = values[spec.key];
      else if (spec.defaultValue && !(spec.key in preset)) {
        out[spec.key] = spec.defaultValue;
      }
    }
    for (const spec of activeSpecs) {
      if (spec.defaultValue && spec.key in preset && preset[spec.key]) {
        out[spec.key] = preset[spec.key];
      }
    }
    return out;
  }, [activeSpecs, values, preset]);

  return {
    enabledKeys,
    values: activeValues,
    activeSpecs,
    activeCount: Object.keys(activeValues).length,
    setValue,
    toggleKey,
    clear,
  };
}

