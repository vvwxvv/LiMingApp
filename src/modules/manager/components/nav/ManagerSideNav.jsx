"use client";

/**
 * Manager menu — one icon in the top bar, drawer slides in from the left.
 *
 * Same interaction as the public home page: the icon IS the menu control, it
 * morphs into an while the drawer is open, and there is no text label next
 * to it. Nothing is pinned to the side; content keeps the full width.
 *
 * The list is the manager menu from the Meta document, grouped by its top-level
 * items (built-in settings pages are injected at read time).
 */

import React, { useContext, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Box } from "@mui/material";


import { LanguageContext } from "@/components/contexts/LanguageContext";
import useSiteMeta from "@/hooks/useSiteMeta";
import useFont from "@/hooks/useFont";
import { getManagerSections } from "@/lib/managerMenu";

import ManagerNavDrawer from "./ManagerNavDrawer";

import useArtistIdentity from "@/hooks/useArtistIdentity";
import LanguageSwitcherInMenu from "@/components/switchers/LanguageSwitcherInMenu";

// ═════════════════════════════════════════════════════════════════════
//  SIDE_NAV_CONFIG — the manager shell skin (bar, drawer, sections, links)
// ═════════════════════════════════════════════════════════════════════
const SIDE_NAV_CONFIG = Object.freeze({
  // ── Top bar ───────────────────────────────────────────────────────────
  BAR_HEIGHT: 52,
  BAR: {
    PADDING_X: { xs: 1.5, md: 2.5 }, // MUI spacing units
    TITLE_FONT_SIZE: 20,
    TITLE_WEIGHT: 600,
    Z_INDEX: 1200,
  },

  // ── Drawer panel ──────────────────────────────────────────────────────
  DRAWER: {
    WIDTH: "min(86vw, 340px)",
    PADDING_X: 3, // MUI spacing units
    Z_INDEX: 1300,
    HEADER: {
      GAP: 10,
      PADDING_BOTTOM: 12,
      ICON_SIZE: 22,
      TITLE_FONT_SIZE: 23,
      TITLE_WEIGHT: 600,
      CLOSE_PADDING: "8px 6px",
      CLOSE_MARGIN_TOP: -8,
    },
  },

  // ── Section (accordion group) ─────────────────────────────────────────
  SECTION: {
    GAP_BOTTOM: 22,
    HEADER: {
      FONT_SIZE: 11,
      LETTER_SPACING: "0.18em",
      MIN_HEIGHT: 42,
      PADDING: "8px 6px",
      GAP: 10,
    },
    BODY: {
      BORDER_LEFT: "1px solid var(--hairline-strong)",
      PADDING_LEFT: 14,
      PADDING_Y: 2,
    },
  },

  // ── Menu links ────────────────────────────────────────────────────────
  LINK: {
    FONT_SIZE: 15,
    LINE_HEIGHT: 1.6,
    MIN_HEIGHT: 40,
    PADDING: "4px 6px",
    WEIGHT: 400,
    WEIGHT_ACTIVE: 700,
  },

  COLOR: {
    TEXT: "var(--color-fg)",
    SECTION_RULE: "var(--hairline-strong)",
  },
});

const BAR_HEIGHT = SIDE_NAV_CONFIG.BAR_HEIGHT; // manager shell skin

/** Three lines ↔ (same morph as the public nav). */
function MorphMenuIcon({ open, size = 24, stroke = 1.6, color = "currentColor", duration = 0.42 }) {
  const lineStyle = {
    transformBox: "view-box",
    transformOrigin: "12px 12px",
    transition: `transform ${duration}s cubic-bezier(0.76, 0, 0.24, 1), opacity ${duration * 0.65}s ease`,
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={stroke}
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
      style={{ display: "block", overflow: "visible" }}
    >
      <line
        x1="3"
        y1="12"
        x2="21"
        y2="12"
        style={{ ...lineStyle, transform: open ? "translateY(0) rotate(45deg)" : "translateY(-6px) rotate(0deg)" }}
      />
      <line
        x1="3"
        y1="12"
        x2="21"
        y2="12"
        style={{ ...lineStyle, opacity: open ? 0 : 1, transform: open ? "scaleX(0.2)" : "scaleX(1)" }}
      />
      <line
        x1="3"
        y1="12"
        x2="21"
        y2="12"
        style={{ ...lineStyle, transform: open ? "translateY(0) rotate(-45deg)" : "translateY(6px) rotate(0deg)" }}
      />
    </svg>
  );
}

export default function ManagerSideNav() {
  const { isCn } = useContext(LanguageContext);
  const { fontFamily: brandFont } = useFont("artistName");
  const pathname = usePathname() || "";
  const { meta } = useSiteMeta();
  const { brandName } = useArtistIdentity();

  const sections = useMemo(() => getManagerSections(isCn, meta?.menu), [isCn, meta?.menu]);

  const [open, setOpen] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- close nav on navigate
    setOpen(false);
  }, [pathname]);

  return (
    <>
      <style>{`
        .msn-link {
          position: relative;
          border-bottom: 2px solid transparent;
          border-radius: 0;
          transition: background-color .12s ease, font-weight .18s ease;
        }
        /* No hover tint at all: the row stays the page colour and the reply is
           the running hairline + bold label from hover.css / HoverMotion. */
        .msn-link:hover, .msn-link:active { background-color: transparent; }
        .msn-link[aria-current="page"] { background-color: transparent; }
        /* Hover rule: a black line grows out of the centre, exactly under the
           label (not the full row). */
        .msn-link-text {
          position: relative;
          display: inline-block;
        }
        /* The running hairline and the shake come from hover.css + HoverMotion
           (GSAP), so this file does not draw a second line under the label. */
        .msn-link[aria-current="page"] { border-bottom-color: ${SIDE_NAV_CONFIG.COLOR.TEXT}; }


 /* Close — black, pinned right, half turn on hover. */
        .msn-close {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          margin-right: -10px;
          padding: 6px;
          border: 0;
          background: none;
          cursor: pointer;
          color: ${SIDE_NAV_CONFIG.COLOR.TEXT} !important;
          line-height: 0;
          transform: rotate(0deg);
          transition: transform .45s cubic-bezier(.4, 0, .2, 1);
          -webkit-tap-highlight-color: transparent;
        }
        .msn-close:hover { transform: rotate(180deg); }

        /* Icon-only trigger: pure black at rest, lifts on hover like a nav item. */
        .msn-trigger {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: none;
          border: 0;
          margin: 0;
          padding: 6px;
          /* 44px touch target on every device (icon alone is 21px). */
          min-width: 44px;
          min-height: 44px;
          cursor: pointer;
          line-height: 0;
          color: ${SIDE_NAV_CONFIG.COLOR.TEXT};
          transform: scale(1);
          transition: transform .22s cubic-bezier(.4, 0, .2, 1);
          -webkit-tap-highlight-color: transparent;
          touch-action: manipulation;
        }
        .msn-trigger:hover { transform: scale(1.12); }
        .msn-trigger:active { transform: scale(0.96); }
      `}</style>

      <Box
        component="header"
        sx={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          height: `${BAR_HEIGHT}px`,
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          px: SIDE_NAV_CONFIG.BAR.PADDING_X,
          backgroundColor: "var(--color-bg)",
          borderBottom: "1px solid var(--color-border)",
          zIndex: SIDE_NAV_CONFIG.BAR.Z_INDEX,
        }}
      >
        <button
          type="button"
          className="msn-trigger"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? (isCn ? "关闭菜单" : "Close menu") : isCn ? "打开菜单" : "Open menu"}
          aria-expanded={open}
        >
          <MorphMenuIcon open={open} size={21} stroke={1.6} color={SIDE_NAV_CONFIG.COLOR.TEXT} />
        </button>

        {/* Artist wordmark, centred — same treatment as the public bar. */}
        <Link
          href="/manager/artwork"
          style={{
            position: "absolute",
            left: "50%",
            transform: "translateX(-50%)",
            textDecoration: "none",
            color: SIDE_NAV_CONFIG.COLOR.TEXT,
            fontFamily: brandFont,
            fontSize: SIDE_NAV_CONFIG.BAR.TITLE_FONT_SIZE,
            fontWeight: 600,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            lineHeight: 1,
            whiteSpace: "nowrap",
            pointerEvents: "auto",
            // Bigger click target, same optical position.
            padding: "8px 6px",
            marginTop: -8,
            WebkitTapHighlightColor: "transparent",
          }}
        >
          {brandName}
        </Link>

        <span style={{ flex: 1 }} />

        <LanguageSwitcherInMenu sx={{ position: "static", top: "auto", right: "auto" }} />
      </Box>

      <ManagerNavDrawer
        sections={sections}
        open={open}
        onClose={() => setOpen(false)}
        isCn={isCn}
        pathname={pathname}
        brandName={brandName}
      />
    </>
  );
}

