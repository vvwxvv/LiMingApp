"use client";

/**
 * MarkChips — a tiny, registry-driven read-only view of a record's marks.
 *
 * Editors can see at a glance which pages a record is hidden from and which
 * flags it carries, without opening the order pages. Labels come from the mark
 * registry (`utils/markRegistry`), so a new mark shows up here automatically.
 *
 * ⌀ Hidden on Artist Page Artist Name Hover Image +2
 *
 * `showToken` appends the raw token (e.g. `artist_hover_image`) so a manager
 * can tell two similar-looking marks apart at a glance.
 *
 * Never renders a raw object, tolerates unknown tokens and empty marks.
 */

import React, { useContext } from "react";
import { LanguageContext } from "@/components/contexts/LanguageContext";
import { markLabel, marksSummary } from "@/utils/mediaMarks";

const BASE = {
  display: "inline-flex",
  alignItems: "center",
  gap: 3,
  padding: "2px 7px",
  borderRadius: 999,
  fontSize: "var(--font-size-2xs)",
  lineHeight: 1.6,
  whiteSpace: "nowrap",
  border: "1px solid",
};

const STYLES = {
  value: { ...BASE, borderColor: "var(--hairline-quarter)", background: "var(--color-bg)", color: "var(--color-fg)" },
  hide: { ...BASE, borderColor: "color-mix(in srgb, var(--color-danger) 35%, transparent)", background: "color-mix(in srgb, var(--color-danger) 7%, transparent)", color: "var(--color-danger)" },
  flag: { ...BASE, borderColor: "color-mix(in srgb, var(--color-success) 35%, transparent)", background: "color-mix(in srgb, var(--color-success) 7%, transparent)", color: "var(--color-success)" },
  more: { ...BASE, borderColor: "var(--surface-1)", background: "var(--surface-1)", color: "var(--fg-55)" },
};

const TOKEN = {
  marginLeft: 4,
  fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
  fontSize: "var(--font-size-2xs)",
  opacity: 0.55,
};

export default function MarkChips({ mark, max = 4, showToken = false }) {
  const { isCn } = useContext(LanguageContext);
  const { value, hides, flags } = marksSummary(mark);

  const chips = [
    ...(value ? [{ kind: "value", token: null, text: value }] : []),
    ...hides.map((t) => ({ kind: "hide", token: t, text: markLabel(t, isCn) })),
    ...flags.map((t) => ({ kind: "flag", token: t, text: markLabel(t, isCn) })),
  ];

  if (!chips.length) return null;

  const shown = chips.slice(0, max);
  const rest = chips.length - shown.length;

  return (
    <span style={{ display: "inline-flex", flexWrap: "wrap", gap: 4, alignItems: "center" }}>
      {shown.map((chip, i) => (
        <span
          key={`${chip.kind}-${i}`}
          style={STYLES[chip.kind]}
          title={chip.token ? `${chip.text} · ${chip.token}` : chip.text}
        >
          {chip.kind === "hide" ? "⌀ " : chip.kind === "flag" ? "★ " : ""}
          {chip.text}
          {showToken && chip.token ? <span style={TOKEN}>{chip.token}</span> : null}
        </span>
      ))}
      {rest > 0 && (
        <span
          style={STYLES.more}
          title={chips.slice(max).map((c) => (c.token ? `${c.text} · ${c.token}` : c.text)).join("  |  ")}
        >
          +{rest}
        </span>
      )}
    </span>
  );
}
