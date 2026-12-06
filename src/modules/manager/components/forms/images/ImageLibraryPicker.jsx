"use client";

/**
 * ImageLibraryPicker — choose a cover from the images that already exist.
 *
 * Typing a URL by hand is how a cover ends up pointing at nothing (or at another
 * project's bucket). The Image collection already holds every uploaded file, so
 * the safe path is to pick from it; the manual field stays for the rare external
 * link.
 *
 * Controllable variant: pass open/onOpenChange to drive it from a parent trigger
 * (see LegacyImageUploadSection, which puts the trigger inline with the mode
 * switch). Pass hideTrigger to render ONLY the panel. Without those props it
 * keeps its built-in trigger button.
 */
import { useEffect, useState } from "react";
import Image from "next/image";

const PICKER = { MIN_CELL_PX: 88, MAX_HEIGHT_PX: 260, THUMB_PX: 96 };
import useFont from "@/hooks/useFont";

export default function ImageLibraryPicker({
  onPick,
  disabled = false,
  isCn = false,
  open: controlledOpen,
  onOpenChange,
  hideTrigger = false,
}) {
  const { inputFontFamily } = useFont();
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;
  const setOpen = (next) => {
    const value = typeof next === "function" ? next(open) : next;
    if (isControlled) onOpenChange && onOpenChange(value);
    else setInternalOpen(value);
  };

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) return undefined;
    let alive = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loading before fetch
    setLoading(true);
    fetch("/api/image")
      .then((res) => (res.ok ? res.json() : { data: [] }))
      .then((body) => {
        if (!alive) return;
        const list = Array.isArray(body?.data) ? body.data : [];
        setRows(list.filter((row) => row.img_url));
      })
      .catch(() => {})
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [open]);

  const trigger = hideTrigger ? null : (
    <button
      type="button"
      onClick={() => setOpen((v) => !v)}
      disabled={disabled}
      style={{ marginTop: 8, border: "1px solid var(--hairline-mid)", background: "transparent", color: "var(--color-fg)", cursor: disabled ? "default" : "pointer", fontFamily: inputFontFamily, fontSize: "var(--font-size-xs)", padding: "6px 10px" }}
    >
      {open ? (isCn ? "收起图片库" : "Hide image library") : isCn ? "选择已有图片" : "Choose existing image"}
    </button>
  );

  if (!open) return trigger;

  const q = query.trim().toLowerCase();
  const shown = q
    ? rows.filter((row) =>
        [row.tag_en, row.tag_cn, row.type].some((v) => String(v || "").toLowerCase().includes(q))
      )
    : rows;

  const label = (en, cn) => (isCn ? cn : en);

  return (
    <>
    {trigger}
    <div
      role="dialog"
      aria-label={label("Choose an existing image", "选择已有图片")}
      style={{
        marginTop: 10,
        border: "1px solid var(--hairline-mid)",
        background: "var(--color-bg)",
        padding: 12,
      }}
    >
      <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={label("Filter by tag…", "按标签筛选…")}
          aria-label={label("Filter images", "筛选图片")}
          style={{
            flex: 1,
            minWidth: 0,
            border: "1px solid var(--hairline-mid)",
            background: "transparent",
            color: "var(--color-fg)",
            fontFamily: inputFontFamily,
            fontSize: "var(--font-size-xs)",
            padding: "6px 8px",
          }}
        />
        <button
          type="button"
          onClick={() => setOpen(false)}
          style={{
            border: "1px solid var(--hairline-mid)",
            background: "transparent",
            color: "var(--color-fg)",
            cursor: "pointer",
            fontFamily: inputFontFamily,
            fontSize: "var(--font-size-xs)",
            padding: "6px 10px",
          }}
        >
          {label("Close", "关闭")}
        </button>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
        <span style={{ fontFamily: inputFontFamily, fontSize: "var(--font-size-2xs)", opacity: 0.55 }}>
          {loading ? label("Loading…", "加载中…") : shown.length + " " + label("images", "张图片")}
        </span>
      </div>

      <div
        role="listbox"
        aria-label={label("Existing images", "已有图片")}
        style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(" + PICKER.MIN_CELL_PX + "px, 1fr))", gap: 8, maxHeight: PICKER.MAX_HEIGHT_PX, overflowY: "auto" }}
      >
        {shown.map((row) => (
          <button
            key={row._id || row.img_url}
            type="button"
            role="option"
            aria-selected="false"
            onClick={() => { onPick(row.img_url); setOpen(false); }}
            title={row.tag_en || row.tag_cn || row.img_url}
            style={{ padding: 0, border: "1px solid var(--hairline)", background: "transparent", cursor: "pointer", aspectRatio: "1 / 1", overflow: "hidden" }}
          >
            <Image
              src={row.img_url}
              alt={row.tag_en || row.tag_cn || ""}
              width={PICKER.THUMB_PX}
              height={PICKER.THUMB_PX}
              loading="lazy"
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
          </button>
        ))}
      </div>
    </div>
    </>
  );
}
