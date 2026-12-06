"use client";

import React, { useContext } from "react";
import { LanguageContext } from "@/components/contexts/LanguageContext";
import HINTS from "@/data/manager_guide_field_hints.json";

// Field-level hint: a small "?" next to the label, sourced from JSON so the
// copy stays data (not code) and can be localised / edited without a rebuild.
const hintFor = (name, isCn) => {
  if (!name) return null;
  const h = HINTS.fields && HINTS.fields[name];
  if (!h) return null;
  return isCn ? h.cn || h.en : h.en || h.cn;
};

// Reusable FormField wrapper component
const FormField = ({ label, name, error, children, labelFontFamily }) => {
  const { isCn } = useContext(LanguageContext);
  const hint = hintFor(name, isCn);
  return (
    <div style={{ marginBottom: "16px" }}>
      {label && (
        <label
          style={{
            display: "block",
            marginBottom: "8px",
            fontWeight: "500",
            fontFamily: labelFontFamily,
            color: "var(--color-fg)",
          }}
        >
          {label}
          {hint ? (
            <span
              title={hint}
              aria-label={hint}
              style={{ marginLeft: "6px", cursor: "help", opacity: 0.5, fontWeight: 400, fontSize: "0.9em" }}
            >
              ?
            </span>
          ) : null}
        </label>
      )}
      {children}
      {error && (
        <div style={{ color: "var(--color-danger)", fontSize: "var(--font-size-sm)", marginTop: "4px", fontFamily: labelFontFamily }}>
          {error.message}
        </div>
      )}
    </div>
  );
};

export default FormField;
