"use client";

/**
 * Registers the service worker that makes the archive installable.
 *
 * Kept in production only: in development Next's HMR and the caching worker
 * fight over the same URLs, which produces stale pages that are hard to tell
 * apart from real bugs.
 */

import { useEffect } from "react";

export default function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return undefined;
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return undefined;

    const register = () => {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        /* installability is a bonus; never break the page over it */
      });
    };

    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });

    return () => window.removeEventListener("load", register);
  }, []);

  return null;
}

