"use client";

/**
 * PageTransition — the "page switch" veil.
 *
 * Lenis itself does not animate route changes; what the studios on its showcase
 * share is that a navigation reads as one continuous motion, not a hard cut.
 * The cheapest honest version of that in the App Router is a veil in the page
 * colour that lifts off the new route (template.jsx remounts on every
 * navigation, so this file runs exactly once per route).
 *
 * Why a veil and not a fade of the content: animating opacity or transform on a
 * wrapper makes it a containing block, which silently breaks position: fixed
 * children (nav, progress bar) for the duration of the animation. A separate
 * fixed layer has no such side effect.
 *
 * Motion off -> nothing renders; the app behaves exactly as before.
 */
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { MOTION, motionOn, secs } from "@/components/animations/motionSettings";
import { loadGsap } from "@/components/animations/gsapReveal";

const VEIL = { Z_INDEX: 1300 };

export default function PageTransition({ children }) {
  const pathname = usePathname();
  const veilRef = useRef(null);
  const [armed, setArmed] = useState(false);

  // Arm only when motion is on; otherwise the veil never exists.
  useEffect(() => {
    // The manager is a work surface: editors click through lists dozens of times
    // a minute, and a 340ms veil on every click would be in the way. The public
    // site is where a page switch should read as one motion.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only motion detection
    setArmed(motionOn("page") && !pathname.startsWith("/manager"));
  }, [pathname]);

  useEffect(() => {
    const veil = veilRef.current;
    if (!armed || !veil) return undefined;
    let cancelled = false;
    let tween = null;

    (async () => {
      try {
        const { gsap } = await loadGsap();
        if (cancelled || !veilRef.current) return;
        tween = gsap.fromTo(
          veilRef.current,
          { opacity: 1 },
          { opacity: 0, duration: secs(MOTION.page.duration), ease: MOTION.page.ease, pointerEvents: "none" }
        );
      } catch {
        if (veilRef.current) veilRef.current.style.display = "none";
      }
    })();

    return () => {
      cancelled = true;
      if (tween) tween.kill();
    };
  }, [pathname, armed]);

  return (
    <>
      {armed ? (
        <div
          key={pathname}
          ref={veilRef}
          aria-hidden="true"
          data-page-veil=""
          style={{
            position: "fixed",
            inset: 0,
            background: "var(--color-bg)",
            pointerEvents: "none",
            zIndex: VEIL.Z_INDEX,
            willChange: "opacity",
          }}
        />
      ) : null}
      {children}
    </>
  );
}
