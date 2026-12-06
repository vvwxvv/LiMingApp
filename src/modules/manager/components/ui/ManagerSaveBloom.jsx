"use client";

/**
 * SaveBloom — the one-second "that went well" moment after a save.
 *
 * WHY  Filing a form should end with relief, not a silent dialog closing. For a
 *      low-frequency audience (artists) the reward matters more than the speed:
 *      a single ink-stroke check, drawn once, then it leaves.
 *
 * HOW  Pure CSS: the tick is an SVG path animated with stroke-dashoffset, the
 *      halo is a scale/fade ring. No JS timers, no layout work, and it stops
 *      under `prefers-reduced-motion`.
 *
 * USAGE  <SaveBloom show={savedAt > 0} label={isCn ? "已保存" : "Saved"} />
 */

import React from "react";

export default function SaveBloom({ show = false, label = "Saved", color = "currentColor", size = 44 }) {
  if (!show) return null;
  return (
    <span
      aria-live="polite"
      style={{ display: "inline-flex", alignItems: "center", gap: 8, color, verticalAlign: "middle" }}
    >
      <span className="sb-wrap" style={{ position: "relative", width: size, height: size, display: "inline-block" }}>
        <style>{`
          .sb-wrap .sb-ring {
            position: absolute; inset: 0; border: 1px solid currentColor; border-radius: 50%;
            opacity: 0; transform: scale(0.6);
            animation: sb-ring 900ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
          }
          .sb-wrap .sb-tick path {
            stroke-dasharray: 26; stroke-dashoffset: 26;
            animation: sb-draw 520ms 120ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
          }
          @keyframes sb-ring { 0% { opacity: 0.45; transform: scale(0.6); } 70% { opacity: 0.15; } 100% { opacity: 0; transform: scale(1.25); } }
          @keyframes sb-draw { to { stroke-dashoffset: 0; } }
          .sb-label { animation: sb-label 700ms 260ms ease-out both; }
          @keyframes sb-label { from { opacity: 0; transform: translateY(3px); } to { opacity: 1; transform: none; } }
          @media (prefers-reduced-motion: reduce) {
            .sb-wrap .sb-ring { animation: none; opacity: 0; }
            .sb-wrap .sb-tick path { animation: none; stroke-dashoffset: 0; }
            .sb-label { animation: none; }
          }
        `}</style>
        <span className="sb-ring" />
        <svg className="sb-tick" viewBox="0 0 24 24" width="100%" height="100%" fill="none"
          stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"
          style={{ position: "absolute", inset: 0 }}>
          <path d="M5 12.5 L10 17.5 L19 7.5" />
        </svg>
      </span>
      <span className="sb-label" style={{ fontSize: "var(--font-size-xs)", letterSpacing: "0.14em", textTransform: "uppercase" }}>
        {label}
      </span>
    </span>
  );
}

