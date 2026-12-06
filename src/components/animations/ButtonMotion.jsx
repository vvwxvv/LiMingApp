"use client";

/**
 * ButtonMotion — press + magnetic feel for real buttons.
 *
 * What makes a button feel alive (and what does not):
 *   - press: a short, firm scale-down and a spring back. Instant, no delay.
 *   - magnetic: on desktop only, the button drifts a couple of pixels toward
 *     the cursor while hovered, then returns home. Max 4px — a bigger number
 *     reads as a toy.
 *   - both are transform-only and driven by gsap.quickTo (the documented fast
 *     path for pointer events), so a fast mouse cannot queue hundreds of tweens.
 *
 * Scope: public pages. The manager has its own hover language (hover.css).
 */

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { loadGsap, prefersReducedMotion } from "./gsapReveal";
import { MOTION, secs } from "./motionSettings";

// Feel of the press/magnet lives in motionSettings.js -> MOTION.button.
const BUTTON_DEFAULTS = {
  get pressScale() { return MOTION.button.pressScale; },
  get pressMs() { return secs(MOTION.button.pressMs); },
  get releaseMs() { return secs(MOTION.button.releaseMs); },
  get pull() { return MOTION.button.pull; },
  get pullMs() { return secs(MOTION.button.pullMs); },
};

const canFeel = () => {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  if (!MOTION.button.enabled) return false;
  return !window.matchMedia("(pointer: coarse)").matches && !prefersReducedMotion();
};

export default function ButtonMotion() {
  const pathname = usePathname();
  const isManager = Boolean(pathname && pathname.startsWith("/manager"));

  useEffect(() => {
    if (isManager || !canFeel()) return undefined;

    let ctx = null;
    let cancelled = false;
    const wired = new WeakSet();

    const start = async () => {
      const { gsap } = await loadGsap();
      if (cancelled) return;

      const wire = (el) => {
        if (wired.has(el)) return;
        if (el.closest("nav, header, footer, aside, [data-no-motion]")) return;
        if (el.getAttribute("aria-hidden") === "true") return;
        wired.add(el);
        el.setAttribute("data-button-motion", "");
        const toX = gsap.quickTo(el, "x", { duration: BUTTON_DEFAULTS.pullMs, ease: "power3.out" });
        const toY = gsap.quickTo(el, "y", { duration: BUTTON_DEFAULTS.pullMs, ease: "power3.out" });

        el.addEventListener("pointermove", (event) => {
          const rect = el.getBoundingClientRect();
          const dx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
          const dy = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
          toX(dx * BUTTON_DEFAULTS.pull);
          toY(dy * BUTTON_DEFAULTS.pull);
        });
        el.addEventListener("pointerleave", () => {
          toX(0);
          toY(0);
          gsap.to(el, { scale: 1, duration: BUTTON_DEFAULTS.releaseMs, ease: "power3.out" });
        });
        el.addEventListener("pointerdown", () => {
          gsap.to(el, { scale: BUTTON_DEFAULTS.pressScale, duration: BUTTON_DEFAULTS.pressMs, ease: "power2.out" });
        });
        el.addEventListener("pointerup", () => {
          gsap.to(el, { scale: 1, duration: BUTTON_DEFAULTS.releaseMs, ease: "elastic.out(1, 0.5)" });
        });
        el.addEventListener("pointercancel", () => {
          gsap.to(el, { scale: 1, x: 0, y: 0, duration: BUTTON_DEFAULTS.releaseMs });
        });
      };

      const scan = () => {
        document.querySelectorAll("button, a[role='button'], .MuiButtonBase-root").forEach(wire);
      };
      scan();
      ctx = gsap.context(() => {});
      const observer = new MutationObserver(scan);
      observer.observe(document.body, { childList: true, subtree: true });
      ctx.__observer = observer;
    };

    start();

    return () => {
      cancelled = true;
      if (ctx && ctx.__observer) ctx.__observer.disconnect();
      if (ctx) ctx.revert();
      document.querySelectorAll("[data-button-motion]").forEach((el) => {
        el.removeAttribute("data-button-motion");
        el.style.transform = "";
      });
    };
  }, [isManager]);

  return null;
}
