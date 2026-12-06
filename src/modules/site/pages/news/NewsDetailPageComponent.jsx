"use client";

/**
 * NewsDetailPageComponent - one bibliography item as a page.
 *
 * Editorial language: hairline rules, title, meta line, optional cover, body
 * paragraphs, and one outbound link when the record has a source (web/pdf/video).
 * Tokens come from the theme hooks, so it follows the day/night switch without a
 * second palette.
 */
import React, { useContext } from "react";
import Link from "next/link";
import { LanguageContext } from "@/components/contexts/LanguageContext";
import { DeviceContext } from "@/components/contexts/DeviceContext";
import useFont from "@/hooks/useFont";
import LoadingAnimation from "@/components/animations/LoadingAnimation";
import NoDataInfo from "@/components/alerts/NoDataInfo";
import useNewsSlugData from "./hooks/useNewsSlugData";

// ── LAYOUT ──────────────────────────────────────────────────────────────────
const LAYOUT = {
  MAX_WIDTH: 760,
  PADDING_X_DESKTOP: 48,
  PADDING_X_MOBILE: 20,
  PADDING_TOP: 120,
  PADDING_BOTTOM: 160,

};

const COPY = {
  back: { en: "News", cn: "动态" },
  source: { en: "Open source", cn: "查看原文" },
  untitled: { en: "Untitled", cn: "未命名" },
  missing: { en: "This item could not be found.", cn: "找不到这条内容。" },
};

const pick = (pair, isCn) => (isCn ? pair.cn : pair.en);

export default function NewsDetailPageComponent({ slug, initialItem = null }) {
  const { isCn } = useContext(LanguageContext) || {};
  const { isMobile } = useContext(DeviceContext) || {};
  const { fonts } = useFont() || {};
  const { item: fetchedItem, loading, notFound } = useNewsSlugData(slug, initialItem);
  const item = initialItem || fetchedItem;

  // Token first: the hook returns a snapshot hex, which would freeze the skin.
  // var(--color-fg) follows :root and [data-theme=dark] with no JS.
  const text = "var(--color-fg)";
  const hairline = "var(--hairline)";
  const bodyFont = fonts?.body;
  const titleFont = fonts?.title || bodyFont;

  const wrap = {
    maxWidth: LAYOUT.MAX_WIDTH,
    margin: "0 auto",
    padding: isMobile
      ? LAYOUT.PADDING_X_MOBILE + "px 0 " + LAYOUT.PADDING_BOTTOM + "px"
      : LAYOUT.PADDING_X_DESKTOP + "px 0 " + LAYOUT.PADDING_BOTTOM + "px",
    paddingTop: isMobile ? 96 : LAYOUT.PADDING_TOP,
    color: text,
  };

  if (loading) return <LoadingAnimation />;

  if (notFound || !item) {
    return (
      <div style={wrap}>
        <NoDataInfo message={pick(COPY.missing, isCn)} />
        <p style={{ marginTop: 24 }}>
          <Link href="/news" style={{ color: text, fontFamily: bodyFont }} >
            ← {pick(COPY.back, isCn)}
          </Link>
        </p>
      </div>
    );
  }

  const source = item.web_url || item.pdf_url || item.video_url || "";
  const metaParts = [item.author, item.type, item.year, item.published_at]
    .filter(Boolean)
    .map(String);
  const paragraphs = Array.isArray(item.paragraphs)
    ? item.paragraphs
    : typeof item.paragraphs === "string" && item.paragraphs.trim()
      ? item.paragraphs.split(/\n{2,}/)
      : [];

  return (
    <article style={wrap}>
      <p style={{ margin: "0 0 28px" }}>
        <Link href="/news" style={{ color: text, fontFamily: bodyFont, fontSize: "var(--font-size-sm)", opacity: 0.6, textDecoration: "none" }}>
          ← {pick(COPY.back, isCn)}
        </Link>
      </p>

      <h1
        style={{
          fontFamily: titleFont,
          fontSize: isMobile ? "var(--font-size-xl)" : "var(--font-size-hero)",
          lineHeight: 1.25,
          fontWeight: 700,
          margin: 0,
          color: text,
        }}
      >
        {item.title || pick(COPY.untitled, isCn)}
      </h1>

      {item.subtitle ? (
        <p style={{ fontFamily: bodyFont, fontSize: "var(--font-size-md)", opacity: 0.7, margin: "12px 0 0" }}>{item.subtitle}</p>
      ) : null}

      {metaParts.length ? (
        <p
          style={{
            fontFamily: bodyFont,
            fontSize: "var(--font-size-xs)",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            opacity: 0.55,
            margin: "18px 0 0",
          }}
        >
          {metaParts.join(" · ")}
        </p>
      ) : null}

      <div style={{ borderTop: "1px solid " + hairline, margin: "28px 0 32px" }} />

      {item.cover_img_url ? (
        <img
          src={item.cover_img_url}
          alt={item.title || ""}
          style={{ display: "block", width: "100%", height: "auto", marginBottom: 32 }}
        />
      ) : null}

      {item.summary ? (
        <p style={{ fontFamily: bodyFont, fontSize: "var(--font-size-md)", lineHeight: 1.8, margin: "0 0 24px" }}>{item.summary}</p>
      ) : null}

      {paragraphs.map((paragraph, index) => (
        <p
          key={index}
          style={{ fontFamily: bodyFont, fontSize: "var(--font-size-base)", lineHeight: 1.95, margin: "0 0 20px" }}
        >
          {paragraph}
        </p>
      ))}

      {source ? (
        <p style={{ margin: "40px 0 0", borderTop: "1px solid " + hairline, paddingTop: 20 }}>
          <a
            href={source}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: text, fontFamily: bodyFont, fontSize: "var(--font-size-sm)", letterSpacing: "0.06em", textTransform: "uppercase" }}
          >
            {pick(COPY.source, isCn)} ↗
          </a>
        </p>
      ) : null}
    </article>
  );
}
