"use client";

/**
 * HammerStrike — a reusable hammer that taps a surface and knocks dust off it.
 *
 * WHY  The under-construction screen needed a workshop beat, but a one-off
 *      animation inside that page could not be reused (empty states, "coming
 *      soon" blocks, a future maintenance banner). This is the animation as a
 *      component: geometry, swing and dust all live here.
 *
 * HOW  Pure CSS transform/opacity — no JS timer, no rAF, no layout work per
 *      frame, so it costs nothing on a phone. Everything is monochrome: the
 *      hammer and the dust inherit `color`, the spark is a hairline of it.
 *      `prefers-reduced-motion` stops it (and hides dust).
 *
 * USAGE
 *   <HammerStrike color={ink} size={56} speed={2.8} />
 *   <HammerStrike color="#000" size={40} dust={5} />
 *
 * The component is `position: relative` and paints inside its own box; place it
 * absolutely (or inline) wherever the strike should land.
 */

import React, { useId } from "react";

export default function HammerStrike({
  size = 56,
  color = "currentColor",
  speed = 2.8,
  dust = 8,
  spark = true,
  className = "",
  style = {},
}) {
  // Namespaced per instance so two hammers on one page keep their own delays.
  // React 19 ids look like "«r0»"; only [A-Za-z0-9_-] is a valid CSS ident, and
  // an invalid one silently kills the @keyframes — the animation would not run.
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const ns = `hs-${uid}`;
  // Keyframe selectors must be literal percentages — `calc()` there invalidates
  // the whole @keyframes and the animation silently does nothing.
  const hold = Math.round(Math.min(72, Math.max(50, 50 + (dust / 4) * 4)) * 10) / 10;
  const k1 = hold + 12;
  const k2 = hold + 18;
  const k3 = hold + 26;

  return (
    <span
      className={`${ns} ${className}`}
      aria-hidden="true"
      style={{ position: "relative", display: "inline-block", width: size, height: size, color, ...style }}
    >
      <style>{`
        .${ns} { --hs-speed: ${speed}s; }
        .${ns} .hs-head {
          position: absolute; left: 6%; bottom: 6%;
          width: 88%; height: 88%;
          transform-origin: 12% 84%;
          animation: ${ns}-swing var(--hs-speed) cubic-bezier(0.3, 0.7, 0.2, 1) infinite;
          will-change: transform;
        }
        @keyframes ${ns}-swing {
          0%, ${hold}% { transform: rotate(-34deg); }
          ${k1}% { transform: rotate(10deg); }
          ${k2}% { transform: rotate(2deg); }
          ${k3}%, 100% { transform: rotate(-34deg); }
        }
        .${ns} .hs-dust {
          position: absolute; left: 46%; bottom: 12%;
          width: 6%; height: 6%; min-width: 3px; min-height: 3px;
          border-radius: 50%; background: currentColor; opacity: 0;
          animation: ${ns}-puff var(--hs-speed) ease-out infinite;
          animation-delay: calc(var(--hs-speed) * 0.7);
          will-change: transform, opacity;
        }
        @keyframes ${ns}-puff {
          0%, 64% { opacity: 0; transform: translate3d(0, 0, 0) scale(0.4); }
          70%     { opacity: 0.8; transform: translate3d(calc(var(--dx) * 0.35), calc(var(--dy) * 0.35), 0) scale(1.15); }
          88%     { opacity: 0.32; transform: translate3d(var(--dx), var(--dy), 0) scale(0.95); }
          100%    { opacity: 0; transform: translate3d(calc(var(--dx) * 1.4), calc(var(--dy) * 1.2), 0) scale(0.7); }
        }
        .${ns} .hs-spark {
          position: absolute; left: 44%; bottom: 13%;
          width: 34%; height: 1px; background: currentColor;
          transform-origin: 0 50%; opacity: 0;
          animation: ${ns}-flash var(--hs-speed) ease-out infinite;
          animation-delay: calc(var(--hs-speed) * 0.7);
        }
        @keyframes ${ns}-flash {
          0%, 64% { opacity: 0; transform: rotate(0deg) scaleX(0.2); }
          69%     { opacity: 0.5; transform: rotate(-3deg) scaleX(1); }
          78%     { opacity: 0; transform: rotate(-3deg) scaleX(1.2); }
          100%    { opacity: 0; transform: rotate(0deg) scaleX(0.2); }
        }
        @media (prefers-reduced-motion: reduce) {
          .${ns} .hs-head, .${ns} .hs-dust, .${ns} .hs-spark { animation: none; }
          .${ns} .hs-dust, .${ns} .hs-spark { opacity: 0; }
        }
      `}</style>

      <span className="hs-head">
        <svg viewBox="0 0 64 64" width="100%" height="100%" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <path d="M13 41 L33 21" />
          <rect x="31" y="9" width="20" height="11" rx="1" transform="rotate(45 41 14.5)" fill="currentColor" stroke="none" />
          <path d="M12 39 l-5 5 5 5 5-5z" fill="currentColor" stroke="none" />
        </svg>
      </span>

      {Array.from({ length: Math.max(0, Math.min(10, dust)) }).map((_, i) => {
        const angle = (i / Math.max(1, dust)) * Math.PI + Math.PI * 0.9;
        const reach = 34 + (i % 3) * 8;
        return (
          <span
            key={i}
            className="hs-dust"
            style={{
              "--dx": `${Math.round(Math.cos(angle) * reach)}px`,
              "--dy": `${Math.round(Math.sin(angle) * reach * 0.55)}px`,
              animationDelay: `calc(var(--hs-speed) * 0.7 + ${(i * 0.03).toFixed(2)}s)`,
              width: `${5 + (i % 3)}%`,
              height: `${5 + (i % 3)}%`,
            }}
          />
        );
      })}

      {spark && <span className="hs-spark" />}
    </span>
  );
}

