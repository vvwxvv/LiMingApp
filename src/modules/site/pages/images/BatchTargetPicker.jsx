"use client";

/**
 * BatchTargetPicker - choose the record a batch of images belongs to.
 *
 * Order of narrowing is deliberate, because 118 artworks + exhibitions in one
 * flat menu is unreadable:
 *   1. pick the kind   (Artwork / Exhibition / Event)
 *   2. optional search (matches EN title, CN title, artist/venue, year)
 *   3. optional group  (Kind / Title / Year)
 *
 * Deliberately NOT a MUI Menu: MenuItem paints the focused item with the theme
 * primary tint, which reads as "blue" in a black-and-white UI. The list below is
 * plain divs, hover = light grey, chosen = a black left rule and bolder text.
 */

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Box, Typography } from "@mui/material";
import { GROUP_BY, KINDS, groupTargets } from "@/modules/site/pages/images/targetIndex";

const KIND_OPTIONS = ["all", "artwork", "exhibition", "event"];

export default function BatchTargetPicker({
  targets = [],
  kind = "all",
  onKindChange,
  query = "",
  onQueryChange,
  groupBy = "kind",
  onGroupByChange,
  target = null,
  onPick,
  tagEn = "",
  tagCn = "",
  onTagChange,
  isCn = false,
  t = (en) => en,
}) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const inKind = kind === "all" ? targets : targets.filter((x) => x.kind === kind);
    if (!q) return inKind;
    return inKind.filter((x) =>
      [x.titleEn, x.titleCn, x.subtitle, x.year].filter(Boolean).join(" ").toLowerCase().includes(q)
    );
  }, [targets, kind, query]);

  const groups = useMemo(() => groupTargets(visible, groupBy, isCn), [visible, groupBy, isCn]);

  const pick = (item) => {
    onPick?.(item);
    setOpen(false);
  };

  const chip = (value, label) => {
    const on = value === kind;
    return (
      <Box
        key={value}
        component="button"
        type="button"
        onClick={() => onKindChange?.(value)}
        // The global `.light button { color: black }` outranks sx, so a filled
        // chip needs its label colour inline or it prints black on black.
        style={on ? { color: "var(--color-bg)" } : undefined}
        sx={{
          px: 1.25, py: 0.5, fontSize: "var(--font-size-3xs)", letterSpacing: "0.12em", textTransform: "uppercase",
          border: "1px solid", borderColor: on ? "text.primary" : "divider",
          backgroundColor: on ? "text.primary" : "transparent",
          color: on ? "background.paper" : "text.secondary",
          cursor: "pointer", borderRadius: 0,
        }}
      >
        {label}
      </Box>
    );
  };

  const kindLabel = (value) =>
    value === "all" ? t("All", "全部") : KINDS[value][isCn ? "cn" : "en"];

  return (
    <Box ref={boxRef} sx={{ position: "relative" }}>
      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 1.5 }}>
        {KIND_OPTIONS.map((value) => chip(value, kindLabel(value)))}
      </Box>

      <Box
        component="button"
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={t("Choose a record", "选择一条记录")}
        sx={{
          width: "100%", textAlign: "left", display: "flex", alignItems: "center", gap: 1.5,
          py: 1.25, px: 1.5, border: "1px solid", borderColor: "text.primary",
          backgroundColor: "background.paper", cursor: "pointer", borderRadius: 0,
        }}
      >
        <Box sx={{ flex: 1, minWidth: 0 }}>
          {target ? (
            <Box sx={{ display: "flex", alignItems: "baseline", gap: 1, flexWrap: "wrap" }}>
              <Typography sx={{ fontSize: "var(--font-size-3xs)", letterSpacing: "0.12em", textTransform: "uppercase", color: "text.disabled" }}>
                {KINDS[target.kind][isCn ? "cn" : "en"]}
              </Typography>
              <Typography sx={{ fontSize: "var(--font-size-fine)", fontWeight: 600 }}>{target.titleEn || target.titleCn}</Typography>
              {target.titleEn && target.titleCn && (
                <Typography sx={{ fontSize: "var(--font-size-sm)", color: "text.secondary" }}>{target.titleCn}</Typography>
              )}
              {target.subtitle && <Typography sx={{ fontSize: "var(--font-size-xs)", color: "text.disabled" }}>{target.subtitle}</Typography>}
            </Box>
          ) : (
            <Typography sx={{ fontSize: "var(--font-size-sm)", color: "text.disabled" }}>
              {t("Choose a record", "选择一条记录")}
            </Typography>
          )}
        </Box>
        <Typography sx={{ fontSize: "var(--font-size-3xs)", color: "text.disabled" }}>{open ? "▲" : "▼"}</Typography>
      </Box>

      {open && (
        <Box
          sx={{
            position: "absolute", zIndex: 30, left: 0, right: 0, mt: 0.5,
            border: "1px solid", borderColor: "text.primary", backgroundColor: "background.paper",
            boxShadow: "0 10px 30px var(--hairline)", maxHeight: 460, display: "flex", flexDirection: "column",
          }}
        >
          <Box sx={{ display: "flex", gap: 1, p: 1, borderBottom: "1px solid", borderColor: "divider" }}>
            <Box
              component="input"
              value={query}
              onChange={(e) => onQueryChange?.(e.target.value)}
              placeholder={t("Search EN / CN title, artist, year", "搜索中英文标题、艺术家、年份")}
              sx={{
                flex: 1, minWidth: 0, fontSize: "var(--font-size-sm)", p: "6px 8px", border: "1px solid", borderColor: "divider",
                outline: "none", fontFamily: "inherit", backgroundColor: "transparent",
              }}
            />
            <Box
              component="select"
              value={groupBy}
              onChange={(e) => onGroupByChange?.(e.target.value)}
              aria-label={t("Group by", "分组")}
              sx={{ fontSize: "var(--font-size-xs)", p: "6px 6px", border: "1px solid", borderColor: "divider", backgroundColor: "transparent", fontFamily: "inherit", cursor: "pointer" }}
            >
              {GROUP_BY.map((g) => (
                <option key={g.value} value={g.value}>{t("Group: ", "分组：") + g[isCn ? "cn" : "en"]}</option>
              ))}
            </Box>
          </Box>

          <Box sx={{ overflowY: "auto", flex: 1 }}>
            {groups.length === 0 && (
              <Typography sx={{ fontSize: "var(--font-size-sm)", color: "text.disabled", p: 2 }}>
                {t("Nothing matches.", "没有匹配的记录。")}
              </Typography>
            )}
            {groups.map((group) => (
              <Box key={group.key}>
                <Box sx={{ position: "sticky", top: 0, backgroundColor: "background.paper", px: 2, py: 0.75, borderBottom: "1px solid", borderColor: "divider" }}>
                  <Typography sx={{ fontSize: "var(--font-size-3xs)", letterSpacing: "0.16em", textTransform: "uppercase", color: "text.disabled" }}>
                    {group.label} · {group.items.length}
                  </Typography>
                </Box>
                {group.items.map((item) => {
                  const chosen = target && target.key === item.key;
                  return (
                    <Box
                      key={item.key}
                      component="button"
                      type="button"
                      onClick={() => pick(item)}
                      sx={{
                        display: "flex", alignItems: "baseline", gap: 1, width: "100%", textAlign: "left",
                        px: 2, py: 1, cursor: "pointer", border: 0, borderLeft: "2px solid",
                        borderLeftColor: chosen ? "text.primary" : "transparent",
                        backgroundColor: "transparent",
                        "&:hover": { backgroundColor: "action.hover" },
                      }}
                    >
                      <Typography sx={{ fontSize: "var(--font-size-3xs)", letterSpacing: "0.12em", textTransform: "uppercase", color: "text.disabled", minWidth: 66 }}>
                        {KINDS[item.kind][isCn ? "cn" : "en"]}
                      </Typography>
                      <Typography sx={{ fontSize: "var(--font-size-fine)", fontWeight: chosen ? 700 : 500, whiteSpace: "nowrap" }}>
                        {item.titleEn || item.titleCn}
                      </Typography>
                      {item.titleEn && item.titleCn && (
                        <Typography sx={{ fontSize: "var(--font-size-sm)", color: "text.secondary", whiteSpace: "nowrap" }}>{item.titleCn}</Typography>
                      )}
                      {item.subtitle && (
                        <Typography sx={{ fontSize: "var(--font-size-xs)", color: "text.disabled", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {item.subtitle}
                        </Typography>
                      )}
                    </Box>
                  );
                })}
              </Box>
            ))}
          </Box>
        </Box>
      )}

      {target && (
        <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", mt: 1.5 }}>
          <Box sx={{ flex: "1 1 220px" }}>
            <Typography sx={{ fontSize: "var(--font-size-3xs)", letterSpacing: "0.14em", textTransform: "uppercase", color: "text.disabled", mb: 0.5 }}>
              {t("Tag (EN)", "标签（英文）")}
            </Typography>
            <Box
              component="input"
              value={tagEn}
              placeholder={t("Written to tag_en on every image", "写入每张图的 tag_en")}
              onChange={(e) => onTagChange?.({ tagEn: e.target.value })}
              sx={{ width: "100%", fontSize: "var(--font-size-sm)", p: "6px 8px", border: "1px solid", borderColor: "divider", backgroundColor: "transparent", fontFamily: "inherit", outline: "none" }}
            />
          </Box>
          <Box sx={{ flex: "1 1 220px" }}>
            <Typography sx={{ fontSize: "var(--font-size-3xs)", letterSpacing: "0.14em", textTransform: "uppercase", color: "text.disabled", mb: 0.5 }}>
              {t("Tag (CN)", "标签（中文）")}
            </Typography>
            <Box
              component="input"
              value={tagCn}
              placeholder={t("Optional: this record has no CN title", "可选：该记录没有中文标题")}
              onChange={(e) => onTagChange?.({ tagCn: e.target.value })}
              sx={{ width: "100%", fontSize: "var(--font-size-sm)", p: "6px 8px", border: "1px solid", borderColor: "divider", backgroundColor: "transparent", fontFamily: "inherit", outline: "none" }}
            />
          </Box>
        </Box>
      )}
    </Box>
  );
}
