"use client";

/**
 * PointerMotion — the page leans very slightly toward the cursor.
 *
 * Why: on a text/photo archive, scroll reveals get you the first impression,
 * but the page stops feeling alive the moment you stop scrolling. A 4-6px
 * parallax that follows the pointer keeps depth without ever moving layout.
 *
 * How it stays cheap (the part that is usually done wrong):
 *   - one pointermove listener for the whole page, values pushed through
 *     gsap.quickTo() (the documented fast path for mousemove);
 *   - only elements inside the viewport are updated, and only a few depths;
 *   - transform only; nothing here reads layout on every frame;
 *   - off for touch pointers, reduced motion, and the whole manager.
 */

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { loadGsap } from "./gsapReveal";
import { MOTION, secs } from "./motionSettings";

// Strength, depth and smoothing live in motionSettings.js -> MOTION.pointer.
// (The layer selectors stay here: they describe DOM, not feel.)
const POINTER_DEFAULTS = {
  get maxShift() { return MOTION.pointer.maxShift; },
  get depths() { return MOTION.pointer.depths; },
  get smooth() { return secs(MOTION.pointer.smooth); },
  get maxLayers() { return MOTION.pointer.maxLayers; },
};


/** Innermost text blocks: the element that owns the words, not its wrappers. */
function textBlocks() {
  const out = [];
  const all = document.querySelectorAll("p, div, li, blockquote");
  for (const el of all) {
    const text = (el.innerText || "").trim();
    if (text.length < 24) continue;
    // Skip wrappers: a child that repeats most of the text owns it instead.
    let wrapper = false;
    for (const child of el.children) {
      if ((child.innerText || "").trim().length >= text.length * 0.8) {
        wrapper = true;
        break;
      }
    }
    if (!wrapper) out.push(el);
  }
  return out;
}

// One query instead of three checks: a fine pointer that can actually hover,
// and a user who has not asked for reduced motion. Everything else (touch,
// hybrid laptops with the trackpad idle) stays still.
const POINTER_QUERY = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

const canFloat = () => {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  if (!MOTION.pointer.enabled) return false;
  return window.matchMedia(POINTER_QUERY).matches;
};

export default function PointerMotion() {
  const pathname = usePathname();
  const isManager = Boolean(pathname && pathname.startsWith("/manager"));

  useEffect(() => {
    if (isManager || !canFloat()) return undefined;

    let ctx = null;
    let cancelled = false;
    let raf = 0;
    let moves = null;
    let observer = null;

    const start = async () => {
      const { gsap } = await loadGsap();
      if (cancelled) return;

      // Created before any tween: gsap.context() collects what ctx.add() runs,
      // so unmounting mid-move reverts the quickTo tweens instead of leaking.
      ctx = gsap.context(() => {});
      const layers = [];
      const skipChrome = "nav, header, footer, aside, [data-no-pointer]";
      const tweens = (el) => ({
        x: gsap.quickTo(el, "x", { duration: POINTER_DEFAULTS.smooth, ease: "power3.out" }),
        y: gsap.quickTo(el, "y", { duration: POINTER_DEFAULTS.smooth, ease: "power3.out" }),
      });

      // Content arrives after the first paint (data fetch), so this runs again
      // whenever the page grows. Tagged nodes are skipped and the cap keeps a
      // long page cheap.
      const build = () => {
        Object.entries(POINTER_DEFAULTS.depths).forEach(([selector, depth]) => {
          document.querySelectorAll(selector).forEach((el) => {
            if (layers.length >= POINTER_DEFAULTS.maxLayers) return;
            if (el.hasAttribute("data-pointer-layer")) return;
            if (el.closest(skipChrome)) return;
            el.setAttribute("data-pointer-layer", "");
            layers.push({ el, depth, ...tweens(el) });
          });
        });
        for (const el of textBlocks()) {
          if (layers.length >= POINTER_DEFAULTS.maxLayers) break;
          if (el.hasAttribute("data-pointer-layer")) continue;
          if (el.closest(skipChrome)) continue;
          el.setAttribute("data-pointer-layer", "");
          layers.push({ el, depth: MOTION.pointer.textDepth, ...tweens(el) });
        }
      };

      ctx.add(build);
      if (!layers.length) return;

      const onMove = (event) => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          const nx = (event.clientX / window.innerWidth - 0.5) * 2;   // -1..1
          const ny = (event.clientY / window.innerHeight - 0.5) * 2;
          const viewportH = window.innerHeight;
          for (const layer of layers) {
            const rect = layer.el.getBoundingClientRect();
            if (rect.bottom < 0 || rect.top > viewportH) continue;
            const amount = POINTER_DEFAULTS.maxShift * layer.depth;
            layer.x(nx * amount);
            layer.y(ny * amount * 0.6);
          }
        });
      };

      moves = onMove;
      window.addEventListener("pointermove", onMove, { passive: true });

      observer = new MutationObserver(() => {
        if (layers.length < POINTER_DEFAULTS.maxLayers) ctx.add(build);
      });
      observer.observe(document.body, { childList: true, subtree: true });
    };
    start();

    return () => {
      cancelled = true;
      if (moves) window.removeEventListener("pointermove", moves);
      if (observer) observer.disconnect();
      if (raf) cancelAnimationFrame(raf);
      if (ctx) ctx.revert();
      document.querySelectorAll("[data-pointer-layer]").forEach((el) => {
        el.removeAttribute("data-pointer-layer");
        el.style.transform = "";
      });
    };
  }, [isManager]);

  return null;
}
