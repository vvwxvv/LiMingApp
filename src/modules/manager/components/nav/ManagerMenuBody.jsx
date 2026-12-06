"use client";

/**
 * ManagerMenuBody — the drawer menu of the manager shell.
 *
 * Extracted from ManagerSideNav so that file can hold its whole
 * config next to the bar it describes. Visual values arrive as the
 * `config` prop; nothing here hardcodes a size or colour.
 */

import React, { useState } from "react";
import Link from "next/link";

const isActiveHref = (pathname, href) => {
  if (!href) return false;
  if (pathname === href) return true;
  return pathname.startsWith(`${href.replace(/\/$/, "")}/`);
};


function Chevron({ open }) {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 10 10"
      aria-hidden="true"
      style={{
        transform: open ? "rotate(0deg)" : "rotate(-90deg)",
        transition: "transform .22s ease",
      }}
    >
      <path d="M1 3 L5 7 L9 3" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

function Accordion({ label, items, pathname, font, onNavigate, config }) {
  const [open, setOpen] = useState(true);
  return (
    <div style={{ marginBottom: config.SECTION.GAP_BOTTOM }}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        style={{
          all: "unset",
          boxSizing: "border-box",
          display: "flex",
          alignItems: "center",
          gap: 10,
          width: "100%",
          minHeight: config.SECTION.HEADER.MIN_HEIGHT,
          padding: "8px 6px",
          boxSizing: "border-box",
          cursor: "pointer",
          WebkitTapHighlightColor: "transparent",
          touchAction: "manipulation",
          fontFamily: font,
          fontSize: config.SECTION.HEADER.FONT_SIZE,
          letterSpacing: config.SECTION.HEADER.LETTER_SPACING,
          textTransform: "uppercase",
          color: config.COLOR.TEXT,
        }}
      >
        {/* Labelled span so the hover line follows the words, not the row. */}
        <span className="msn-group-text">{label}</span>
        <Chevron open={open} />
      </button>

      {open && (
        <div
          style={{
            borderLeft: config.SECTION.BODY.BORDER_LEFT,
            paddingLeft: config.SECTION.BODY.PADDING_LEFT,
            paddingTop: config.SECTION.BODY.PADDING_Y,
            paddingBottom: config.SECTION.BODY.PADDING_Y,
          }}
        >
          {items.map((item) => {
            const active = isActiveHref(pathname, item.href);
            return (
              <Link
                key={item.key}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                style={{
                  display: "flex",
                  alignItems: "center",
                  minHeight: config.LINK.MIN_HEIGHT,
                  padding: "4px 6px",
                  boxSizing: "border-box",
                  cursor: "pointer",
                  WebkitTapHighlightColor: "transparent",
                  touchAction: "manipulation",
                  fontFamily: font,
                  fontSize: config.LINK.FONT_SIZE,
                  lineHeight: config.LINK.LINE_HEIGHT,
                  color: config.COLOR.TEXT,
                  textDecoration: "none",
                  borderBottom: "none",
                  fontWeight: active ? config.LINK.WEIGHT_ACTIVE : config.LINK.WEIGHT,
                  transition: "background-color .14s ease, font-weight .18s ease",
                }}
                className="msn-link"
              >
                <span className="msn-link-text">{item.label}</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function ManagerMenuBody({ sections, pathname, font, onNavigate, isCn, config }) {
  const SETTINGS_ORDER = ["/manager/form-settings", "/manager/meta"];
  const SPECIAL = new Set([...SETTINGS_ORDER, "/manager/about", "/manager/resume", "/manager/artist-contact"]);

  const all = sections.flatMap((section) => section.items);
  const byHref = new Map(all.map((item) => [item.href, item]));

  const about = byHref.get("/manager/about");
  const resume = byHref.get("/manager/resume");
  const contact = byHref.get("/manager/artist-contact");
  const settings = SETTINGS_ORDER.map((href) => byHref.get(href)).filter(Boolean);

  const groups = sections
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => !SPECIAL.has(item.href)),
    }))
    .filter((section) => section.items.length > 0);

  const generalItems = [
    about,
    resume,
    contact && { ...contact, label: isCn ? "联系" : "Contact" },
  ].filter(Boolean);

  return (
    <nav aria-label="Manager" className="msn-body" style={{ display: "flex", flexDirection: "column", flex: 1, overflowY: "auto", minHeight: 0 }}>
      {generalItems.length > 0 && (
        <Accordion
          id="about"
          label={isCn ? "关于" : "ABOUT"}
          items={generalItems}
          pathname={pathname}
          font={font}
          onNavigate={onNavigate}
          config={config}
        />
      )}

      {groups.map((section) => (
        <Accordion
          key={section.key}
          id={section.key}
          label={section.label}
          items={section.items}
          pathname={pathname}
          font={font}
          onNavigate={onNavigate}
          config={config}
        />
      ))}

      {settings.length > 0 && (
        <Accordion
          id="settings"
          label={isCn ? "设置" : "SETTINGS"}
          items={settings}
          pathname={pathname}
          font={font}
          onNavigate={onNavigate}
          config={config}
        />
      )}
    </nav>
  );
}
