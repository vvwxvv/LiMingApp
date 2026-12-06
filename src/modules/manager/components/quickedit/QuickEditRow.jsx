"use client";

/**
 * QuickEditRow — the text button that opens the in-place editor.
 *
 * Sits at the top of an expanded panel (under the title, above the detail
 * fields), separated by a hairline. Borderless: hover bolds the label, draws
 * the underline and gives a 1px shake, matching the manager row actions.
 */

import React from "react";
import styles from "./QuickEditRow.module.css";

export default function QuickEditRow({ onClick, isCn = false, style }) {
  const label = isCn ? "快速编辑" : "Quick edit";
  return (
    <div style={{ marginBottom: 14, ...style }}>
      <div style={{ height: 1, background: "currentColor", opacity: 0.18 }} />
      <div style={{ display: "flex", justifyContent: "flex-end", paddingTop: 8 }}>
        <button
          type="button"
          className={styles.row}
          data-testid="quick-edit"
          onClick={(e) => { e.stopPropagation(); onClick?.(); }}
          title={isCn ? "快速编辑这条记录" : "Quick edit this record"}
        >
          <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z" /><path d="M14 5l4 4" /></svg>
          <span>{label}</span>
        </button>
      </div>
    </div>
  );
}

