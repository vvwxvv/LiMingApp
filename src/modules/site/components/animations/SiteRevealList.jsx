"use client";

/**
 * RevealList — bring a data-driven list in one item at a time.
 *
 * Lists here are rendered by layouts we do not want to touch (IndexPageLayout),
 * and their rows arrive AFTER the first paint, so a mount-time query finds
 * nothing. This wrapper therefore:
 *   1. waits for the targets to exist (polls briefly, then MutationObserver),
 *   2. hands them to ScrollTrigger.batch so each row reveals as it enters view,
 *   3. reveals each row once — scrolling back up never replays it.
 *
 * `selector` is evaluated inside the wrapper only, so a page can animate its
 * rows without knowing how the layout is structured.
 */

import React, { useEffect, useRef } from "react";
import { REVEAL, loadGsap, allows } from "@/components/animations/gsapReveal";
import { MOTION } from "@/components/animations/motionSettings";

// Values live in motionSettings.js -> MOTION.list.
const LIST_DEFAULTS = {
  selector: "[role='button']",
  get beat() { return MOTION.list.beat; },
  get start() { return MOTION.list.start; },
  get waitMs() { return MOTION.list.waitMs; },
  // How many ancestor levels the reveal should lift. 0 animates the matched
  // element itself; 2 lets a page match a link and animate its card.
  lift: 0,
};

export default function RevealList({
  children,
  selector = LIST_DEFAULTS.selector,
  beat = LIST_DEFAULTS.beat,
  lift = LIST_DEFAULTS.lift,
  className,
}) {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !allows("list")) return undefined;

    let ctx = null;
    let cancelled = false;
    let timer = null;
    let observer = null;
    const seen = new WeakSet();

    const run = async () => {
      const { gsap, ScrollTrigger } = await loadGsap();
      if (cancelled) return;
      ctx = gsap.context(() => {
        const matched = Array.from(host.querySelectorAll(selector)).filter((el) => !seen.has(el));
        if (!matched.length) return;
        matched.forEach((el) => seen.add(el));
        const fresh = lift > 0
          ? Array.from(new Set(matched.map((el) => {
              let node = el;
              for (let i = 0; i < lift && node.parentElement; i += 1) node = node.parentElement;
              return node;
            }))).filter((el) => el && el !== host)
          : matched;
        ScrollTrigger.batch(fresh, {
          start: LIST_DEFAULTS.start,
          once: true,
          onEnter: (batch) =>
            gsap.fromTo(
              batch,
              { autoAlpha: 0, y: MOTION.list.distance },
              { autoAlpha: 1, y: 0, duration: REVEAL.duration, ease: REVEAL.ease, stagger: beat }
            ),
        });
      }, host);
    };

    const startAt = Date.now();
    const tick = () => {
      if (cancelled) return;
      const found = host.querySelectorAll(selector).length;
      if (found) {
        run();
        return;
      }
      if (Date.now() - startAt < LIST_DEFAULTS.waitMs) {
        timer = setTimeout(tick, 250);
      }
    };
    tick();

    // Rows can also arrive later (pagination, filters): pick them up without
    // re-animating the ones already shown.
    observer = new MutationObserver(() => {
      if (cancelled) return;
      const pending = Array.from(host.querySelectorAll(selector)).some((el) => !seen.has(el));
      if (pending) run();
    });
    observer.observe(host, { childList: true, subtree: true });

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
      if (observer) observer.disconnect();
      if (ctx) ctx.revert();
    };
  }, [selector, beat, lift]);

  return (
    <div ref={hostRef} className={className}>
      {children}
    </div>
  );
}
