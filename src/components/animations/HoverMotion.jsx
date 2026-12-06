"use client";

/**
 * HoverMotion — the manager's single hover behaviour.
 *
 * Mounted once (see app/layout.jsx). On /manager/* it:
 *   1. tags the scope and every link / button / menuitem so hover.css knows
 *      where the hairline lives;
 *   2. on pointerenter runs a GSAP timeline — line 0 -> 1 (power3.out),
 *      a 2px shake, and a bold label — and reverses it on leave;
 *   3. keeps tagging elements React renders later (drawers, menus, dialogs).
 *
 * Nothing here touches background colours; the CSS forces transparent on
 * hover so no element ever turns grey.
 */

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { loadGsap, prefersReducedMotion } from "./gsapReveal";
import { MOTION, secs } from "./motionSettings";

const HOVER_SELECTOR = 'a, button, [role="button"], [role="menuitem"], [role="option"]';
const SKIP_SELECTOR = '[data-no-gs-hover], input, textarea, select';
// Line speed, shake and bold live in motionSettings.js -> MOTION.hover.
const HOVER_DEFAULTS = {
  get lineMs() { return secs(MOTION.hover.lineMs); },
  get shakePx() { return MOTION.hover.shakePx; },
  get shakeMs() { return secs(MOTION.hover.shakeMs); },
};

export default function HoverMotion() {
  const pathname = usePathname();
  const active = Boolean(pathname && pathname.startsWith("/manager")) && MOTION.hover.enabled;

  useEffect(() => {
    if (!active) return undefined;
    const root = document.body;
    root.setAttribute("data-gs-scope", "manager");

    let ctx = null;
    let cancelled = false;
    const tagged = new WeakSet();

    // Menu rows have no label span: wrap their text so the hover line measures
    // the words instead of the whole row (this is what "the line is longer than
    // the box" looked like inside filter dropdowns).
    const wrapTextTarget = (el) => {
      if (!el.closest('[role="listbox"], [role="menu"]')) return;
      if (el.querySelector(".gs-line-target")) return;
      const textNode = Array.from(el.childNodes).find(
        (n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim()
      );
      if (!textNode) return;
      const span = document.createElement("span");
      span.className = "gs-line-target";
      textNode.replaceWith(span);
      span.appendChild(textNode);
      el.setAttribute("data-gs-line", "text");
    };

    // The underline belongs to words. An icon-only control has nowhere to draw
    // it and reads as a stray line, so only elements with visible text get the
    // hairline; icon controls carry data-no-gs-hover and their own feedback.
    const hasVisibleText = (el) => el.textContent.replace(/\s+/g, "").length > 0;

    const tag = () => {
      root.querySelectorAll(HOVER_SELECTOR).forEach((el) => {
        if (tagged.has(el) || el.matches(SKIP_SELECTOR)) return;
        if (!hasVisibleText(el)) {
          // Icon-only control: no words to underline. Mark it so hover.css can
          // thicken and shake the glyph instead. Only latch once the glyph is
          // actually there — hydration renders the svg a tick after the button,
          // and latching early left most icons unmarked.
          if (el.querySelector("svg")) {
            el.setAttribute("data-gs-icon", "");
            tagged.add(el);
          }
          return;
        }
        tagged.add(el);
        wrapTextTarget(el);
        el.setAttribute("data-gs-hover", "");
      });
    };

    const run = async () => {
      const { gsap } = await loadGsap();
      if (cancelled) return;
      ctx = gsap.context(() => {
        const enter = (event) => {
          const el = event.target?.closest?.(HOVER_SELECTOR);
          if (!el || !el.hasAttribute("data-gs-hover") || prefersReducedMotion()) return;
          el.classList.add("gs-hovering");
          if (!MOTION.hover.bold) el.classList.add("gs-no-bold");
          gsap.to(el, { "--gs-ul": 1, duration: HOVER_DEFAULTS.lineMs, ease: "power3.out", overwrite: "auto" });
          gsap.fromTo(
            el,
            { x: 0 },
            {
              keyframes: [
                { x: -HOVER_DEFAULTS.shakePx, duration: HOVER_DEFAULTS.shakeMs / 4 },
                { x: HOVER_DEFAULTS.shakePx, duration: HOVER_DEFAULTS.shakeMs / 2 },
                { x: 0, duration: HOVER_DEFAULTS.shakeMs / 4 },
              ],
              overwrite: "auto",
            }
          );
        };
        const reset = (el) => {
          if (!el) return;
          el.classList.remove("gs-hovering");
          el.classList.remove("gs-no-bold");
          if (prefersReducedMotion()) return;
          gsap.to(el, { "--gs-ul": 0, duration: HOVER_DEFAULTS.lineMs * 0.7, ease: "power2.in", overwrite: "auto" });
        };
        const leave = (event) => {
          const el = event.target?.closest?.(HOVER_SELECTOR);
          if (!el || !el.hasAttribute("data-gs-hover")) return;
          reset(el);
        };
        // Any of these means the pointer is no longer reliably on the element:
        // a cancelled pointer (touch / scroll), the window losing focus, or the
        // cursor leaving the document. Clear every lingering line.
        const clearAll = () => {
          root.querySelectorAll(".gs-hovering").forEach((el) => reset(el));
        };
        root.addEventListener("pointerover", enter);
        root.addEventListener("pointerout", leave);
        root.addEventListener("pointercancel", clearAll, true);
        window.addEventListener("blur", clearAll);
        document.addEventListener("mouseleave", clearAll);
      }, root);
    };

    tag();
    run();
    const observer = new MutationObserver(() => tag());
    observer.observe(root, { childList: true, subtree: true });

    return () => {
      cancelled = true;
      observer.disconnect();
      if (ctx) ctx.revert();
      root.removeAttribute("data-gs-scope");
    };
  }, [active]);

  return null;
}
