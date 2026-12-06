"use client";

/**
 * ManagerSidePanel — one drawer, any schema.
 *
 * The shell only: portal, slide animation, click-outside, Escape, scroll lock and
 * a full-height panel. Content is whatever you pass as children, so a manager
 * menu, a record list, filters or a reading pane all reuse the same drawer.
 *
 *   <ManagerSidePanel open={open} onClose={close} title="Writings">
 *     <ul>…</ul>
 *   </ManagerSidePanel>
 *
 * Visual values live in PANEL below; nothing here is schema-specific.
 */

import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";

const PANEL = {
  side: "left",
  width: "min(86vw, 340px)",
  zIndex: 1300,
  padding: "16px 24px 24px",
  duration: 0.28,
};

export default function ManagerSidePanel({
  open,
  onClose,
  side = PANEL.side,
  width = PANEL.width,
  zIndex = PANEL.zIndex,
  padding = PANEL.padding,
  background = "var(--color-bg)",
  color = "var(--color-fg)",
  label,
  children,
}) {
  // Escape closes; body scroll stays locked while the panel is open.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === "Escape") onClose?.(); };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (typeof document === "undefined") return null;
  const from = side === "right" ? "100%" : "-100%";

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          style={{ position: "fixed", inset: 0, zIndex, pointerEvents: "auto" }}
          onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }}
        >
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={label}
            initial={{ x: from }}
            animate={{ x: 0 }}
            exit={{ x: from }}
            transition={{ duration: PANEL.duration, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              [side]: 0,
              width,
              background,
              color,
              padding,
              display: "flex",
              flexDirection: "column",
              overflowY: "auto",
              boxShadow: "0 0 60px var(--hairline-mid)",
            }}
          >
            {children}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
