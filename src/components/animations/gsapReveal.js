/**
 * gsapReveal.js — GSAP loader + the shared defaults, driven by motionSettings.js.
 *
 * Nothing here decides how an effect looks: open `motionSettings.js` for that.
 * This module only:
 *   - loads GSAP + ScrollTrigger once (lazy: a visitor who never scrolls past
 *     the fold never pays for it),
 *   - exposes REVEAL, a thin view of MOTION.reveal with speed applied,
 *   - reports whether motion is allowed at all.
 */
import { MOTION, secs, motionOn } from "./motionSettings";

// Backwards-compatible view used by Reveal/RevealText/RevealList.
export const REVEAL = {
  get ease() { return MOTION.reveal.ease; },
  get duration() { return secs(MOTION.reveal.duration); },
  get distance() { return MOTION.reveal.distance; },
  get imageScale() { return MOTION.reveal.imageScale; },
  get start() { return MOTION.reveal.start; },
  get once() { return MOTION.reveal.once; },
  get stagger() { return secs(MOTION.reveal.stagger); },
};

/** The single media query the motion layer listens to.
 *  gsap.matchMedia() reverts everything it created when this stops matching, so
 *  a user who turns on "reduce motion" mid-session gets a still page without a
 *  reload - and turning it back off re-arms the effects. Docs:
 *  https://gsap.com/docs/v3/GSAP/gsap.matchMedia()/
 */
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
/** The inverse, for gsap.matchMedia(): effects are created only while this
 *  matches, so turning "reduce motion" on reverts them and turning it off
 *  replays the setup without a reload. */
export const MOTION_QUERY = "(prefers-reduced-motion: no-preference)";

export function prefersReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return true;
  if (!MOTION.global.respectReducedMotion) return false;
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/** True when a given effect may run: global switch, per-effect switch, OS. */
export function allows(block) {
  return motionOn(block) && !prefersReducedMotion();
}

let registered = null;

/** Load GSAP + ScrollTrigger once, and register the plugin exactly once. */
export function loadGsap() {
  if (!registered) {
    registered = Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([gsapModule, stModule]) => {
        const gsap = gsapModule.gsap || gsapModule.default;
        const ScrollTrigger = stModule.ScrollTrigger || stModule.default;
        gsap.registerPlugin(ScrollTrigger);
        return { gsap, ScrollTrigger };
      }
    );
  }
  return registered;
}
