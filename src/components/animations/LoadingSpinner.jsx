import React from 'react';

/**
 * Ring loader. The ink comes from the token layer, so the spinner is black on
 * the light theme and white on the dark one without the component knowing.
 *
 * (It used to read a hex snapshot from a theme hook, which pinned the loader to
 * two colours and made it invisible to skin changes.)
 *
 * The four gradients are the same four as before - same stops, same offsets -
 * only the colour source changed.
 */
const RINGS = [
  { id: "gradient1", from: 0.1, mid: 0.8, to: 1, midOffset: "70%", r: 42, width: 3 },
  { id: "gradient2", from: 0.2, mid: 0.7, to: 0.9, midOffset: "60%", r: 35, width: 2.5 },
  { id: "gradient3", from: 0.3, mid: 0.6, to: 0.8, midOffset: "50%", r: 28, width: 2 },
  { id: "gradient4", from: 0.4, mid: 0.5, to: 0.7, midOffset: "40%", r: 20, width: 1.5 },
];

export default function LoadingSpinner({ size = 100, className = "" }) {
  const ink = "var(--color-fg)";

  return (
    <div
      className={`flex items-center justify-center bg-transparent ${className}`}
      style={{ backgroundColor: "transparent" }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        className="animate-spin bg-transparent"
        style={{ animation: "spin 1s linear infinite", backgroundColor: "transparent" }}
      >
        <defs>
          {RINGS.map((ring) => (
            <linearGradient key={ring.id} id={ring.id} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" style={{ stopColor: ink, stopOpacity: ring.from }} />
              <stop offset={ring.midOffset} style={{ stopColor: ink, stopOpacity: ring.mid }} />
              <stop offset="100%" style={{ stopColor: ink, stopOpacity: ring.to }} />
            </linearGradient>
          ))}
        </defs>

        {RINGS.map((ring) => (
          <circle
            key={ring.id}
            cx="50"
            cy="50"
            r={ring.r}
            fill="none"
            stroke={"url(#" + ring.id + ")"}
            strokeWidth={ring.width}
            strokeLinecap="round"
          />
        ))}
        <circle cx="50" cy="50" r="12" fill="none" stroke="url(#gradient4)" strokeWidth="1" strokeLinecap="round" />

        <style jsx>{`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}</style>
      </svg>
    </div>
  );
}
