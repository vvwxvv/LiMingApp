"use client";

/**
 * ScrollProgress — a 1px reading progress line.
 *
 * Why: the artworks list runs to 118 works. On a list that long the reader has
 * no idea how much is left; a hairline at the top answers that in one glance
 * and costs one passive listener.
 *
 * Rules kept (docs/research/GSAP_LENIS_NOTES_2026-11-27.md):
 *   - only transform changes (scaleX), never width, so the browser never lays
 *     out during scroll;
 *   - the scroll handler is passive and coalesced into requestAnimationFrame;
 *   - the bar is aria-hidden: it is a reading aid, not content;
 *   - removed on unmount, listener included.
 */
import { useEffect, useRef } from "react";
import { motionOn } from "./motionSettings";

export default function ScrollProgress() {
  const ref = useRef(null);

  useEffect(() => {
    const bar = ref.current;
    if (!bar || !motionOn("progress")) return undefined;

    let frame = 0;
    const paint = () => {
      frame = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(paint);
    };

    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-scroll-progress=""
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        height: "1px",
        background: "var(--color-fg)",
        opacity: 0.5,
        transform: "scaleX(0)",
        transformOrigin: "0 50%",
        pointerEvents: "none",
        zIndex: 1200,
      }}
    />
  );
}
