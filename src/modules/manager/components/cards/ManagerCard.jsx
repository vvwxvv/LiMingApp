"use client";

import React, { useState, useMemo, useCallback, useRef, useEffect } from "react";
import Link from "next/link";
import IconHover, { iconWeightStyle } from "@/components/animations/IconHover";
import MarkChips from "@/modules/manager/components/ui/ManagerMarkChips";
import { getMarkValue } from "@/utils/mediaMarks";
import { Trash2, ChevronDown, Edit2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ImageZoomModal from "@/components/images/ImageZoomModal";

import QuickEditRow from "@/modules/manager/components/quickedit/QuickEditRow";
import RedDotToggleForSold from "@/modules/manager/components/ui/ManagerRedDotToggleForSold";

import DividerLine from "@/components/others/DividerLine";


import useAppType from "@/hooks/useAppType";
import useFont from '@/hooks/useFont';
import CardMediaPreview from "@/modules/manager/components/media/CardMediaPreview";
import UnderlineTitleAnimation from "@/components/animations/UnderlineTitleAnimation";
import VideoPlayer from "@/components/videos/VideoPlayer";
import { getArtworkOrder } from "@/utils/artworkOrder";
import { shouldHideArtistField } from "@/utils/artistUtils";
import { DEBOUNCE_MS, isVideoUrl, isImageField, editTargetFor, ANIMATION_VARIANTS, DEFAULT_CONFIG } from "./ManagerCard.utils";

// ============================================================
// CARD HEAD LINE (catalogue no. + status) — merged from ManagerCardMeta
// ============================================================
/**
 * ManagerCardMeta — the archive line above a card title: catalogue number on the
 * left, a status dot on the right. Values come from the record itself (no
 * hardcoded field names beyond the fallbacks), so every Prisma collection that
 * feeds ManagerCard gets the same head.
 */
function ManagerCardMeta({ item = {}, idFields = [], statusField = "status" }) {
  const rawNo =
    idFields.map((f) => item[f]).find((v) => v != null && v !== "") ??
    item.catalog_no ?? item.no ?? item.id ?? "";
  const no = String(rawNo).replace(/^test-/, "").slice(-3).toUpperCase() || "001";
  const status = item[statusField] ?? item.published ?? item.draft ? (item[statusField] ?? (item.draft ? "Draft" : "Published")) : "";
  const draft = String(status).toLowerCase() === "draft";

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        marginBottom: 12,
        fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)",
        fontSize: "var(--font-size-3xs)",
        letterSpacing: "0.12em",
        textTransform: "uppercase",
        color: "currentColor",
        opacity: 0.55,
      }}
    >
      <span>LM-{no}</span>
      {status ? (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <span
            aria-hidden="true"
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              border: "1px solid currentColor",
              background: draft ? "transparent" : "currentColor",
            }}
          />
          {String(status)}
        </span>
      ) : null}
    </div>
  );
}

// ============================================================
// HELPERS (value formatting) — merged from managerCardFormat
// ============================================================
/**
 * managerCardFormat — value formatting shared by the card and its expanded panel.
 *
 * Moved out of ManagerCard so the file stays inside the size gate while the
 * quick-edit row was added. Behaviour is unchanged.
 */

/* isVideoUrl moved to .utils */

// ============================================================
// Helper function to detect if a field is image-related
// ============================================================
/* isImageField moved to .utils */

// ============================================================
// Helper function to format field values
// ============================================================
const formatFieldValue = (
  value,
  fieldKey,
  onImageClick,
  isInlineDisplay = false
) => {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  // `mark` is a JSON object — show it as chips with the raw token, so a
  // manager can tell which mark is which (never "[object Object]").
  if (fieldKey === "mark" && typeof value === "object") {
    return <MarkChips mark={value} showToken />;
  }

  if (isImageField(fieldKey) && typeof value === "string" && value.trim()) {
    if (isInlineDisplay) {
      return null;
    }
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          marginTop: "4px",
        }}
      >
        <img
          src={value}
          alt={fieldKey}
          onClick={(e) => {
            e.stopPropagation();
            if (onImageClick) onImageClick(value);
          }}
          onError={(e) => {
            e.target.src = "/error.png";
          }}
          style={{
            width: "64px",
            height: "64px",
            objectFit: "cover",
            borderRadius: "4px",
            cursor: "pointer",
            transition: "opacity 0.2s",
          }}
          className="hover:opacity-80"
        />
        <span
          onClick={(e) => {
            e.stopPropagation();
            if (onImageClick) onImageClick(value);
          }}
          style={{
            fontSize: "var(--font-size-xs)",
            cursor: "pointer",
            textDecoration: "none",
          }}
          className="hover:underline"
        >
          Click to view
        </span>
      </div>
    );
  }

  if (Array.isArray(value)) {
    const filtered = value.filter(
      (item) => item !== null && item !== undefined && item !== ""
    );
    if (filtered.length === 0) return null;

    return filtered.map((item, index) => (
      <div
        key={index}
        style={{ display: "flex", gap: "8px", marginBottom: "4px" }}
      >
        <div
          style={{
            width: "3px",
            backgroundColor: "var(--color-fg)",
            flexShrink: 0,
            minHeight: "1em",
          }}
        />
        <div style={{ flex: 1 }} className="break-all max-w-full">
          {String(item)}
        </div>
      </div>
    ));
  }

  // JSON fields (mark / order) are objects now — never fall through to
  // String(value) ("[object Object]").
  if (typeof value === "object") {
    const markValue = getMarkValue(value);
    if (markValue) return markValue;
    const parts = Object.entries(value)
      .filter(([, v]) => v !== "" && v !== null && v !== undefined)
      .map(([k, v]) => `${k}: ${v}`);
    return parts.length ? parts.join(" · ") : null;
  }

  return String(value);
};

// ============================================================
// EDIT TARGET — merged from managerCardEditTarget
// ============================================================
/**
 * managerCardEditTarget - where a card's pencil should point.
 *
 * Keeping this out of the card component keeps that file under its size gate and
 * makes the rule testable: a collection that knows its edit URL hands the card a
 * function; anything else leaves the pencil as an action.
 */
/* editTargetFor moved to .utils */

// ============================================================
// EDIT / DELETE BUTTON — merged from EditAndDeleteButtonOnManagerCard
// ============================================================
/* DEBOUNCE_MS moved to .utils */
const EditAndDeleteButtonOnManagerCard = ({
  icon: Icon,
  onClick,
  label,
  isEdit = false,
  href = null,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [navigating, setNavigating] = useState(false);
  const [pressed,   setPressed]   = useState(false);
  // Hover feedback is glyph weight + a short shake; no yellow fill, no underline.
  const [hovered,   setHovered]   = useState(false);
  const navTimerRef = useRef(0);

  const lastClickRef  = useRef(0);
  const isMountedRef  = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      clearTimeout(navTimerRef.current);
    };
  }, []);

  // ─── Pointer handlers ─────────────────────────────────────────────────────
  // Press feedback only. The ACTION lives on click (below): an action bound to
  // pointerup is lost when the pointer leaves the 36px circle between down and
  // up — and it never fires for Enter/Space, so the button was dead for keyboard
  // users (measured: focus + Enter left the URL unchanged).
  const handlePointerDown = useCallback(() => { if (!isLoading) setPressed(true); }, [isLoading]);
  const handlePointerLeave = useCallback(() => setPressed(false), []);

  const handleClick = useCallback(async (e) => {
    setPressed(false);
    e.stopPropagation();

    const now = Date.now();
    if (now - lastClickRef.current < DEBOUNCE_MS || isLoading || !onClick) return;
    lastClickRef.current = now;

    if (isEdit) {
      setIsLoading(true);
      try {
        await onClick(e);
      } finally {
        // Guard: component may have unmounted if onClick triggered navigation
        if (isMountedRef.current) setIsLoading(false);
      }
    } else {
      onClick(e);
    }
  }, [isLoading, isEdit, onClick]);

  // ─── Styling ──────────────────────────────────────────────────────────────
  const buttonClass = [
    'w-9 h-9 mgr-tap flex items-center justify-center',
    'border-2 rounded-full',
    'transition-all duration-200',
    'touch-manipulation select-none',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1',
    'focus-visible:ring-black dark:focus-visible:ring-white',
    isLoading
      ? 'bg-gray-200 border-gray-300 opacity-70 cursor-not-allowed text-gray-400'
      : [
          // Dark mode used to fill the circle white while the glyph stayed
          // white too (globals forces .text-black to white in dark), which
          // rendered as a blank dot. Keep the circle transparent in dark so
          // the white border + glyph read properly.
          'bg-transparent dark:bg-transparent border-black dark:border-white text-black',
          // Hover keeps the circle neutral: the glyph thickens and shakes
          // instead of changing colour.
          'no-underline hover:no-underline hover:text-black dark:hover:text-white',
          'disabled:opacity-50 disabled:cursor-not-allowed',
        ].join(' '),
  ].join(' ');

  // Navigation belongs in a link: one click works with the mouse, the keyboard,
  // a screen reader, a middle-click and a long-press menu, and Next prefetches
  // the route. Actions that do not navigate stay buttons.
  if (href) {
    const spin = navigating && isEdit;
    return (
      <Link
        href={href}
        aria-label={label}
        title={label}
        aria-busy={spin}
        data-nav-pending={spin ? "1" : "0"}
        // Round icon buttons carry their own feedback (bold glyph + shake); the
        // global hairline underline has nowhere to draw and looked like a slip.
        data-no-gs-hover=""
        className={buttonClass + ' transition-transform active:scale-95 no-underline'}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        onClick={(e) => {
          e.stopPropagation();
          // Immediate feedback: the route can take seconds to load on a cold
          // dev server; the spinner shows at once instead of the click feeling
          // dead. Clears on unmount (navigation) or after a timeout.
          setNavigating(true);
          clearTimeout(navTimerRef.current);
          navTimerRef.current = setTimeout(() => setNavigating(false), 8000);
        }}
        onPointerDown={handlePointerDown}
        onPointerLeave={handlePointerLeave}
        style={{ WebkitTapHighlightColor: 'transparent' }}
      >
        {spin ? (
          <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" aria-hidden="true" />
        ) : (
          <IconHover hovered={hovered}>
            <Icon size={16} style={iconWeightStyle(hovered)} />
          </IconHover>
        )}
      </Link>
    );
  }

  return (
    <motion.button
      type="button"
      onPointerDown={handlePointerDown}
      onPointerLeave={() => { handlePointerLeave(); setHovered(false); }}
      onPointerEnter={() => setHovered(true)}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      onClick={handleClick}
      disabled={isLoading}
      animate={{
        scale:   pressed && !isLoading ? 0.92 : 1,
        opacity: pressed && !isLoading ? 0.7  : 1,
      }}
      transition={
        pressed
          ? { duration: 0.05 }
          : { duration: 0.18, ease: 'easeOut' }
      }
      whileHover={!isLoading ? { scale: pressed ? 0.92 : 1.05 } : {}}
      className={buttonClass}
      aria-label={label}
    title={label}
      aria-busy={isLoading}
      data-no-gs-hover=""
      style={{ WebkitTapHighlightColor: 'transparent' }}
    >
      {isLoading && isEdit ? (
        <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
      ) : (
        <IconHover hovered={hovered}>
          <Icon size={16} style={iconWeightStyle(hovered)} />
        </IconHover>
      )}
    </motion.button>
  );
};

// ============================================================
// EDIT ACTION — merged from ManagerCardEditAction
// ============================================================
/**
 * The card's pencil: a link when the collection knows its edit URL, an action
 * otherwise. One place decides that, so no card needs its own click handling.
 */
function ManagerCardEditAction({ item, editHref, onEdit, isCn }) {
  return (
    <EditAndDeleteButtonOnManagerCard
      icon={Edit2}
      href={editTargetFor(editHref, item)}
      onClick={(e) => {
        e?.stopPropagation?.();
        onEdit(item._id || item.id);
      }}
      label={isCn ? "编辑" : "Edit"}
      isEdit
    />
  );
}

// ============================================================
// COMPACT CARD — merged from ManagerCardCompactView
// ============================================================
function ManagerCardCompactView({ w, isCn, open, onToggle, onZoom, onEdit, onDelete, reorder, onDragStart, onDragOver, onDrop, cardView }) {
  const raw = w.__raw || w;
  const fields = Array.isArray(cardView?.fields) ? cardView.fields : null;
  const val = (key) => { const v = raw[key]; return Array.isArray(v) ? v.filter(Boolean).join(", ") : v == null ? "" : String(v); };
  const labelOf = (f) => { const l = f && f.label; if (!l) return (f && f.key) || ""; if (typeof l === "string") return l; return l[isCn ? "cn" : "en"] || l.en || (f && f.key) || ""; };
  const hideArtist = shouldHideArtistField();
  const metaText = fields ? fields.filter((f) => !(hideArtist && f.key === "artist")).slice(0, 3).map((f) => val(f.key)).filter(Boolean).join(" · ") : (hideArtist ? [w.type, w.year] : [w.artist, w.type, w.year]).filter(Boolean).join(" · ");
  const t = (cn, en) => (isCn ? cn : en);
  const media = w.cover ? (
    <div className="media has" onClick={onZoom}>
      <img src={w.cover} alt={w.title} loading="lazy" />
      <span className="zoom cap">{t("查看 ↗", "View ↗")}</span>
    </div>
  ) : (
    <div className="media">
      <div className="plate">
        <span className="mk tl" /><span className="mk tr" /><span className="mk bl" /><span className="mk br" />
        <div className="pt cap"><span>{t("图录", "Plate")}</span><span>{w.year}</span></div>
        <h4>{w.title || t("无标题", "Untitled")}</h4>
        <div className="pb cap"><span>{w.type}</span><span>{t("无封面", "No cover")}</span></div>
      </div>
    </div>
  );
  return (
    <article className={`card ${open ? "open" : ""}`} data-id={w.id} draggable={reorder}
      onDragStart={(e) => onDragStart && onDragStart(e, w.id)}
      onDragOver={(e) => { if (reorder) e.preventDefault(); onDragOver && onDragOver(w.id); }}
      onDrop={(e) => { if (reorder) { e.preventDefault(); onDrop && onDrop(w.id); } }}>
      <span className="handle cap">⠿</span>
      {media}
      <div className="cbody">
        <div className="ctop cap" />
        <div>
          <h3>{w.title || t("无标题", "Untitled")}</h3>
          {metaText ? <p className="cmeta">{metaText}</p> : null}
        </div>
        <dl className="more">
          {fields ? fields.map((f) => (
            <React.Fragment key={f.key}>
              <dt className="cap">{labelOf(f)}</dt><dd>{val(f.key) || "—"}</dd>
            </React.Fragment>
          )) : (
            <>
              <dt className="cap">{t("系列", "Series")}</dt><dd>{w.series}</dd>
              <dt className="cap">{t("尺寸", "Dimensions")}</dt><dd>{w.dims || "—"}</dd>
              <dt className="cap">{t("时长", "Duration")}</dt><dd>{w.duration || "—"}</dd>
              <dt className="cap">{t("备注", "Notes")}</dt><dd>{w.notes || "—"}</dd>
            </>
          )}
        </dl>
      </div>
      {/* Footer: expand toggle | order number (centre, hidden when absent) | edit + delete */}
      <div className="cfoot">
        <button
          className="tog xplus-btn"
          onClick={onToggle}
          aria-expanded={open}
          aria-label={open ? t("收起详情", "Collapse details") : t("展开详情", "Expand details")}
          title={open ? t("收起详情", "Collapse details") : t("展开详情", "Expand details")}
        >
          <span className="xplus" aria-hidden="true" />
        </button>
        <span className="cfoot-ord cap" aria-label={isCn ? "顺序" : "Order"}>
          {w.ord != null && w.ord !== "" ? w.ord : null}
        </span>
        <span className="cfoot-act">
          <button className="ib" style={{ color: "#0a0a0a" }} title={isCn ? "编辑" : "Edit"} onClick={(e) => { e.stopPropagation(); onEdit && onEdit(w); }}><svg viewBox="0 0 16 16" fill="none" stroke="#0a0a0a" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.5 2.5l3 3L5 14H2v-3z M9 4l3 3" /></svg></button>
          <button className="ib del" style={{ color: "#0a0a0a" }} title={isCn ? "删除" : "Delete"} onClick={(e) => { e.stopPropagation(); onDelete && onDelete(w); }}><svg viewBox="0 0 16 16" fill="none" stroke="#0a0a0a" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 4h11M6 4V2.5h4V4M4 4l.7 9.5h6.6L12 4M6.8 6.5v5M9.2 6.5v5" /></svg></button>
        </span>
      </div>
    </article>
  );
}


// ============================================================
// Animation Variants
// ============================================================
/* ANIMATION_VARIANTS moved to .utils */
// ============================================================
// Default Config
// ============================================================
/* DEFAULT_CONFIG moved to .utils */
// ============================================================
// Helper function to detect if URL is a video
// ============================================================

// ============================================================
// Component to render inline image fields as card images
// ============================================================
const InlineImageDisplay = ({
  fields,
  item,
  onImageClick,
  imageKey,
  videoKey,
  useOriginalSize,
  objectFit,
  maxHeight,
  minHeight,
  customHeight,
  customWidth,
  aspectRatio,
  isCn,
}) => {
  const imageFields = fields.filter(
    (f) =>
      isImageField(f.key) &&
      item[f.key] &&
      typeof item[f.key] === "string" &&
      item[f.key].trim() &&
      f.key !== imageKey &&
      f.key !== videoKey
  );

  if (imageFields.length === 0) return null;

  return (
    <>
      {imageFields.map((field) => (
        <CardMediaPreview
          key={field.key}
          hasVideo={false}
          hasImage={true}
          videoUrl={null}
          imageUrl={item[field.key]}
          altText={field.label}
          onPreview={(e) => {
            e.stopPropagation();
            onImageClick(item[field.key]);
          }}
          isCn={isCn}
          useOriginalSize={useOriginalSize}
          customHeight={customHeight}
          customWidth={customWidth}
          maxHeight={maxHeight}
          minHeight={minHeight}
          objectFit={objectFit}
          aspectRatio={aspectRatio}
        />
      ))}
    </>
  );
};

// ============================================================
// Shared sub-components to avoid duplication
// ============================================================

/** Title + underline animation */
const CardTitle = ({ titleValue, isHovered, setIsHovered, merged }) => {
  const { contentTitleFontFamily } = useFont();
  return (
    <div
      className="relative mb-3 inline-block w-full"
      data-card-title=""
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <UnderlineTitleAnimation
        title={titleValue}
        isHovered={isHovered}
        className={merged.typography.title.className}
        style={{
          ...merged.typography.title.style,
          position: "relative",
          display: "inline-block",
          fontFamily: contentTitleFontFamily,
        }}
      />
    </div>
  );
};

/** Summary row – with word break for long text */
const SummaryRow = ({ summaryFields, item, merged, handleInlineImageClick }) => {
  const { contentFontFamily } = useFont();
  if (summaryFields.length === 0) return null;
  return (
    <div
      className="flex items-center gap-2 flex-wrap w-full mb-3 text-black dark:text-white"
      style={{ ...merged.typography.sub.style, fontFamily: contentFontFamily }}
    >
      {summaryFields.map((f, index, arr) => {
        const value = formatFieldValue(
          item[f.key],
          f.key,
          handleInlineImageClick,
          true
        );
        if (!value) return null;

        return (
          <React.Fragment key={f.key}>
            <span className="break-all max-w-full inline-block">{value}</span>
            {index < arr.length - 1 && <span className="text-gray-400"> · </span>}
          </React.Fragment>
        );
      })}
    </div>
  );
};

/** Expanded detail section (video + fields) – with word break */
const ExpandedDetails = ({
  expanded,
  hasDetailFields,
  hasVideo,
  validVideoUrl,
  detailFields,
  item,
  handleInlineImageClick,
  onQuickEdit,
  isCn = false,
}) => {
  const { contentFontFamily } = useFont();
  return (
  <AnimatePresence>
    {expanded && (hasDetailFields || hasVideo) && (
      <motion.div
        variants={ANIMATION_VARIANTS.expand}
        initial="initial"
        animate="animate"
        exit="exit"
        className="mb-4 w-full"
      >
        {onQuickEdit && (
          <QuickEditRow isCn={isCn} onClick={() => onQuickEdit(item)} style={{ marginTop: -6 }} />
        )}

        {hasVideo && validVideoUrl && (
          <div
            className="w-full aspect-video mb-4 rounded overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <VideoPlayer
              videoUrl={validVideoUrl}
              controls={true}
              className="w-full h-full"
            />
          </div>
        )}

        {hasDetailFields && (
          <>
            <DividerLine />
            <div className="max-h-64 overflow-y-auto pr-2 w-full">
              {detailFields.map((f) => {
                const value = formatFieldValue(
                  item[f.key],
                  f.key,
                  handleInlineImageClick,
                  true
                );
                if (!value) return null;

                return (
                  <motion.div
                    key={f.key}
                    className="text-black dark:text-white mb-2 w-full"
                    style={{ fontSize: "var(--font-size-sm)", fontFamily: contentFontFamily }}
                    variants={ANIMATION_VARIANTS.fadeIn}
                  >
                    <span className="font-medium">{f.label}:</span>{" "}
                    <div
                      className={`${
                        Array.isArray(item[f.key]) ? "mt-1" : "inline"
                      } break-all max-w-full`}
                    >
                      {value}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </>
        )}
      </motion.div>
    )}

  </AnimatePresence>
  );
};

/** Edit/Delete action buttons */
const ActionButtons = ({ showActions, onEdit, onDelete, item, isCn, orderValue, editHref }) => {
  if (!showActions) return null;
  return (
    <div className="mt-auto mb-4 flex items-center gap-3 w-full">
      <ManagerCardEditAction item={item} editHref={editHref} onEdit={onEdit} isCn={isCn} />

      {/* Order number — bottom-center */}
      {orderValue !== null && orderValue !== undefined && orderValue !== "" ? (
        <>
          <DividerLine style={{ flex: "1 1 auto", width: "auto", minWidth: 16 }} />
          <span
            style={{
              flex: "0 0 auto",
              fontSize: "var(--icon-md)",
              fontWeight: 700,
              lineHeight: 1,
              color: "var(--color-fg)",
            }}
          >
            {orderValue}
          </span>
          <DividerLine style={{ flex: "1 1 auto", width: "auto", minWidth: 16 }} />
        </>
      ) : (
        <DividerLine style={{ flex: "1 1 auto", width: "auto", minWidth: 24 }} />
      )}

      <span style={{ display: "inline-flex", flex: "0 0 auto", marginRight: -6 }}>
        <EditAndDeleteButtonOnManagerCard
          icon={Trash2}
          onClick={(e) => {
            e?.stopPropagation?.();
            onDelete(item);
          }}
          label={isCn ? "删除" : "Delete"}
          danger
        />
      </span>
    </div>
  );
};

/** Sold dot badge (bottom-right corner). */
const SoldBadge = ({ item, shifted = false }) => {
  if (
    typeof item.sold === "undefined" ||
    item.sold === null ||
    item.sold === ""
  )
    return null;
  return (
    <div className={`absolute bottom-2 z-20 ${shifted ? "right-10" : "right-2"}`}>
      <RedDotToggleForSold sold={item.sold} />
    </div>
  );
};

// ============================================================
// Main Component
// ============================================================
const ManagerCardFull = ({
  item = {},
  fields = [],
  titleField,
  imageKey = "img_url",
  videoKey = "video_url",
  showActions = true,
  summaryFieldCount = 2,
  isCn = false,
  style = {},
  config = DEFAULT_CONFIG,
  orderKey = "artist_page_order",
  showOrder = true,
  onEdit,
  onDelete,
  onCardClick,
  onImageClick,
  onQuickEdit,
  editHref,
  // --- Flexible image sizing props ---
  useOriginalSize = false,
  customHeight = null,
  customWidth = null,
  maxHeight = 800,
  minHeight = 0,
  objectFit = "cover",
  // Archive card: covers are always a 4:3 crop, never the image's own ratio.
  aspectRatio = "4 / 3",
}) => {
  const [expanded, setExpanded] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewImageUrl, setPreviewImageUrl] = useState(null);
  const [isHovered, setIsHovered] = useState(false);
  useAppType();
  const { contentFontFamily, contentTitleFontFamily } = useFont();

  const merged = useMemo(
    () => ({
      ...DEFAULT_CONFIG,
      ...config,
      ui: { ...DEFAULT_CONFIG.ui, ...config.ui },
      typography: { ...DEFAULT_CONFIG.typography, ...config.typography },
    }),
    [config]
  );

  // ---------- Derived ----------
  const videoUrl = item[videoKey];
  const imageUrl = item[imageKey];

  const hasVideo = useMemo(() => isVideoUrl(videoUrl), [videoUrl]);
  const hasImage = !!imageUrl;
  const hasMedia = hasVideo || hasImage;

  const hasVideoOnly = hasVideo && !hasImage;

  const orderDisplay = showOrder ? getArtworkOrder(item, orderKey) : "";
  const hasOrderBadge =
    showOrder &&
    orderDisplay !== "" &&
    orderDisplay !== null &&
    orderDisplay !== undefined;

  const validImageUrl = hasImage ? imageUrl : "/placeholder.png";
  const validVideoUrl = hasVideo ? videoUrl : null;

  const titleValue = useMemo(() => {
    if (titleField && item[titleField]) return item[titleField];
    const first = fields.find((f) => item[f.key]);
    return first ? item[first.key] : "Untitled";
  }, [titleField, item, fields]);

  const titleFieldKey = useMemo(() => {
    if (titleField) return titleField;
    const firstFieldWithValue = fields.find((f) => item[f.key]);
    return firstFieldWithValue?.key || null;
  }, [titleField, fields, item]);

  const displayFields = useMemo(() => {
    return fields.filter((f) => {
      if (f.key === titleFieldKey) return false;
      if (f.key === imageKey || f.key === videoKey) return false;

      const value = item[f.key];

      if (Array.isArray(value)) {
        const filtered = value.filter(
          (v) => v !== null && v !== undefined && v !== ""
        );
        return filtered.length > 0;
      }

      return value !== null && value !== undefined && value !== "";
    });
  }, [fields, titleFieldKey, item, imageKey, videoKey]);

  const summaryFields = useMemo(
    () => displayFields.slice(0, summaryFieldCount),
    [displayFields, summaryFieldCount]
  );

  const detailFields = useMemo(
    () => displayFields.slice(summaryFieldCount),
    [displayFields, summaryFieldCount]
  );

  const hasDetailFields = detailFields.length > 0;
  const hasExpandableContent = hasVideoOnly ? true : hasDetailFields;

  const handlePreview = useCallback(
    (e) => {
      e.stopPropagation();
      // The card only renders CardMediaPreview for the still image, so clicking
      // it must always open the image zoom. A record can carry a video_url while
      // the card still shows a cover image; gating on hasVideo silently dead-
      // clicked every such card.
      if (!hasImage) return;
      if (onImageClick) onImageClick(validImageUrl);
      else {
        setPreviewImageUrl(validImageUrl);
        setShowPreview(true);
      }
    },
    [hasImage, validImageUrl, onImageClick]
  );

  const handleToggleExpand = useCallback(() => {
    setExpanded((prev) => !prev);
  }, []);

  const handleAccordionClick = useCallback(
    (e) => {
      e.stopPropagation();
      if (hasExpandableContent) {
        setExpanded((prev) => !prev);
      }
    },
    [hasExpandableContent]
  );

  const handleInlineImageClick = useCallback(
    (imgUrl) => {
      if (onImageClick) {
        onImageClick(imgUrl);
      } else {
        setPreviewImageUrl(imgUrl);
        setShowPreview(true);
      }
    },
    [onImageClick]
  );

  const handleClosePreview = useCallback(() => {
    setShowPreview(false);
    setPreviewImageUrl(null);
  }, []);

  // Shared media sizing props
  const mediaSizingProps = {
    useOriginalSize,
    customHeight,
    customWidth,
    maxHeight,
    minHeight,
    objectFit,
    aspectRatio,
  };

  // ============================================================
  // ACCORDION CARD (No Media OR Video-Only)
  // ============================================================
  if (!hasMedia || hasVideoOnly) {
    return (
      <motion.div
        className={`
          ${merged.ui.backgroundColor}
          ${merged.ui.borderStyle}
          ${merged.ui.shadowStyle}
          ${merged.ui.hoverTransition}
          ${merged.ui.roundedCorners}
          ${merged.ui.accordionCardHeight}
          ${merged.ui.spacing.cardMargin}
          overflow-hidden relative flex flex-col w-full
        `}
        style={style}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {/* Inline Image Fields Display */}
        <InlineImageDisplay
          fields={fields}
          item={item}
          onImageClick={handleInlineImageClick}
          imageKey={imageKey}
          videoKey={videoKey}
          isCn={isCn}
          {...mediaSizingProps}
        />

        <div
          className={`${merged.ui.spacing.cardPadding} flex flex-col flex-grow relative w-full`}
        >
          {/* Accordion Header */}
          <div
            className={`flex items-center justify-between group w-full ${
              hasExpandableContent ? "cursor-pointer" : ""
            }`}
            onClick={handleAccordionClick}
          >
            <div
              className="relative flex-grow"
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
            >
              <UnderlineTitleAnimation
                title={titleValue}
                isHovered={isHovered}
                className={merged.typography.title.className}
                style={{
                  ...merged.typography.title.style,
                  position: "relative",
                  display: "inline-block",
                  fontFamily: contentTitleFontFamily,
                }}
              />
            </div>

            {hasExpandableContent && (
              <motion.div
                animate={{ rotate: expanded ? 180 : 0 }}
                transition={{ duration: 0.3 }}
                className="ml-4 text-black dark:text-white flex-shrink-0"
              >
                <ChevronDown size={24} />
              </motion.div>
            )}
          </div>

          {/* Summary Row – with break-all and max-width */}
          {summaryFields.length > 0 && (
            <div
              className="flex items-center gap-2 flex-wrap w-full mt-3 text-black dark:text-white"
              style={{ ...merged.typography.sub.style, fontFamily: contentFontFamily }}
            >
              {summaryFields.map((f, index, arr) => {
                const value = formatFieldValue(
                  item[f.key],
                  f.key,
                  handleInlineImageClick,
                  true
                );
                if (!value) return null;

                return (
                  <React.Fragment key={f.key}>
                    <span>
                      <span className="font-medium">{f.label}:</span>{" "}
                      <span className="break-all max-w-full inline-block">
                        {value}
                      </span>
                    </span>
                    {index < arr.length - 1 && (
                      <span className="text-gray-400"> / </span>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          )}

          {/* Expanded Content */}
          <AnimatePresence>
            {expanded && hasExpandableContent && (
              <motion.div
                variants={ANIMATION_VARIANTS.accordion}
                initial="initial"
                animate="animate"
                exit="exit"
                className="mt-4 w-full"
              >
                {onQuickEdit && (
                  <QuickEditRow isCn={isCn} onClick={() => onQuickEdit(item)} />
                )}

                {hasVideoOnly && validVideoUrl && (
                  <div
                    className="w-full aspect-video mb-4 rounded overflow-hidden"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <VideoPlayer
                      videoUrl={validVideoUrl}
                      controls={true}
                      className="w-full h-full"
                    />
                  </div>
                )}

                {hasDetailFields && (
                  <>
                    <DividerLine />
                    <div className="max-h-96 overflow-y-auto pr-2 mt-3 w-full">
                      {detailFields.map((f) => {
                        const value = formatFieldValue(
                          item[f.key],
                          f.key,
                          handleInlineImageClick,
                          true
                        );
                        if (!value) return null;

                        return (
                          <motion.div
                            key={f.key}
                            className="text-black dark:text-white mb-3 w-full"
                            style={{ fontSize: "var(--font-size-sm)", fontFamily: contentFontFamily }}
                            variants={ANIMATION_VARIANTS.fadeIn}
                          >
                            <span className="font-medium">{f.label}:</span>{" "}
                            <div
                              className={`${
                                Array.isArray(item[f.key]) ? "mt-1" : "inline"
                              } break-all max-w-full`}
                            >
                              {value}
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </>
                )}

                {/* Edit/Delete inside expanded */}
                <ActionButtons
                  showActions={showActions}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  item={item}
                  isCn={isCn}
                  editHref={editHref}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Edit/Delete when collapsed */}
          {showActions && !expanded && (
            <div className="mt-4 mb-6 flex items-center gap-3 w-full">
              <ManagerCardEditAction item={item} editHref={editHref} onEdit={onEdit} isCn={isCn} />

              {/* Order number — bottom-center */}
              {hasOrderBadge ? (
                <>
                  <DividerLine style={{ flex: "1 1 auto", width: "auto", minWidth: 16 }} />
                  <span
                    style={{
                      flex: "0 0 auto",
                      fontSize: "var(--icon-md)",
                      fontWeight: 700,
                      lineHeight: 1,
                      color: "var(--color-fg)",
                    }}
                  >
                    {orderDisplay}
                  </span>
                  <DividerLine style={{ flex: "1 1 auto", width: "auto", minWidth: 16 }} />
                </>
              ) : (
                <DividerLine style={{ flex: "1 1 auto", width: "auto", minWidth: 24 }} />
              )}

              <span style={{ display: "inline-flex", flex: "0 0 auto", marginRight: -6 }}>
                <EditAndDeleteButtonOnManagerCard
                  icon={Trash2}
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(item);
                  }}
                  label={isCn ? "删除" : "Delete"}
                  danger
                />
              </span>
            </div>
          )}
        </div>

        <ImageZoomModal
          isOpen={showPreview}
          onClose={handleClosePreview}
          imageUrl={previewImageUrl}
          title={titleValue}
          enableGifRestart
        />
      </motion.div>
    );
  }

  // ============================================================
  // STANDARD CARD (With Image — may also have video)
  // ============================================================

  // Shared card body content (title, summary, expand, actions, badges)
  const renderCardBody = () => (
    <div
      className={`${merged.ui.spacing.cardPadding} flex flex-col flex-grow relative w-full`}
    >
      <ManagerCardMeta item={item} idFields={["catalog_no", "no", "order"]} isCn={isCn} />

      <CardTitle titleValue={titleValue} isHovered={isHovered} setIsHovered={setIsHovered} merged={merged} />

      <SummaryRow
        summaryFields={summaryFields}
        item={item}
        merged={merged}
        handleInlineImageClick={handleInlineImageClick}
      />

      <ExpandedDetails
        expanded={expanded}
        hasDetailFields={hasDetailFields}
        hasVideo={hasVideo}
        validVideoUrl={validVideoUrl}
        detailFields={detailFields}
        item={item}
        onQuickEdit={onQuickEdit}
        isCn={isCn}
        handleInlineImageClick={handleInlineImageClick}
      />

      {/* Footer — hairline, DETAILS toggle left, actions right */}
      <div
        className="flex items-center justify-between gap-2 mt-auto"
        style={{ borderTop: "1px solid var(--hairline)", paddingTop: 10 }}
        onClick={(e) => e.stopPropagation()}
      >
        {(hasDetailFields || hasVideo) ? (
          <button
            type="button"
            onClick={handleToggleExpand}
            className="uppercase"
            style={{ fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)", fontSize: "var(--font-size-3xs)", letterSpacing: "0.16em", color: "inherit", opacity: 0.65 }}
          >
            {expanded ? (isCn ? "收起" : "Details −") : (isCn ? "详情" : "Details +")}
          </button>
        ) : <span />}
        <ActionButtons showActions={showActions} onEdit={onEdit} onDelete={onDelete} item={item} isCn={isCn}
          orderValue={hasOrderBadge ? orderDisplay : null} editHref={editHref} />
      </div>

      <SoldBadge item={item} shifted={false} />
    </div>
  );

  return (
    <>
      <motion.div
        className={`
          ${merged.ui.backgroundColor}
          ${merged.ui.borderStyle}
          ${merged.ui.shadowStyle}
          ${merged.ui.hoverTransition}
          ${merged.ui.roundedCorners}
          ${merged.ui.spacing.cardMargin}
          overflow-hidden relative ${onCardClick ? "cursor-pointer" : ""} flex flex-col w-full
          ${useOriginalSize ? "items-center" : ""}
        `}
        style={{
          // When useOriginalSize: no min-height constraint, let image dictate size
          // When NOT useOriginalSize: use the default cardHeight min-h
          ...(useOriginalSize
            ? { height: "auto", width: customWidth || "100%" }
            : {}),
          ...style,
        }}
        data-original-size={useOriginalSize ? "true" : "false"}
        data-card-id={item.id || item._id || ""}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={onCardClick}
        whileHover={ANIMATION_VARIANTS.card.hover}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {useOriginalSize ? (
          /* ── Original-size layout (like SeriesCard) ── */
          <div
            style={{
              display: "inline-flex",
              flexDirection: "column",
              width: "100%",
              maxWidth: "100%",
              boxSizing: "border-box",
            }}
          >
            {/* Image at original resolution */}
            <CardMediaPreview
              hasVideo={false}
              hasImage={hasImage}
              videoUrl={null}
              imageUrl={validImageUrl}
              altText={titleValue}
              onPreview={handlePreview}
              isCn={isCn}
              {...mediaSizingProps}
            />

            <InlineImageDisplay
              fields={fields}
              item={item}
              onImageClick={handleInlineImageClick}
              imageKey={imageKey}
              videoKey={videoKey}
              isCn={isCn}
              {...mediaSizingProps}
            />

            {renderCardBody()}
          </div>
        ) : (
          /* ── Fixed-height layout (default) ── */
          <>
            <CardMediaPreview
              hasVideo={false}
              hasImage={hasImage}
              videoUrl={null}
              imageUrl={validImageUrl}
              altText={titleValue}
              onPreview={handlePreview}
              isCn={isCn}
              {...mediaSizingProps}
            />

            <InlineImageDisplay
              fields={fields}
              item={item}
              onImageClick={handleInlineImageClick}
              imageKey={imageKey}
              videoKey={videoKey}
              isCn={isCn}
              {...mediaSizingProps}
            />

            {renderCardBody()}
          </>
        )}
      </motion.div>

      <ImageZoomModal
        isOpen={showPreview}
        onClose={handleClosePreview}
        imageUrl={previewImageUrl || validImageUrl}
        title={titleValue}
        enableGifRestart
      />
    </>
  );
};

/**
 * One card, two presentations.
 *
 * variant="compact" is the archive skin used by the collection layout; the
 * default is the editing card. Callers import this file only, so the two
 * cannot drift apart again as separate entry points.
 */
function ManagerCard(props) {
  if (props.variant === "compact") return <ManagerCardCompactView {...props} />;
  return <ManagerCardFull {...props} />;
}

export default React.memo(ManagerCard);
