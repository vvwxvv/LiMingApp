"use client";

import React from "react";
import ConstructionBWPageComponent from "@/modules/site/pages/constructions/ConstructionBWPageComponent";

/**
 * HomePage — the public landing route.
 *
 * The landing page IS the under-construction screen: black and white, no nav,
 * a language switch and a day/night switch. The dark/gold slideshow that used
 * to live here was the pre-launch placeholder from before the Meta switch
 * existed; it painted its own gold accent and sat under the site header, which
 * is exactly what "under construction" must not do.
 *
 * The global gate in LayoutContent (meta.under_construction) already replaces
 * every public route with this screen; rendering it here as well keeps "/" the
 * same page even if the gate is bypassed or the flag flips while the tab is
 * open.
 */
export default function HomePage() {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100dvh",
        overflow: "hidden",
      }}
    >
      <ConstructionBWPageComponent />
    </div>
  );
}

