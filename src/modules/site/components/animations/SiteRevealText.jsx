"use client";

/**
 * RevealText — headline/paragraph reveal, one word per beat.
 *
 * The text is split on spaces into inline-block words, each wrapped in a
 * clipping span, then pushed up from below the mask with a stagger. Unlike a
 * paid split-text plugin this keeps the DOM tiny (one span per word), keeps
 * copy-paste and screen readers intact (the text is ordinary text), and skips
 * everything under prefers-reduced-motion.
 *
 *   <RevealText as="h1" text={title} />
 *   <RevealText as="p" text={intro} beat={0.02} />
 */

import React, { useEffect, useRef } from "react";
import { REVEAL, loadGsap, allows } from "@/components/animations/gsapReveal";
import { MOTION, secs } from "@/components/animations/motionSettings";

// Values live in motionSettings.js -> MOTION.text.
const REVEAL_TEXT_DEFAULTS = {
  get beat() { return MOTION.text.beat; },
  get rise() { return MOTION.text.rise; },
  get start() { return MOTION.text.start; },
  get mode() { return MOTION.text.mode; },
  get blur() { return MOTION.text.blur; },
  get charBeat() { return MOTION.text.charBeat; },
};

export default function RevealText({
  text,
  as: Tag = "p",
  beat = REVEAL_TEXT_DEFAULTS.beat,
  mode = REVEAL_TEXT_DEFAULTS.mode,
  by = "word",
  className,
  style,
  ...rest
}) {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !allows("text")) return undefined;
    const words = host.querySelectorAll("[data-reveal-word]");
    if (!words.length) return undefined;

    let ctx = null;
    let cancelled = false;

    loadGsap()
      .then(({ gsap }) => {
        if (cancelled) return;
        ctx = gsap.context(() => {
          const blurIn = mode === "blur";
          gsap.fromTo(
            words,
            blurIn
              ? { opacity: 0, filter: "blur(" + REVEAL_TEXT_DEFAULTS.blur + "px)", y: 8 }
              : { yPercent: REVEAL_TEXT_DEFAULTS.rise, opacity: 0 },
            {
              ...(blurIn ? { filter: "blur(0px)", y: 0 } : { yPercent: 0 }),
              opacity: 1,
              duration: secs(MOTION.reveal.duration),
              ease: REVEAL.ease,
              stagger: secs(blurIn ? beat * 2 : beat),
              scrollTrigger: {
                trigger: host,
                start: REVEAL_TEXT_DEFAULTS.start,
                toggleActions: "play none none none",
              },
            }
          );
        }, host);
      })
      .catch(() => {
        /* no GSAP: the words are already in place */
      });

    return () => {
      cancelled = true;
      if (ctx) ctx.revert();
    };
  }, [text, beat, mode]);

  // by="char" is for short headings only; splitting a paragraph into letters
  // multiplies nodes and hurts selection, so it is opt-in.
  const words = by === "char" && String(text ?? "").length <= 48
    ? String(text ?? "").split("")
    : String(text ?? "").split(/(\s+)/);

  return (
    <Tag ref={hostRef} className={className} style={style} {...rest}>
      {words.map((chunk, index) =>
        chunk.trim() === "" ? (
          <span key={"space-" + index}> </span>
        ) : (
          <span
            key={"word-" + index}
            style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top" }}
          >
            <span data-reveal-word style={{ display: "inline-block" }}>
              {chunk}
            </span>
          </span>
        )
      )}
    </Tag>
  );
}
