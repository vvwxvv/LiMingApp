"use client";

/**
 * SystemMessage - the shell shared by the error and 404 pages.
 *
 * Presentational only: no context, no data, no fonts beyond the tokens. That
 * keeps it safe inside an error boundary and lets a theme swap (tokens.css)
 * restyle every system page at once. Actions are passed in, so the same shell
 * can serve a 404, a failed route, or a future "under maintenance" state.
 *
 * Props:
 *   eyebrow, title, body   strings (already resolved for the language)
 *   actions                [{ label, href } | { label, onClick }]
 *   footnote               small reference line (optional)
 */

import React from "react";
import Link from "next/link";

const linkBox = {
  padding: "calc(var(--space-2, 8px) + 2px) var(--space-4, 24px)",
  fontSize: "var(--font-size-sm, 12px)",
  lineHeight: 1.2,
  border: "1px solid var(--color-border, currentColor)",
  borderRadius: "var(--radius-0, 0px)",
  background: "transparent",
  color: "var(--color-fg, inherit)",
  textDecoration: "none",
  cursor: "pointer",
};

export default function SystemMessage({ eyebrow, title, body, actions = [], footnote }) {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "var(--space-3, 16px)",
        padding: "var(--space-5, 32px) var(--space-4, 24px)",
        textAlign: "center",
        background: "var(--color-bg)",
        color: "var(--color-fg)",
      }}
    >
      {eyebrow ? (
        <p style={{ fontSize: "var(--font-size-2xs)", letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--color-muted)", margin: 0 }}>
          {eyebrow}
        </p>
      ) : null}

      <h1 style={{ fontSize: "var(--font-size-lg, 18px)", fontWeight: 500, margin: 0, maxWidth: 560 }}>{title}</h1>

      {body ? (
        <p style={{ fontSize: "var(--font-size-sm, 12px)", color: "var(--color-muted)", maxWidth: 420, lineHeight: 1.7, margin: 0 }}>
          {body}
        </p>
      ) : null}

      {actions.length ? (
        <div style={{ display: "flex", gap: "var(--space-2, 8px)", marginTop: "var(--space-2, 8px)", flexWrap: "wrap", justifyContent: "center" }}>
          {actions.map((a) =>
            a.href ? (
              <Link key={a.label} href={a.href} style={linkBox}>{a.label}</Link>
            ) : (
              <button key={a.label} type="button" onClick={a.onClick} style={linkBox}>{a.label}</button>
            )
          )}
        </div>
      ) : null}

      {footnote ? (
        <p style={{ fontSize: "var(--font-size-2xs)", color: "var(--color-muted)", opacity: 0.6, margin: "var(--space-3, 16px) 0 0" }}>{footnote}</p>
      ) : null}
    </main>
  );
}

