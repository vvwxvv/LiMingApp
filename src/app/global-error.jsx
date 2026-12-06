"use client";

/**
 * Last-resort boundary: the root layout itself failed, so this file owns the
 * html and body. Styling is tokens with fallbacks only - no imports from the
 * app, because whatever broke might be what it would import.
 */

import React from "react";
import { useEffect } from "react";
import reportClientError from "@/lib/reportClientError";
import { SYSTEM_MESSAGE as T } from "@/components/labels/system_labels";

export default function GlobalError({ error, reset }) {
  useEffect(() => {
    reportClientError(error, { digest: error && error.digest });
  }, [error]);

  return (
    <html lang="en">
      <body style={{ margin: 0, background: "var(--color-bg)", color: "var(--color-fg)", fontFamily: "Helvetica, Arial, sans-serif" }}>
        <main style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, padding: 24, textAlign: "center" }}>
          <h1 style={{ fontSize: "var(--font-size-lg, 18px)", fontWeight: 500, margin: 0 }}>{T.fatalTitle.en}</h1>
          <p style={{ fontSize: "var(--font-size-fine)", color: "var(--color-muted)", margin: 0 }}>{T.fatalBody.cn}</p>
          <button
            type="button"
            onClick={() => reset()}
            style={{
              marginTop: 8,
              padding: "calc(var(--space-2, 8px) + 2px) var(--space-4, 24px)",
              fontSize: "var(--font-size-sm, 12px)",
              background: "transparent",
              border: "1px solid var(--color-border)",
              borderRadius: "var(--radius-0, 0px)",
              color: "var(--color-fg)",
              cursor: "pointer",
            }}
          >
            {T.fatalReload.en} / {T.fatalReload.cn}
          </button>
          {error && error.digest ? <p style={{ fontSize: "var(--font-size-2xs)", opacity: 0.4 }}>ref: {error.digest}</p> : null}
        </main>
      </body>
    </html>
  );
}

