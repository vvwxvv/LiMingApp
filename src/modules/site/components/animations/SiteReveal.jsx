"use client";

/**
 * Reveal — scroll-triggered entrance for a block of content.
 *
 *   <Reveal>…</Reveal>                     fade + rise when it enters view
 *   <Reveal effect="image">…</Reveal>      scale settle + clip wipe (covers)
 *   <Reveal stagger>…</Reveal>             children reveal one after another
 *   <Reveal once={false}>…</Reveal>        replay every time it enters view
 *
 * Rules this component keeps so pages do not have to:
 *   - nothing runs on the server, and no initial hidden state is rendered —
 *     without JS the content is simply visible;
 *   - prefers-reduced-motion disables the animation completely;
 *   - each instance owns a gsap.context that is reverted on unmount, so a route
 *     change cannot leave stale ScrollTriggers behind.
 */

import React, { useEffect, useRef } from "react";
import { REVEAL, loadGsap, allows } from "@/components/animations/gsapReveal";
import { MOTION } from "@/components/animations/motionSettings";

// Defaults for every caller: a plain <div> that rises once when it enters view.
// Change them here, not at each call site.
const REVEAL_DEFAULTS = {
  as: "div",
  effect: "rise",
  delay: 0,
  stagger: false,
};

export default function Reveal({
  children,
  as: Tag = REVEAL_DEFAULTS.as,
  effect = REVEAL_DEFAULTS.effect,
  delay = REVEAL_DEFAULTS.delay,
  stagger = REVEAL_DEFAULTS.stagger,
  once = MOTION.reveal.once,
  className,
  style,
  ...rest
}) {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !allows("reveal")) return undefined;

    let ctx = null;
    let cancelled = false;

    loadGsap()
      .then(({ gsap }) => {
        if (cancelled) return;
        ctx = gsap.context(() => {
          const targets =
            stagger && host.children.length > 0 ? Array.from(host.children) : [host];
          const from = { autoAlpha: 0, y: REVEAL.distance };
          const to = {
            autoAlpha: 1,
            y: 0,
            duration: REVEAL.duration,
            ease: REVEAL.ease,
            delay,
            stagger: stagger ? REVEAL.stagger : 0,
            scrollTrigger: {
              trigger: host,
              start: REVEAL.start,
              toggleActions: once ? "play none none none" : "play none none reverse",
            },
          };
          if (effect === "image") {
            from.scale = REVEAL.imageScale;
            from.clipPath = "inset(6% 0% 6% 0%)";
            to.scale = 1;
            to.clipPath = "inset(0% 0% 0% 0%)";
          }
          if (effect === "fade") {
            delete from.y;
            to.y = 0;
          }
          gsap.fromTo(targets, from, to);
        }, host);
      })
      .catch(() => {
        /* GSAP failed to load: content stays visible, which is the safe state */
      });

    return () => {
      cancelled = true;
      if (ctx) ctx.revert();
    };
  }, [effect, delay, stagger, once]);

  return (
    <Tag ref={hostRef} className={className} style={style} {...rest}>
      {children}
    </Tag>
  );
}
