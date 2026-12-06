"use client";

/**
 * ListReveal - list rows arrive one after another, anywhere in the app.
 *
 * The manager lists share a 1.6k-line layout that must not grow, so the reveal
 * is attached once here and finds rows by stable hooks (.mgr-row-link,
 * .group[role=button], [data-card-title], article) rather than wrapping each
 * page. Three documented GSAP behaviours do the work: ScrollTrigger.batch()
 * animates a group as it enters view; gsap.context() collects the triggers so
 * one revert() cleans up; gsap.matchMedia() re-arms the setup when "reduce
 * motion" is toggled. Rows added later are picked up by a MutationObserver that
 * coalesces a burst of DOM changes into one flush.
 */

import { useEffect } from "react";
import { loadGsap, allows, MOTION_QUERY } from "./gsapReveal";
import { MOTION, secs } from "./motionSettings";

// Timing lives in motionSettings.js -> MOTION.list. The selector stays here
// because it describes which DOM hooks count as a row, not how fast it moves.
const LIST_DEFAULTS = {
  selector: ".mgr-row-link, .group[role='button'], [data-card-title], article",
  // Marks a row as already wired, so a later flush never double-animates it.
  marker: "data-gs-row",
};

export default function ListReveal() {
  useEffect(() => {
    if (!allows("list")) return undefined; // config switch: off means off

    let cancelled = false;
    let mm = null;

    const start = async () => {
      const { gsap, ScrollTrigger } = await loadGsap();
      if (cancelled) return;
      // Mobile browsers fire resize on every address-bar slide; without this,
      // ScrollTrigger re-measures every row in the middle of a scroll.
      ScrollTrigger.config({ ignoreMobileResize: true });

      mm = gsap.matchMedia();
      mm.add(MOTION_QUERY, () => {
        let ctx = null;
        let observer = null;
        let timer = null;
        let pending = false;
        let wired = 0;

        const flush = () => {
          pending = false;
          const rows = [];
          for (const el of document.querySelectorAll(LIST_DEFAULTS.selector)) {
            if (wired >= MOTION.list.max) break;
            if (el.hasAttribute(LIST_DEFAULTS.marker)) continue;
            if (el.closest("nav, header, footer, aside")) continue;
            el.setAttribute(LIST_DEFAULTS.marker, "");
            rows.push(el);
            wired++;
          }
          if (!rows.length) return;
          ctx.add(() => {
            ScrollTrigger.batch(rows, {
              start: MOTION.list.start,
              once: true,
              onEnter: (batch) =>
                gsap.fromTo(
                  batch,
                  { autoAlpha: 0, y: MOTION.list.distance },
                  {
                    autoAlpha: 1,
                    y: 0,
                    duration: secs(MOTION.list.duration),
                    ease: MOTION.reveal.ease,
                    stagger: secs(MOTION.list.beat),
                  }
                ),
            });
          });
          ScrollTrigger.refresh(); // new triggers were measured pre-batch
        };

        const schedule = () => {
          if (pending || cancelled) return;
          pending = true;
          timer = setTimeout(flush, MOTION.list.collectMs);
        };

        ctx = gsap.context(() => {}, document.body);
        flush();
        observer = new MutationObserver(schedule);
        observer.observe(document.body, { childList: true, subtree: true });

        return () => {
          if (observer) observer.disconnect();
          if (timer) clearTimeout(timer);
          if (ctx) ctx.revert();
          document
            .querySelectorAll(`[${LIST_DEFAULTS.marker}]`)
            .forEach((el) => el.removeAttribute(LIST_DEFAULTS.marker));
        };
      });
    };
    start();

    return () => {
      cancelled = true;
      if (mm) mm.revert();
    };
  }, []);

  return null;
}
