/**
 * motionSettings.js — THE file to edit for every animation in this app.
 *
 * Everything below is read at runtime by the motion components; no other file
 * hard-codes a duration, a distance or a hover timing. Edit here, reload, done.
 *
 * HOW TO USE IT
 *   - `global.enabled`: false turns every custom motion off (content simply
 *     appears; the site stays usable and accessible).
 *   - `global.speed`: multiplier for all durations. 1 = normal, 0.5 = twice as
 *     slow (cinematic), 2 = twice as fast. Delays/staggers scale with it too.
 *   - `global.respectReducedMotion`: true = obey the OS "reduce motion" setting.
 *     Keep this true unless you are deliberately testing.
 *   - each block: `enabled` switches that effect only.
 *
 * WHAT EACH BLOCK DOES
 *   reveal   Blocks and images: fade + rise when they scroll into view; images
 *            also settle from a slight scale with a clip wipe.
 *   text     Headings/paragraphs: words push up from a mask ("rise") or come
 *            into focus from a blur ("blur").
 *   list     List rows: arrive one after another (90ms apart) as the list
 *            scrolls in. Covers manager rows, grid cards and public lists.
 *   pointer  Page leans toward the cursor (max 6px, layered: text less than
 *            images). Desktop only; skipped for touch.
 *   button   Buttons: press shrinks to 0.97 with a spring release; on desktop
 *            the button drifts up to 4px toward the cursor.
 *   hover    The manager hover language: NO background change; a hairline runs
 *            left→right under the text, the label shakes 2px and goes bold.
 *
 * NOTE ON UNITS: durations are seconds, delays are seconds, distances are px.
 * Pixel values are not scaled by `global.speed` (a 32px rise is a design
 * decision, not a timing one).
 */
export const MOTION = {
  global: {
    enabled: true,
    speed: 1,
    respectReducedMotion: true,
  },

  reveal: {
    enabled: true,
    duration: 0.9,      // how long one block takes to settle
    distance: 26,       // how far it rises, px
    ease: "power3.out", // the "personality" of the settle
    imageScale: 1.045,  // images start slightly larger, then settle
    stagger: 0.08,      // gap between children when a group reveals (Reveal stagger)
    start: "top 85%",   // trigger when the block's top reaches 85% of viewport
    once: true,         // false = replay every time it enters view
  },

  text: {
    enabled: true,
    mode: "rise",       // "rise" (mask push) | "blur" (focus in)
    beat: 0.035,        // gap between words, seconds
    charBeat: 0.015,    // gap between characters (by="char", short headings)
    rise: 110,          // % of the word height pushed below the mask
    blur: 6,            // starting blur radius in px (mode="blur")
    start: "top 88%",
  },

  list: {
    enabled: true,
    beat: 0.09,         // gap between rows; raise for a slower cascade
    distance: 32,       // px each row rises
    duration: 0.75,
    start: "top 92%",
    max: 240,           // stop after this many rows on one page
    collectMs: 120,     // coalesce a burst of DOM changes into one flush
  },

  // Page switch: a veil in the page colour lifts off the new route. Only
  // opacity moves, and it is its own fixed layer, so it never changes the
  // containing block of the nav or of position:fixed controls.
  page: {
    enabled: true,
    duration: 0.34,
    ease: "power2.out",
  },

  // Reading progress: a hairline that fills as the page is read. It is motion in
  // the contract's sense (it moves without the reader asking), so it is gated.
  progress: { enabled: true },

  pointer: {
    enabled: true,
    maxShift: 6,        // px at the viewport edge
    smooth: 0.6,        // quickTo smoothing (seconds); higher = floatier
    maxLayers: 80,      // cap on animated nodes per page
    depths: {           // per-selector strength (1 = full maxShift)
      "h1, h2, h3": 0.35,
      figure: 1,
      img: 0.8,
    },
    textDepth: 0.5,     // depth used for detected text blocks
  },

  button: {
    enabled: true,
    pressScale: 0.97,   // scale while the pointer is down
    pressMs: 0.12,
    releaseMs: 0.35,    // spring-back time
    pull: 4,            // magnetic offset toward the cursor, px
    pullMs: 0.45,
  },

  hover: {
    enabled: true,
    lineMs: 0.34,       // underline runs left to right in this time
    lineOpacity: 0.9,
    shakePx: 2,         // 2px nudge on hover
    shakeMs: 0.26,
    bold: true,         // label goes bold on hover (reflows, hence optional)
  },
};

/** Duration in seconds, scaled by global.speed. */
export const secs = (value) => {
  const speed = Number(MOTION.global.speed) || 1;
  return Number(value) / speed;
};

/** Is this specific effect allowed to run right now? */
export const motionOn = (block) => Boolean(MOTION.global.enabled && MOTION[block]?.enabled);
