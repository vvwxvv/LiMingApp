"use client";

import React, { useEffect, useState } from "react";

/**
 * CloseButton — one reusable X for every drawer, modal, lightbox and popup.
 *
 * Self-contained: all styling lives here (no external CSS needed).
 * - Transparent background (never a grey box).
 * - Hover: rotates 90 degrees (inline state transition).
 * - Colour: dark mode -> white, light mode -> black, unless a colour is passed.
 *   Pass color="#fff" when sitting on a dark backdrop.
 */
export default function CloseButton({ onClick, label = "Close", color, size = 34, style, className = "" }) {
  const [dark, setDark] = useState(false);
  const [hover, setHover] = useState(false);

  useEffect(() => {
    const el = document.documentElement;
    const read = () => {
      const t = el.getAttribute("data-theme");
      setDark(t === "dark" || el.classList.contains("dark"));
    };
    read();
    const obs = new MutationObserver(read);
    obs.observe(el, { attributes: true, attributeFilter: ["data-theme", "class"] });
    return () => obs.disconnect();
  }, []);

  const resolved = color || (dark ? "#ffffff" : "#0a0a0a");

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
      className={"ui-close" + (className ? " " + className : "")}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: size,
        height: size,
        padding: 0,
        margin: 0,
        background: "transparent",
        border: "none",
        borderRadius: 0,
        outline: "none",
        cursor: "pointer",
        color: resolved,
        filter: "drop-shadow(0 1px 2px rgba(0,0,0,.55))",
        transform: hover ? "rotate(90deg)" : "rotate(0deg)",
        transition: "transform .3s ease",
        ...style,
      }}
    >
      <svg
        viewBox="0 0 16 16"
        width={Math.round(size * 0.5)}
        height={Math.round(size * 0.5)}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="square"
        aria-hidden="true"
      >
        <path d="M2 2l12 12M14 2L2 14" />
      </svg>
    </button>
  );
}
