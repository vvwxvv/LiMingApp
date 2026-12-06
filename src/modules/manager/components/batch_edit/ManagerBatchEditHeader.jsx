/* BatchEditHeader.jsx — archive header + year strip + toolbar + filter + notices. Consolidated from 8 files. */

"use client";

import React, { useEffect, useRef, useState } from "react";
import { Box, Typography, Divider, Stack, TextField, Popover, Checkbox, Alert, Grow } from "@mui/material";
import PropTypes from "prop-types";
import TuneIcon from "@mui/icons-material/Tune";

// ============================================================
// BatchArchiveTop
// ============================================================
/**
 * BatchArchiveTop — masthead, statistics, crumb and the year distribution.
 * Owns its own copy so BatchEditLayout stays under the file-size limit.
 */
function BatchArchiveTop({ title, isCn, rows = [], total = 0, sortLabel, groupLabel, onPickYear, actionProps = {} }) {
  const years = new Set(rows.map((r) => r.year).filter(Boolean)).size;
  const crumb = [
    isCn ? "显示全部" : "Showing all",
    sortLabel ? (isCn ? "排序 " : "Order ") + sortLabel : null,
    groupLabel ? (isCn ? "分组 " : "Group ") + groupLabel : null,
  ].filter(Boolean).join("  ·  ");

  return (
    <>
      <BatchArchiveHeader
        title={title}
        eyebrow={isCn ? "№ 01  档案 — 全部" : "№ 01  Archive — All records"}
        crumb={crumb}
        stats={[
          { value: rows.length, label: isCn ? "显示" : "Shown" },
          { value: total, label: isCn ? "总数" : "In archive" },
          { value: years, label: isCn ? "年份" : "Years" },
        ]}
        actions={<BatchEditActions {...actionProps} />}
      />
      <BatchYearStrip rows={rows} isCn={isCn} onPickYear={onPickYear} />
    </>
  );
}

// ============================================================
// BatchArchiveHeader
// ============================================================
// Type scale for the archive masthead (kept here so the page
// and any future archive view share one set of values).
const HEADER = {
  EYEBROW_TRACKING: "0.18em",
  TITLE_SIZE: { xs: "44px", md: "clamp(56px, 6vw, 88px)" },
  STAT_SIZE: { xs: "24px", md: "32px" },
  TITLE_LEADING: 0.94,
  META_OPACITY: 0.55,
};

/**
 * BatchArchiveHeader — the archive masthead: eyebrow, oversized light title,
 * three statistics and the action row. Modelled on the reference archive layout
 * the owner supplied: type does the work, no panels or shadows.
 */
function BatchArchiveHeader({ title, eyebrow, stats = [], crumb, actions }) {
  return (
    <Box>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1fr auto" },
          alignItems: "end",
          columnGap: "48px",
          rowGap: "20px",
          pt: { xs: 3, md: 5 },
          pb: { xs: 2, md: 3 },
          borderBottom: "1px solid var(--color-fg)",
        }}
      >
        <Box>
          <Typography
            sx={{
              fontFamily: "var(--font-mono, monospace)",
              fontSize: "var(--font-size-3xs)",
              letterSpacing: HEADER.EYEBROW_TRACKING,
              textTransform: "uppercase",
              color: "var(--text-primary)",
              opacity: 0.55,
              mb: 2,
            }}
          >
            {eyebrow}
          </Typography>
          <Typography
            component="h1"
            sx={{
              fontWeight: 300,
              fontSize: HEADER.TITLE_SIZE,
              lineHeight: HEADER.TITLE_LEADING,
              letterSpacing: "-0.045em",
              color: "var(--color-fg)",
              "& span": { opacity: 0.45 },
            }}
          >
            {title}
            <span>.</span>
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: { xs: 4, md: 6 } }}>
          {stats.map((s) => (
            <Box key={s.label}>
              <Typography
                sx={{
                  fontFamily: "var(--font-mono, monospace)",
                  fontWeight: 400,
                  fontSize: HEADER.STAT_SIZE,
                  lineHeight: 1,
                  letterSpacing: "-0.02em",
                  color: "var(--color-fg)",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {s.value}
              </Typography>
              <Typography
                sx={{
                  mt: 1.25,
                  fontFamily: "var(--font-mono, monospace)",
                  fontSize: "var(--font-size-3xs)",
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  color: "var(--text-primary)",
                  opacity: 0.55,
                }}
              >
                {s.label}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1.5,
          py: 1.75,
          borderBottom: "1px solid var(--hairline)",
        }}
      >
        <Typography
          sx={{
            fontFamily: "var(--font-mono, monospace)",
            fontSize: "var(--font-size-3xs)",
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "var(--text-primary)",
            opacity: 0.6,
          }}
        >
          {crumb}
        </Typography>
        {actions}
      </Box>
    </Box>
  );
}

// ============================================================
// BatchYearStrip
// ============================================================
/**
 * BatchYearStrip — distribution of records by year, drawn as a row of black
 * bars. Reading the archive's shape at a glance is the point: the tallest bar is
 * the busiest year, and a click jumps to that group.
 */
const BAR_MAX = 60;
const STRIP = { LABEL_COLUMN: "150px", GAP: "6px", HEIGHT: 84, MIN_BAR: 2 };

function BatchYearStrip({ rows = [], onPickYear, isCn = false }) {
  const counts = new Map();
  rows.forEach((r) => {
    const y = Number(r.year);
    if (!Number.isFinite(y)) return;
    counts.set(y, (counts.get(y) || 0) + 1);
  });
  const years = [...counts.entries()].sort((a, b) => b[0] - a[0]);

  if (years.length < 2) return null;
  const top = Math.max(...years.map(([, n]) => n));

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: STRIP.LABEL_COLUMN + " 1fr" },
        columnGap: "24px",
        alignItems: "end",
        pt: 3,
        pb: 2,
      }}
    >
      <Typography
        sx={{
          fontFamily: "var(--font-mono, monospace)",
          fontSize: "var(--font-size-3xs)",
          letterSpacing: "0.16em",
          textTransform: "uppercase",
          lineHeight: 1.9,
          color: "var(--text-primary)",
          opacity: 0.55,
        }}
      >
        {isCn ? "年份\n分布" : "Distribution\nby year"}
      </Typography>

      <Box
        sx={{
          display: "grid",
          gridAutoFlow: "column",
          gridAutoColumns: "1fr",
          columnGap: STRIP.GAP,
          alignItems: "end",
          height: STRIP.HEIGHT,
          "&:hover .year-bar": { backgroundColor: "var(--text-primary)", opacity: 0.28 },
          "& .year-pick:hover .year-bar": { opacity: 1 },
        }}
      >
        {years.map(([year, count]) => (
          <Box
            key={year}
            className="year-pick"
            component="button"
            type="button"
            onClick={() => onPickYear?.(year)}
            title={`${year} — ${count}`}
            sx={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              alignItems: "stretch",
              height: "100%",
              gap: "8px",
              background: "none",
              border: 0,
              padding: 0,
              cursor: "pointer",
            }}
          >
            <Box
              className="year-bar"
              sx={{
                height: `${Math.max(STRIP.MIN_BAR, (count / top) * BAR_MAX)}px`,
                backgroundColor: "var(--color-fg)",
                transition: "opacity 0.25s ease",
              }}
            />
            <Typography
              sx={{
                fontFamily: "var(--font-mono, monospace)",
                fontSize: "var(--font-size-3xs)",
                color: "var(--text-primary)",
                opacity: 0.55,
                textAlign: "left",
              }}
            >
              ’{String(year).slice(2)}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

// ============================================================
// BatchEditActions
// ============================================================
/**
 * BatchEditActions
 *
 * Quiet uppercase text buttons on transparent backgrounds, one hairline
 * outline each. On hover a button goes pure black + bold and an underline
 * wipes in from the left.
 *
 * The bold label is stacked in the same grid cell as the normal one (and
 * hidden), so the button reserves the bold width up-front — the text can
 * never reflow / "shake" when the hover weight kicks in.
 */
function BatchEditActions({
  hasChanges,
  isSaving,
  selectedRows = [],
  onSave,
  onAdd,
  onDelete,
  onDownloadCSV,
  getLabel,
  isCn = false,
  labelFontStyle = {},
}) {
  const base = {
    position: "relative",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    // 44px on touch screens (Apple/Android guidance), a dense 30px with a mouse.
    height: { xs: 44, md: 30 },
    px: "16px",
    background: "none",
    backgroundColor: "transparent",
    // Archive button frame: one hairline; hover inverts.
    border: "1px solid currentColor",
    borderRadius: 0,
    color: "text.secondary",
    fontFamily: "inherit",
    fontSize: "var(--font-size-2xs)",
    fontWeight: 500,
    letterSpacing: "0.12em",
    textTransform: "uppercase",
    whiteSpace: "nowrap",
    cursor: "pointer",
    transition: "background-color 0.18s ease, color 0.18s ease, opacity 0.18s ease",
    userSelect: "none",
    // underline wipe (covers the bottom hairline when fully extended)
    "&::after": {
      content: '""',
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 4,
      height: "1px",
      top: "auto",
      backgroundColor: "currentColor",
      transform: "scaleX(0)",
      transformOrigin: "left center",
      transition: "transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)",
      pointerEvents: "none",
    },
    "&:hover": { backgroundColor: "currentColor", color: "var(--color-bg)" },
    "&:hover .mgr-label-text": { mixBlendMode: "difference" },
    "&::after": { display: "none" },
    "&:disabled": { borderColor: "var(--hairline-mid)", opacity: 0.5 },
    ...labelFontStyle,
  };

  // Tooltips say what the button does, not just repeat its label.
  const titleFor = (key) => {
    const cn = {
      save: "保存所有未保存的修改",
      add: "在末尾新增一行",
      delete: "删除选中的记录",
      export: "导出当前数据为 CSV",
    };
    const en = {
      save: "Save all unsaved changes",
      add: "Add a new row at the end",
      delete: "Delete the selected records",
      export: "Export the current data as CSV",
    };
    return (isCn ? cn : en)[key] || "";
  };
  const actions = [
    {
      key: "save",
      label: isSaving ? getLabel("saving") : getLabel("save"),
      onClick: onSave,
      disabled: !hasChanges || isSaving,
      primary: true,
    },
    {
      key: "add",
      label: getLabel("addRow"),
      onClick: onAdd,
    },
    {
      key: "delete",
      label:
        selectedRows.length > 0
          ? `${getLabel("deleteSelected")} (${selectedRows.length})`
          : getLabel("deleteSelected"),
      onClick: onDelete,
      disabled: selectedRows.length === 0,
      danger: true,
    },
    {
      key: "export",
      label: getLabel("exportData"),
      onClick: onDownloadCSV,
    },
  ];

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
      {actions.map((action) => (
        <Box
          key={action.key}
          component="button"
          type="button"
          className="mgr-action-btn"
          onClick={action.disabled ? undefined : action.onClick}
          disabled={action.disabled}
          aria-disabled={action.disabled}
          title={titleFor(action.key)}
          sx={{
            ...base,
            opacity: action.disabled ? 0.3 : 1,
            cursor: action.disabled ? "default" : "pointer",
            ...(action.primary && !action.disabled
              ? { color: "text.primary", "&::after": { transform: "scaleX(1)", opacity: "0.35" } }
              : null),
            "&:hover:not([disabled]), &:focus-visible": {
              color: action.danger ? "var(--color-danger)" : "text.primary",
              transform: "translateY(-1px)",
            },
            "&:active:not([disabled])": { transform: "translateY(0)" },
            "&:hover .batch-action-label, &:focus-visible .batch-action-label": { fontWeight: 600 },
          }}
        >
          {/* normal + hidden bold label stacked in one grid cell: no reflow */}
          <Box component="span" sx={{ display: "inline-grid", gridTemplateAreas: "'a'" }}>
            <Box
              component="span"
              className="batch-action-label"
              sx={{ gridArea: "a", fontWeight: 500 }}
            >
              {action.label}
            </Box>
            <Box
              component="span"
              aria-hidden
              sx={{ gridArea: "a", fontWeight: 700, visibility: "hidden" }}
            >
              {action.label}
            </Box>
          </Box>
        </Box>
      ))}
    </Box>
  );
}

BatchEditActions.propTypes = {
  hasChanges: PropTypes.bool,
  isSaving: PropTypes.bool,
  selectedRows: PropTypes.array,
  processedData: PropTypes.array,
  onSave: PropTypes.func,
  onAdd: PropTypes.func,
  onDelete: PropTypes.func,
  onDownloadCSV: PropTypes.func,
  getLabel: PropTypes.func.isRequired,
  labelFontStyle: PropTypes.object,
};

// ============================================================
// BatchDropdown
// ============================================================
/**
 * BatchDropdown.jsx
 *
 * The manager pages use a small, quiet control: an uppercase caption followed
 * by an underlined value + caret (e.g. "ORDER BY  Year ▾"). This is the same
 * control, extracted so the batch-edit toolbar can reuse it instead of
 * inventing pill buttons.
 *
 * No filled surfaces — only a hairline underline, per the batch-edit look.
 */

function BatchDropdown({
  label,
  value,
  options = [],
  onChange,
  width = 96,
  labelFontStyle = {},
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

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

  const current =
    options.find((o) => o.value === value) || options[0] || null;

  if (!options.length) return null;

  return (
    <Box
      sx={{
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "flex-start",
        gap: "4px",
        minWidth: 0,
        // Archive control cell: hairline frame, caps label above the value.
        border: "1px solid var(--hairline)",
        px: "12px",
        py: "7px",
      }}
    >
      {label ? (
        <Typography
          component="span"
          sx={{
            fontSize: "var(--font-size-3xs)",
            fontWeight: 400,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: "text.primary",
            opacity: 0.55,
            whiteSpace: "nowrap",
            ...labelFontStyle,
          }}
        >
          {label}
        </Typography>
      ) : null}

      <Box ref={ref} sx={{ position: "relative", display: "inline-block" }}>
        <Box
          component="button"
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="mgr-dropdown-trigger"
          aria-haspopup="listbox"
          aria-expanded={open}
          sx={{
            display: "inline-flex",
            alignItems: "center",
            gap: 0.75,
            background: "none",
            border: "none",
            p: 0,
            cursor: "pointer",
            color: "text.primary",
            fontFamily: "inherit",
            "&:hover .batch-dd-value, &:focus-visible .batch-dd-value": { fontWeight: 500 },
          }}
        >
          <Box
            component="span"
            className="batch-dd-value"
            sx={{
              position: "relative",
              display: "inline-block",
              minWidth: width,
              maxWidth: width,
              textAlign: "left",
              fontSize: "var(--font-size-sm)",
              fontWeight: 400,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              transition: "font-weight 0.05s linear",

              ...labelFontStyle,
            }}
          >
            {current?.label ?? ""}
          </Box>
          <Box
            component="span"
            aria-hidden
            sx={{
              fontSize: "var(--font-size-3xs)",
              lineHeight: 1,
              transition: "transform 0.15s ease",
              transform: open ? "rotate(180deg)" : "none",
            }}
          >
            ▾
          </Box>
        </Box>

        {open && (
          <Box
            role="listbox"
            sx={{
              position: "absolute",
              top: "calc(100% + 6px)",
              left: 0,
              zIndex: 1300,
              minWidth: 150,
              py: 0.5,
              bgcolor: "background.paper",
              border: "1px solid",
              borderColor: "divider",
              borderLeft: "2px solid",
              borderLeftColor: "text.primary",
              boxShadow: "var(--shadow-dropdown)",
            }}
          >
            {options.map((option) => {
              const active = option.value === value;
              return (
                <Box
                  key={option.value}
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    onChange?.(option.value);
                    setOpen(false);
                  }}
                  sx={{
                    px: 1.5,
                    py: 0.7,
                    fontSize: "var(--font-size-xs)",
                    cursor: "pointer",
                    fontWeight: active ? 600 : 400,
                    color: active ? "text.primary" : "text.secondary",
                    whiteSpace: "nowrap",
                    "&:hover": { bgcolor: "action.hover", color: "text.primary" },
                    ...labelFontStyle,
                  }}
                >
                  {option.label}
                </Box>
              );
            })}
          </Box>
        )}
      </Box>
    </Box>
  );
}

// ============================================================
// BatchEditToolbar
// ============================================================
/**
 * BatchEditToolbar.jsx
 *
 * The whole top of a batch-edit page, in one quiet block:
 *
 *   Title                                        [Save] [Add Row] [Delete] [Export]
 *   ORDER BY  Year ▾   GROUP  Year ▾              Unsaved   [search]
 *   ───────────────────────────────────────────────────────────────────────────
 *
 * Mirrors the manager pages' control row (uppercase caption + underlined
 * value + caret), and mirrors the Dream Journal page's restraint: no info
 * banners, no counters, no pill buttons.
 */

function BatchEditToolbar({
  title,
  isCn = false,
  labelFontStyle = {},
  // actions
  hasChanges,
  isSaving,
  selectedRows,
  onSave,
  onAdd,
  onDelete,
  onExport,
  getLabel,
  processedData,
  // sorting
  sortOptions = [],
  activeSort = null,
  onSortChange,
  // grouping
  groupOptions = [],
  groupBy,
  onGroupChange,
  // filters (rendered by BatchFilterBar; null when the collection has none)
  filters = null,
  // search
  searchTerm = "",
  onSearchChange,
  searchPlaceholder,
  hideChrome = false,
}) {
  return (
    <Stack spacing={2}>
      {/* ── Title + actions (the archive header owns these when hideChrome) ── */}
      {!hideChrome && (
      <Stack
        direction={{ xs: "column", md: "row" }}
        alignItems={{ xs: "flex-start", md: "center" }}
        justifyContent="space-between"
        spacing={1.5}
      >
        <Typography
          variant="h5"
          component="h1"
          sx={{
            fontWeight: 500,
            letterSpacing: "-0.01em",
            color: "text.primary",
            ...labelFontStyle,
          }}
        >
          {title}
        </Typography>

        <BatchEditActions
          onSave={onSave}
          onAdd={onAdd}
          onDelete={onDelete}
          onDownloadCSV={onExport}
          hasChanges={hasChanges}
          isSaving={isSaving}
          selectedRows={selectedRows}
          processedData={processedData}
          getLabel={getLabel}
          isCn={isCn}
          labelFontStyle={labelFontStyle}
        />
      </Stack>
      )}

      {/* ── Controls ── */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: { xs: 2, sm: 3 },
          rowGap: 1.5,
          flexWrap: "wrap",
          pt: 0.5,
        }}
      >
        {activeSort && (
          <BatchDropdown
            label={isCn ? "排序" : "Order by"}
            value={activeSort.value}
            options={sortOptions.map((o) => ({ value: o.value, label: o.label }))}
            onChange={onSortChange}
            width={72}
            labelFontStyle={labelFontStyle}
          />
        )}

        {groupOptions.length > 0 && (
          <BatchDropdown
            label={isCn ? "分组" : "Group"}
            value={groupBy}
            options={groupOptions.map((o) => ({
              value: o.value,
              label: o.label?.[isCn ? "cn" : "en"] || o.value,
            }))}
            onChange={onGroupChange}
            width={76}
            labelFontStyle={labelFontStyle}
          />
        )}

        {filters}

        <Box sx={{ flex: 1, minWidth: 0 }} />

        {hasChanges && (
          <Typography
            sx={{
              fontSize: "var(--font-size-3xs)",
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "text.disabled",
              whiteSpace: "nowrap",
            }}
          >
            {isCn ? "未保存" : "Unsaved"}
          </Typography>
        )}

        <TextField
          variant="standard"
          size="small"
          value={searchTerm}
          onChange={(e) => onSearchChange?.(e.target.value)}
          placeholder={
            searchPlaceholder || (isCn ? "搜索标题、艺术家…" : "Search title, artist…")
          }
          sx={{
            width: { xs: "100%", sm: 220 },
            "& .MuiInputBase-root": { fontSize: "var(--font-size-xs)" },
            "& .MuiInputBase-input": { pb: "4px", ...labelFontStyle },
            "& .MuiInputBase-input::placeholder": { opacity: 0.45 },
            "& .MuiInput-underline:before": {
              borderBottom: "1px solid var(--hairline)",
            },
            "& .MuiInput-underline:hover:not(.Mui-disabled):before": {
              borderBottom: "1px solid",
              borderColor: "text.primary",
            },
            "& .MuiInput-underline:after": { borderBottomColor: "text.primary" },
          }}
        />
      </Box>

      <Divider sx={{ borderColor: "divider" }} />
    </Stack>
  );
}

// ============================================================
// BatchFilterBar
// ============================================================
/**
 * BatchFilterBar.jsx — the quiet filter row under the batch-edit controls.
 *
 *   ARTIST  All ▾   RELATED  All ▾        12 / 117   ⚙ Filters
 *
 * Matches BatchEditToolbar: uppercase caption, underlined value, no pills. The
 * settings popover only chooses WHICH facets appear (and remembers the choice);
 * the values themselves are never persisted, so a reload always shows all rows.
 *
 * An Artist Website starts with the artist facet off — one artist is not a
 * filter — and the popover says so, so nobody hunts for a missing control.
 */

const captionSx = {
  fontSize: "var(--font-size-3xs)",
  fontWeight: 700,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
  color: "text.disabled",
  whiteSpace: "nowrap",
};

function BatchFilterBar({
  specs = [],
  enabledKeys = [],
  values = {},
  onValueChange,
  onToggleKey,
  onClear,
  shown = 0,
  total = 0,
  isCn = false,
  labelFontStyle = {},
  artistFacetAvailable = true,
}) {
  const [anchor, setAnchor] = useState(null);
  const enabled = specs.filter((spec) => enabledKeys.includes(spec.key));
  const hasValue = Object.keys(values).length > 0;
  const artistOffByDefault = specs.some((spec) => spec.key === "artist") && !enabledKeys.includes("artist");

  if (!specs.length) return null;

  return (
    <Box sx={{ display: "inline-flex", alignItems: "center", gap: { xs: 2, sm: 3 }, rowGap: 1.5, flexWrap: "wrap" }}>
      {enabled.map((spec) => (
        <BatchDropdown
          key={spec.key}
          label={spec.label}
          value={values[spec.key] || ""}
          options={[
            { value: "", label: spec.allLabel },
            ...spec.options.map((o) => ({
              value: o.value,
              label: `${o.label} (${o.count})`,
            })),
          ]}
          onChange={(next) => onValueChange?.(spec.key, next)}
          width={112}
          labelFontStyle={labelFontStyle}
        />
      ))}

      {total > 0 && (
        <Typography sx={{ ...captionSx, fontVariantNumeric: "tabular-nums" }}>
          {shown} / {total}
        </Typography>
      )}

      {hasValue && (
        <Typography
          component="button"
              className="mgr-dropdown-trigger"
          type="button"
          onClick={onClear}
          sx={{
            ...captionSx,
            color: "text.secondary",
            background: "none",
            border: 0,
            // Text-only control, but a 14px-tall hit area is not clickable on a
            // touch screen: 7px of padding, cancelled by the same negative margin.
            px: 0, py: "7px", my: "-7px",
            cursor: "pointer",
            // The global manager hairline already draws the hover line here;
            // adding textDecoration too painted a second one.
            "&:hover": { color: "text.primary" },
          }}
        >
          {isCn ? "清除筛选" : "Clear"}
        </Typography>
      )}

      <Box
        component="button"
              className="mgr-dropdown-trigger"
        type="button"
        onClick={(e) => setAnchor(e.currentTarget)}
        sx={{
          display: "inline-flex",
          alignItems: "center",
          gap: 0.5,
          background: "none",
          border: 0,
          px: 0, py: "7px", my: "-7px",
          cursor: "pointer",
          // text.disabled was only legible because a global !important forced
          // every button black; without it the ratio is 2.7:1.
          color: "text.secondary",
          "&:hover": { color: "text.primary" },
        }}
        aria-label={isCn ? "筛选设置" : "Filter settings"}
      >
        <TuneIcon sx={{ fontSize: "var(--font-size-base)" }} />
        <Typography component="span" sx={captionSx}>
          {isCn ? "筛选" : "Filters"}
        </Typography>
      </Box>

      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
        slotProps={{ paper: { sx: { p: 1.5, minWidth: 240, borderRadius: 0, boxShadow: 3 } } }}
      >
        <Typography sx={{ ...captionSx, mb: 1 }}>
          {isCn ? "显示哪些筛选" : "Show filters"}
        </Typography>
        {specs.map((spec) => (
          <Box key={spec.key} sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Box sx={{ display: "flex", alignItems: "center" }}>
              <Checkbox
                size="small"
                checked={enabledKeys.includes(spec.key)}
                onChange={() => onToggleKey?.(spec.key)}
                sx={{ p: 0.5 }}
              />
              <Typography sx={{ fontSize: "var(--font-size-xs)", ...labelFontStyle }}>{spec.label}</Typography>
            </Box>
            <Typography sx={{ ...captionSx, color: "text.disabled" }}>{spec.options.length}</Typography>
          </Box>
        ))}
        {artistOffByDefault && artistFacetAvailable && (
          <>
            <Divider sx={{ my: 1 }} />
            <Typography sx={{ fontSize: "var(--font-size-2xs)", color: "text.disabled", maxWidth: 220, lineHeight: 1.4 }}>
              {isCn
                ? "当前站点类型为艺术家网站：默认不显示艺术家筛选，可在此开启。"
                : "Artist website: the artist filter starts off. Turn it on here if you need it."}
            </Typography>
          </>
        )}
      </Popover>
    </Box>
  );
}

// ============================================================
// BatchNotices
// ============================================================
/** Load error + empty/no-match notices, split out of BatchEditLayout. */
function BatchNotices({ error, onDismissError, dataLength, processedLength, hasNewRows, isCn, t, labelFontStyle, onClearFilters }) {
  return (
    <>
      {error && (
        <Grow in={!!error}>
          <Alert severity="error" onClose={onDismissError} sx={{ borderRadius: 0 }}>
            {error}
          </Alert>
        </Grow>
      )}

      {dataLength === 0 && !hasNewRows && (
        <Alert severity="info" sx={{ borderRadius: 0, "& .MuiAlert-message": labelFontStyle }}>
          {t.NO_DATA_NOTICE}
        </Alert>
      )}

      {dataLength > 0 && processedLength === 0 && !hasNewRows && (
        <Alert severity="info" sx={{ borderRadius: 0, "& .MuiAlert-message": labelFontStyle }}>
          {isCn
            ? `没有记录符合当前筛选（共 ${dataLength} 条）。`
            : `No rows match the current filters (${dataLength} total).`}{" "}
          <Box component="span" onClick={onClearFilters} sx={{ cursor: "pointer", textDecoration: "underline" }}>
            {isCn ? "清除筛选" : "Clear filters"}
          </Box>
        </Alert>
      )}
    </>
  );
}

export default BatchArchiveTop;
export { BatchArchiveTop };
export { BatchEditToolbar };
export { BatchFilterBar };
export { BatchNotices };
