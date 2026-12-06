"use client";

/**
 * FilterDropdown — the hairline "caption + value + caret" control used by the
 * manager list toolbar, extracted from ManagerCollectionLayout so that file can
 * stay inside the size gate while the row-level quick editor lands.
 */

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const ACCENT_W = 3;
const PANEL_MIN_WIDTH = 150;
const panelVariants = {
  hidden: { opacity: 0, y: -6, scaleY: 0.93, transition: { duration: 0.1, ease: [0.4, 0, 1, 1] } },
  visible: { opacity: 1, y: 0, scaleY: 1, transition: { duration: 0.18, ease: [0.22, 1, 0.36, 1] } },
  exit: { opacity: 0, y: -4, scaleY: 0.96, transition: { duration: 0.1, ease: [0.4, 0, 1, 1] } },
};

function DropdownOption({ option, selected, onSelect, fontFamily, fg }) {
  const [, setHovered] = useState(false);
  return (
    <div
      role="option"
      aria-selected={selected}
      tabIndex={0}
      onClick={() => onSelect(option.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(option.value);
        }
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: "block",
        width: "100%",
        textAlign: "left",
        // No hover tint: the row stays the panel colour and hover is expressed
        // by the running underline from hover.css. `hovered` is still tracked so
        // the option can react later without re-plumbing this component.
        background: "transparent",
        padding: "9px 14px",
        cursor: "pointer",
        fontFamily,
        fontSize: "var(--font-size-sm)",
        letterSpacing: "0.02em",
        color: fg,
        fontWeight: selected ? 600 : 400,
        transition: "background-color 0.12s ease",
        whiteSpace: "nowrap",
        // Bold on hover must not widen the row: clip instead of growing, or the
        // panel would gain a scrollbar the moment the pointer lands on an option.
        overflow: "hidden",
        textOverflow: "ellipsis",
        userSelect: "none",
      }}
    >
      {option.label}
    </div>
  );
}

export default function FilterDropdown({
  value,
  options,
  onChange,
  allLabel,
  fontFamily,
  width,
  align = "left",
  ariaLabel,
  labelColor,
  includeAll = true,
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const text = "var(--color-fg)";
  const hoverBg = `var(--hairline)`;

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const items = includeAll
    ? [{ value: "", label: allLabel }, ...options]
    : options;
  const selectedItem = items.find((i) => i.value === value) || items[0];
  const selectedLabel = selectedItem?.label || allLabel || "";

  return (
    <div ref={ref} style={{ position: "relative", display: "inline-block" }}>
      <button
        type="button"
        className="mgr-dropdown-trigger"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel || allLabel}
        title={ariaLabel || allLabel}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          background: "none",
          // Archive control cell: hairline frame, square corners.
          border: "1px solid var(--hairline)",
          borderRadius: 0,
          minHeight: 30,
          padding: "6px 10px",
          cursor: "pointer",
          WebkitTapHighlightColor: "transparent",
          touchAction: "manipulation",
          fontFamily,
          fontSize: "var(--font-size-3xs)",
          fontWeight: 400,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          color: labelColor || text,
          opacity: 1,
        }}
      >
        <span
          style={{
            minWidth: width,
            maxWidth: width,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            textAlign: "left",
          }}
        >
          {selectedLabel}
        </span>
        <span
          aria-hidden
          style={{
            fontSize: "var(--font-size-3xs)",
            opacity: 1,
            display: "inline-block",
            transition: "transform 0.15s ease",
            transform: open ? "rotate(180deg)" : "rotate(0deg)",
          }}
        >
          ▾
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            variants={panelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            style={{
              position: "absolute",
              top: "100%",
              ...(align === "right" ? { right: 0, left: "auto" } : { left: 0 }),
              marginTop: 8,
              zIndex: 1000,
              minWidth: PANEL_MIN_WIDTH,
              transformOrigin: align === "right" ? "top right" : "top left",
            }}
          >
            <div
              role="listbox"
              style={{
                padding: "4px 0",
                backgroundColor: "var(--color-bg)",
                color: text,
                borderLeft: `${ACCENT_W}px solid ${text}`,
                borderTop: `1px solid ${text}26`,
                borderRight: `1px solid ${text}26`,
                borderBottom: `1px solid ${text}26`,
                boxShadow: `3px 3px 0px ${text}14, 0 10px 28px ${text}0D`,
                maxHeight: 320,
                overflowY: "auto",
                // The bold hover no longer widens a row (see DropdownOption:
                // clip + ellipsis), so the scrollbar cannot blink. Reserving a
                // permanent gutter would just steal width from every panel.
              }}
            >
              {items.map((option) => (
                <DropdownOption
                  key={option.value || "__all__"}
                  option={option}
                  selected={option.value === value}
                  fontFamily={fontFamily}
                  fg={labelColor || text}
                  hoverBg={hoverBg}
                  onSelect={(v) => {
                    onChange(v);
                    setOpen(false);
                  }}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
