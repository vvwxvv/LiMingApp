"use client";

import { motion } from "framer-motion";

/**
 * IconHover — the one hover response for icon-only controls.
 *
 * The manager's global hover language (HoverMotion + hover.css) draws an
 * underline: that belongs to text rows, not to a 36px circle holding a glyph.
 * Icon controls opt out with `data-no-gs-hover` and use this instead: the shape
 * stays put, the glyph thickens and shakes once.
 */

const SHAKE = { rotate: [0, -9, 8, -5, 0] };
const SHAKE_TRANSITION = { duration: 0.34, ease: "easeInOut" };

/**
 * lucide icons are stroke-drawn at width 2; widening the stroke is the "bold"
 * step. Never apply this at rest — stroke-width 0 would erase the glyph.
 */
export const iconWeightStyle = (hovered) =>
  hovered
    ? { pointerEvents: "none", stroke: "currentColor", strokeWidth: 2.6 }
    : { pointerEvents: "none" };

export default function IconHover({ hovered = false, className = "", children }) {
  return (
    <motion.span
      className={"inline-flex " + className}
      animate={hovered ? SHAKE : { rotate: 0 }}
      transition={hovered ? SHAKE_TRANSITION : { duration: 0.15 }}
      aria-hidden="true"
    >
      {children}
    </motion.span>
  );
}
