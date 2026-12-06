/* BatchEditList.jsx — group list + section + card list + sort + badges + pagination. Consolidated from 12 files. */

"use client";

import React, { useState, useMemo, useEffect, useCallback, useContext, useRef } from "react";
import { Typography, Box, Collapse, IconButton, Tooltip, Pagination, InputBase } from "@mui/material";
import { buildGroups } from "@/modules/manager/config/schemaBatchGroupConfig";
import { sortRowsBySpec } from "@/modules/manager/utils/batch_edit/batchSortOptions";

import { ChevronDown } from "lucide-react";
import { LanguageContext } from "@/components/contexts/LanguageContext";
import ImageThumbnailWithPreview from "@/modules/manager/components/media/ImageThumbnailWithPreview";
import useBatchEditTokens from "@/modules/manager/hooks/useBatchEditTokens";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import SortIcon from "@mui/icons-material/Sort";
import SortByAlphaIcon from "@mui/icons-material/SortByAlpha";
import NumbersIcon from "@mui/icons-material/Numbers";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import { useDarkMode } from "@/hooks/useDarkMode";
import { resolveFieldLabel } from "@/modules/manager/utils/batch_edit/fieldLabels";
import { getSystemLabel } from "@/modules/manager/components/labels/manager_system_labels";
import { motion, AnimatePresence } from "framer-motion";
import { IMG_FIELDS, META_FIELDS, hasUsableGroups, defaultRowMatches, defaultSortRows, deriveTitle, deriveSubtitle, parseOrderVal, detectSortFields, resolveDefault, sortData, isOrderMap, orderMapEntries, shortOrderKey } from "./ManagerBatchEditList.utils";

// ============================================================
// BatchGroupList
// ============================================================
/**
 * BatchGroupList.jsx
 *
 * Grouped list for every batch-edit page, driven by a GROUP_CONFIG from
 * schemaBatchGroupConfig.js. (A plain flat list is used automatically only
 * when the rows carry no group values at all.)
 *
 * Styling is quiet: hairline group headers, borderless rows, no chips.
 * The parent owns ORDER BY / GROUP / search and passes search + sortSpec down.
 * The first group opens by default (and all groups while a search is active).
 *
 * FREEZE BEHAVIOR — grouping and ordering stay locked to the last committed
 * state until the parent bumps `commitSignal` (after a successful save), so
 * editing a value (e.g. a group or year field) doesn't make rows jump around
 * mid-edit. Cards still show live values.
 */

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

/* hasUsableGroups moved to .utils */

/* toComparableLabel moved to .utils */

/* defaultRowMatches moved to .utils */

/* defaultSortRows moved to .utils */

// ─────────────────────────────────────────────────────────────────────────────
// One group
// ─────────────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────────────
// Main export
// ─────────────────────────────────────────────────────────────────────────────
function BatchGroupList({
  config,
  rows = [],
  commitSignal = 0,
  labelFontStyle = {},
  columns = [],
  selectedRows = [],
  onSelectRow,
  onSelectAll,
  onCellUpdate,
  getLabel,
  search = "",
  sortSpec = null,
}) {
  // ── Freeze mechanism ─────────────────────────────────────────────────────
  const [committedRows, setCommittedRows] = useState(() => rows);
  const [prevFreezeKey, setPrevFreezeKey] = useState(null);
  // Re-freeze when the row *set* changes (add / delete / save) so a new row
  // can never vanish from the grouped view and deleted rows leave no empty
  // groups. Editing values alone keeps the same key → structure stays put.
  const rowIdsKey = useMemo(
    () => rows.map((r) => String(r.id)).sort().join("|"),
    [rows]
  );
  // Re-freeze when the row set OR a save-commit changes (adjust during render).
  const freezeKey = rowIdsKey + ":" + commitSignal;
  if (prevFreezeKey !== freezeKey) {
    setPrevFreezeKey(freezeKey);
    setCommittedRows(rows);
  }

  const frozenGroups = useMemo(
    () => buildGroups(committedRows, config),
    [committedRows, config]
  );
  // Grouped is the only view the pages expose. Flat stays as an automatic
  // fallback for datasets with no usable group values at all (otherwise the
  // list would render empty).
  const groupingAvailable = useMemo(() => hasUsableGroups(frozenGroups), [frozenGroups]);

  const liveRowMap = useMemo(() => new Map(rows.map((r) => [r.id, r])), [rows]);

  const matchingIds = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return null;
    const set = new Set();
    rows.forEach((row) => {
      const hit = config.canSearchRow
        ? config.canSearchRow(row, q)
        : defaultRowMatches(row, q, getLabel);
      if (hit) set.add(row.id);
    });
    return set;
  }, [rows, search, config, getLabel]);

  // Rows inside each group, ordered by the parent's ORDER BY choice.
  const filteredGroups = useMemo(() => {
    const sortedGroups = config.sortGroups(frozenGroups, config.sortDefaultDir);
    return sortedGroups.reduce((acc, group) => {
      let liveRows = group.rows.map((fr) => liveRowMap.get(fr.id) || fr);
      if (matchingIds) liveRows = liveRows.filter((row) => matchingIds.has(row.id));
      if (liveRows.length === 0 && !group.noGroup) return acc;
      acc.push({
        ...group,
        liveRows: sortSpec ? sortRowsBySpec(liveRows, sortSpec) : liveRows,
      });
      return acc;
    }, []);
  }, [frozenGroups, config, matchingIds, liveRowMap, sortSpec]);

  const filteredFlatRows = useMemo(() => {
    let ordered = sortSpec
      ? sortRowsBySpec(committedRows, sortSpec)
      : defaultSortRows(committedRows, config.sortDefaultDir, config, getLabel);
    ordered = ordered.map((fr) => liveRowMap.get(fr.id) || fr);
    if (matchingIds) ordered = ordered.filter((row) => matchingIds.has(row.id));
    return ordered;
  }, [committedRows, sortSpec, config, getLabel, matchingIds, liveRowMap]);

  // Zero records → the layout already shows its no-data banner; skip this line.
  const Empty = rows.length === 0 ? null : (
    <Box sx={{ textAlign: "center", py: 6, color: "text.disabled" }}>
      <Typography variant="body2" sx={{ fontSize: "var(--font-size-xs)", ...labelFontStyle }}>
        {config.emptyLabel}
      </Typography>
    </Box>
  );

  return (
    <Box>
      {groupingAvailable ? (
        filteredGroups.length === 0 ? (
          Empty
        ) : (
          filteredGroups.map((group, i) => (
            <BatchGroupSection
              key={group.key + (search ? "-s" : "")}
              defaultOpen={i === 0 || Boolean(search)}
              group={group}
              config={config}
              labelFontStyle={labelFontStyle}
              columns={columns}
              selectedRows={selectedRows}
              onSelectRow={onSelectRow}
              onCellUpdate={onCellUpdate}
              getLabel={getLabel}
            />
          ))
        )
      ) : filteredFlatRows.length === 0 ? (
        Empty
      ) : (
        <BatchEditCardList
          columns={columns}
          data={filteredFlatRows}
          selectedRows={selectedRows}
          onSelectRow={onSelectRow}
          onSelectAll={onSelectAll}
          onCellUpdate={onCellUpdate}
          getLabel={getLabel}
          labelFontStyle={labelFontStyle}
          hideSortBar
          preserveOrder
        />
      )}
    </Box>
  );
}

// ============================================================
// BatchGroupSection
// ============================================================
// Group block layout: fixed label rail, a 1px rule, then the rows.


/**
 * BatchGroupSection — one year/group block: a fixed rail holding the group label,
 * a vertical rule, and the rows. Split out of BatchGroupList to keep both files
 * under the repo size limit.
 */
function BatchGroupSection({
  group,
  config,
  labelFontStyle,
  columns,
  selectedRows,
  onSelectRow,
  onCellUpdate,
  getLabel,
  defaultOpen = false,
}) {
  const [open, setOpen] = useState(Boolean(defaultOpen));

  const liveRows = group.liveRows;
  // A new row has no group value yet, so it lands in a collapsed group and the
  // user sees nothing happen; open the group that just received it.
  const hasNewRow = liveRows.some((r) => r.isNew || String(r.id || "").startsWith("temp_"));
  // eslint-disable-next-line react-hooks/set-state-in-effect -- auto-open on new row
  useEffect(() => { if (hasNewRow) setOpen(true); }, [hasNewRow]);
  const groupIds = liveRows.map((r) => r.id);
  const selectedCount = groupIds.filter((id) => selectedRows.includes(id)).length;
  const allSelected = groupIds.length > 0 && selectedCount === groupIds.length;
  const someSelected = selectedCount > 0 && !allSelected;

  const handleGroupSelectAll = useCallback(() => {
    groupIds.forEach((id) => {
      const isSelected = selectedRows.includes(id);
      if (allSelected ? isSelected : !isSelected) onSelectRow(id);
    });
  }, [allSelected, groupIds, selectedRows, onSelectRow]);

  const { primary } = config.getDisplay(group);

  return (
    <Box sx={{ borderBottom: "1px solid var(--hairline)" }}>
      <Box
        onClick={() => setOpen((v) => !v)}
        sx={{
          display: "grid",
          gridTemplateColumns: "auto auto 1fr auto",
          alignItems: "baseline",
          columnGap: "18px",
          pt: 4,
          pb: 2,
          cursor: "pointer",
          userSelect: "none",
          "&:hover .gname": { textDecoration: "underline", textUnderlineOffset: "8px", textDecorationThickness: "1px" },
          "&:hover .grp-select": { opacity: 1 },
        }}
      >
        <Typography
          className="gname"
          sx={{
            fontWeight: 300,
            fontSize: { xs: "30px", md: "42px" },
            lineHeight: 1,
            letterSpacing: "-0.04em",
            fontVariantNumeric: "tabular-nums",
            color: group.noGroup ? "text.disabled" : "text.primary",
            fontStyle: group.noGroup ? "italic" : "normal",
            ...labelFontStyle,
          }}
        >
          {group.noGroup ? config.noGroupLabel : primary || "—"}
        </Typography>

        <Typography
          sx={{
            fontFamily: "var(--font-mono, monospace)",
            fontSize: "var(--font-size-3xs)",
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "text.disabled",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {String(liveRows.length).padStart(2, "0")} {liveRows.length === 1 ? "work" : "works"}
        </Typography>

        <Box sx={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <Box
            className="grp-select"
            onClick={(e) => e.stopPropagation()}
            sx={{ display: "flex", opacity: someSelected || allSelected ? 1 : 0, transition: "opacity 0.12s ease" }}
          >
            <SelectCircle
              checked={allSelected}
              indeterminate={someSelected}
              onChange={handleGroupSelectAll}
              label={`Select all in ${primary}`}
              size={14}
            />
          </Box>

          {/* + / − rather than a chevron: the reference archive opens groups
              with a plus that rotates into a minus. */}
          <Box
            aria-hidden="true"
            sx={{
              position: "relative",
              width: 14,
              height: 14,
              alignSelf: "center",
              "&::before, &::after": {
                content: '""',
                position: "absolute",
                left: 0,
                top: "50%",
                width: 14,
                height: "1px",
                backgroundColor: "currentColor",
                transition: "transform 0.25s ease",
              },
              "&::after": { transform: open ? "rotate(0deg)" : "rotate(90deg)" },
            }}
          />
        </Box>
      </Box>

      <Collapse in={open} unmountOnExit>
        <Box sx={{ borderTop: "1px solid var(--hairline)" }}>
          <BatchEditCardList
            columns={columns}
            data={liveRows}
            selectedRows={selectedRows}
            onSelectRow={onSelectRow}
            onSelectAll={handleGroupSelectAll}
            onCellUpdate={onCellUpdate}
            getLabel={getLabel}
            labelFontStyle={labelFontStyle}
            hideSortBar
            hideSelectAll
            hideExpandAll
            preserveOrder
          />
        </Box>
      </Collapse>
    </Box>
  );
}

// ============================================================
// BatchEditCardList
// ============================================================
/**
 * BatchEditCardList
 *
 * Batch-edit card list. Composes the shared UI primitives from this folder:
 *   useBatchEditTokens  — design tokens
 *   StatusBadge         — new / edited pills
 *   OrderBadge          — inline-editable order number
 *   FieldRow            — key-value field in expanded body
 *   ListPaginationBar   — pagination footer
 *   ListEmptyState      — zero-data placeholder
 */

// ─────────────────────────────────────────────────────────────────────────────
// Pure helpers
// ─────────────────────────────────────────────────────────────────────────────

/* IMG_FIELDS moved to .utils */
/* META_FIELDS moved to .utils */

/* biStr moved to .utils */

/* deriveTitle moved to .utils */

/* deriveSubtitle moved to .utils */

/* parseOrderVal moved to .utils */

// ─────────────────────────────────────────────────────────────────────────────
// ImageExpandSection
// ─────────────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────────────
// RecordCard
// ─────────────────────────────────────────────────────────────────────────────

function RecordCard({
  row, columns, isSelected, isExpanded,
  onSelect, onToggleExpand, onCellUpdate,
  tok, labelFontStyle, getLabel, isCn = false, index = 0,
}) {
  const imgUrl      = row.cover_img_url || row.image_url || row.img_url || row.avatar_url || "";
  const imgColumn   = columns.find((c)  => IMG_FIELDS.has(c.field));
  const bodyColumns = columns.filter((c) => !IMG_FIELDS.has(c.field));
  const title       = deriveTitle(row, bodyColumns);
  const subtitle    = deriveSubtitle(row);
  const hasOrder    = "order" in row;
  // Catalogue number: a stable, human-scannable index (the reference archive
  // numbers every record).
  const catalogueNo = String(index + 1).padStart(3, "0");
  // Columns the archive table shows next to the title (medium / series / year).
  const metaCols = columns
    .filter((col) => META_FIELDS.has(col.field))
    .slice(0, 3);

  return (
    <Box
      sx={{
        // Borderless rows: a single hairline underneath, like the manager
        // lists. Only new / edited rows get a 2px accent on the left.
        backgroundColor:  "transparent",
        transition:       "border-color 0.15s",
        borderBottom:     `1px solid ${tok.borderSoft}`,
        borderLeft:       row.isNew     ? `2px solid ${tok.accentNew}`
                        : row._modified ? `2px solid ${tok.accentEdit}`
                        :                 "2px solid transparent",
      }}
    >
      {/* ── Summary bar ── */}
      <Box sx={{
        display:    "flex",
        alignItems: "flex-start",
        gap:        "10px",
        padding:    isExpanded ? "12px 12px 6px" : "12px 12px",
        cursor:     "default",
        // Quiet hover tint so the row under the pointer is obvious without a frame.
        backgroundColor: "transparent",
        transition: "background-color 0.15s",
        "&:hover": { backgroundColor: "var(--surface-hover-soft)" },
        "&:hover img": { filter: "grayscale(0) !important" },
        // Selection affordance lives at the row end and only appears when the
        // row is hovered or already selected — 20 always-on circles made the
        // list read as a column of rings.
        "&:hover .row-select, &:focus-within .row-select": { opacity: 1 },
      }}>
        {/* Catalogue number */}
        <Box sx={{ flexShrink: 0, width: 46, pt: "2px" }}>
          <Typography sx={{ fontFamily: "var(--font-mono, monospace)", fontSize: "var(--font-size-3xs)", color: tok.muted, letterSpacing: "0.08em" }}>
            {catalogueNo}
          </Typography>
        </Box>

        {imgUrl && (
          <Box
            onClick={(e) => e.stopPropagation()}
            sx={{
              flexShrink: 0,
              width: 96,
              height: 64,
              overflow: "hidden",
              backgroundColor: "var(--hairline)",
              // Catalogue view: monochrome at rest, colour on hover/focus so a
              // wall of thumbnails stays quiet until you look at one.
              "& img": { filter: "grayscale(1) contrast(1.06)", transition: "filter 0.35s ease, transform 0.5s ease" },
              "&:hover img, *:hover > & img": { filter: "grayscale(0)" },
            }}
          >
            <ImageThumbnailWithPreview
              src={imgUrl} alt={title || "image"} width="100%"
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              showTooltip={true} enableGifRestart={false}
            />
          </Box>
        )}

        {imgUrl && (
          // Media and metadata are different kinds of content; a hairline keeps
          // them from reading as one undifferentiated block.
          <Box aria-hidden sx={{ alignSelf: "stretch", width: "1px", backgroundColor: "var(--hairline-mid)", flexShrink: 0 }} />
        )}

        <Box sx={{ flex: 1, minWidth: 0, cursor: "pointer", mt: "2px" }} onClick={onToggleExpand}>
          <Typography sx={{
            fontSize: "var(--font-size-sm)", fontWeight: 600, letterSpacing: "-0.005em",
            color: title ? tok.text : tok.hint, fontStyle: title ? "normal" : "italic",
            whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
            ...labelFontStyle,
          }}>
            {title || getLabel?.("untitled") || "Untitled"}
          </Typography>
          {subtitle && (
            <Typography sx={{
              fontSize: "var(--font-size-xs)", color: tok.muted, marginTop: "2px",
              whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
              ...labelFontStyle,
            }}>
              {subtitle}
            </Typography>
          )}
        </Box>

        {metaCols.map((col) => {
          const raw = row[col.field];
          const value = raw == null || raw === "" ? "" : String(raw);
          return (
            <Box key={col.field} sx={{ flexShrink: 0, width: 128, display: { xs: "none", md: "block" } }}>
              <Typography sx={{ fontSize: "var(--font-size-xs)", color: tok.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", ...labelFontStyle }}>
                {value}
              </Typography>
            </Box>
          );
        })}

        <Box
          sx={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0 }}
          onClick={(e) => e.stopPropagation()}
        >
          {hasOrder && (
            <OrderBadge
              rowId={row.id} value={row.order}
              onCellUpdate={onCellUpdate} labelFontStyle={labelFontStyle}
            />
          )}
          {row.isNew     && <StatusBadge label="new"    color={tok.accentNew}  />}
          {row._modified && !row.isNew && <StatusBadge label="edited" color={tok.accentEdit} />}

          <Box
            className="row-select"
            sx={{ display: "flex", alignItems: "center", opacity: isSelected ? 1 : 0, transition: "opacity 0.12s ease", ml: "2px" }}
          >
            <SelectCircle
              checked={isSelected}
              onChange={onSelect}
              label={isSelected ? "Deselect row" : "Select row"}
              size={16}
              color={tok.text}
            />
          </Box>

          <IconButton
            size="small"
            onClick={(e) => { e.stopPropagation(); onToggleExpand(); }}
            aria-label={isExpanded ? "Collapse" : "Expand"}
            sx={{
              width: 26, height: 26, color: tok.muted,
              transition: "transform 0.2s, color 0.15s",
              transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
              "&:hover": { backgroundColor: "transparent", color: tok.text },
            }}
          >
            <ChevronDown size={14} />
          </IconButton>
        </Box>
      </Box>

      {/* ── Expandable body ── */}
      <Collapse in={isExpanded} timeout={180}>
        <Box sx={{ padding: "0 16px 12px" }}>
          <ImageExpandSection
            imgUrl={imgUrl} title={title} imgColumn={imgColumn}
            row={row} onCellUpdate={onCellUpdate} tok={tok} labelFontStyle={labelFontStyle}
          />
          {bodyColumns.map((col) => (
            <FieldRow key={col.field} col={col} row={row} onCellUpdate={onCellUpdate} labelFontStyle={labelFontStyle} isCn={isCn} />
          ))}
        </Box>
      </Collapse>
    </Box>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Toolbar
// ─────────────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────────────
// Main export
// ─────────────────────────────────────────────────────────────────────────────

function BatchEditCardList({
  columns         = [],
  data            = [],
  loading,
  error,
  page,
  rowsPerPage,
  count,
  onPageChange,
  onRowsPerPageChange,
  selectedRows    = [],
  onSelectRow,
  onSelectAll,
  onCellUpdate,
  getLabel,
  labelFontStyle  = {},
  searchTerm      = "",
  hideSortBar     = false,
  sortLabels,
  sortExtraFields,
  sortDefaultKey,
  sortDefaultDir,
  /** The caller already ordered the rows — render them as given. */
  preserveOrder   = false,
  /** A group header already owns "select this group" — don't repeat it per list. */
  hideSelectAll   = false,
  hideExpandAll   = false,
}) {
  const tok = useBatchEditTokens();
  const { isCn } = useContext(LanguageContext);
  const [expandedIds, setExpandedIds] = useState({});

  // Sort-bar field labels follow the app language unless the caller overrides.
  const resolvedSortLabels =
    sortLabels || (isCn ? { order: "序号", year: "年份", updatedAt: "更新时间", alpha: "A – Z" } : undefined);

  const { sortedData: hookSortedData, BatchEditSortBarProps } = useBatchEditSortBar(data, {
    labels:      resolvedSortLabels,
    extraFields: sortExtraFields,
    defaultKey:  sortDefaultKey,
    defaultDir:  sortDefaultDir,
  });

  const sortedData = useMemo(() => {
    if (preserveOrder) return data;
    const hasOrder = data.length > 0 && "order" in data[0];
    if (hideSortBar && hasOrder) {
      return [...data].sort((a, b) => {
        if (!a.order && b.order) return 1;
        if (a.order && !b.order) return -1;
        return parseOrderVal(a.order) - parseOrderVal(b.order);
      });
    }
    return hookSortedData;
  }, [preserveOrder, hideSortBar, data, hookSortedData]);

  const toggleExpand = useCallback((id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const allExpanded = sortedData.length > 0 && sortedData.every((r) => expandedIds[r.id]);

  const handleToggleAll = useCallback(() => {
    if (allExpanded) {
      setExpandedIds({});
    } else {
      const next = {};
      sortedData.forEach((r) => { next[r.id] = true; });
      setExpandedIds(next);
    }
  }, [allExpanded, sortedData]);

  if (loading) return <Box sx={{ p: 4, textAlign: "center", color: tok.muted }}>Loading…</Box>;
  if (error)   return <Box sx={{ p: 4, textAlign: "center" }}><Typography color="error">{error}</Typography></Box>;
  if (data.length === 0) return (
    <ListEmptyState
      isFiltered={!!searchTerm}
      getLabel={getLabel}
      labelFontStyle={labelFontStyle}
    />
  );

  return (
    <>
      {!hideSortBar && (
        <BatchEditSortBar {...BatchEditSortBarProps} labelFontStyle={labelFontStyle} sx={{ marginBottom: "6px" }} />
      )}

      <BatchListToolbar
        sortedData={sortedData} selectedRows={selectedRows}
        onSelectAll={onSelectAll} allExpanded={allExpanded}
        onToggleAll={handleToggleAll} tok={tok} labelFontStyle={labelFontStyle}
        isCn={isCn} hideSelectAll={hideSelectAll} hideExpandAll={hideExpandAll}
      />

      <Box sx={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        {sortedData.map((row, index) => (
          <RecordCard
            key={row.id} row={row} columns={columns} index={index}
            isSelected={selectedRows.includes(row.id)}
            isExpanded={!!expandedIds[row.id]}
            onSelect={() => onSelectRow(row.id)}
            onToggleExpand={() => toggleExpand(row.id)}
            onCellUpdate={onCellUpdate}
            isCn={isCn}
            tok={tok} labelFontStyle={labelFontStyle} getLabel={getLabel}
          />
        ))}
      </Box>

      {page !== undefined && count !== undefined && onPageChange && (
        <ListPaginationBar
          page={page} rowsPerPage={rowsPerPage} count={count}
          onPageChange={onPageChange} onRowsPerPageChange={onRowsPerPageChange}
          isCn={isCn}
          labelFontStyle={labelFontStyle}
        />
      )}
    </>
  );
}

// ============================================================
// BatchImageSection
// ============================================================
/** Expanded-row media block, split out of BatchEditCardList. */
function ImageExpandSection({ imgUrl, title, imgColumn, row, onCellUpdate, tok, labelFontStyle }) {
  if (!imgColumn) return null;

  return (
    <Box sx={{
      display:             "grid",
      gridTemplateColumns: "120px 1fr",
      alignItems:          "start",
      gap:                 "10px",
      padding:             "10px 0 0",
      borderTop:           `1px solid ${tok.borderSoft}`,
    }}>
      <Typography sx={{
        fontSize: "var(--font-size-3xs)", fontWeight: 600, letterSpacing: "0.06em",
        textTransform: "uppercase", color: tok.muted, paddingTop: "4px",
        ...labelFontStyle,
      }}>
        {imgColumn.headerName || imgColumn.label || imgColumn.field}
      </Typography>

      <Box sx={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {imgUrl && (
          <Box sx={{
            width:    "100%",
            minWidth: { xs: "unset", sm: "300px" },
            maxWidth: { xs: "100%", sm: "480px" },
            borderRadius: "6px",
            border:       `1px solid ${tok.borderSoft}`,
            background:   tok.bgHover,
            overflow:     "hidden",
          }}>
            <ImageThumbnailWithPreview
              src={imgUrl} alt={title || "image"} width="100%"
              style={{ width: "100%", height: "auto", objectFit: "contain", display: "block" }}
              showTooltip={true} enableGifRestart={true}
            />
          </Box>
        )}
        {imgColumn.renderCell && (
          <Box sx={{ width: "100%" }}>
            {imgColumn.renderCell(row, imgColumn, onCellUpdate)}
          </Box>
        )}
      </Box>
    </Box>
  );
}

// ============================================================
// BatchEditSortBar
// ============================================================
/**
 * BatchEditSortBar + useBatchEditSortBar
 *
 * Handles sort state, sorted data, and renders the sort button bar.
 *
 * Built-in fields (auto-detected from data keys):
 *   order  — numeric sort  (label "Order #", asc default)
 *   year   — numeric sort  (label "Year",    desc default)
 *   alpha  — string sort   (label "A – Z",   asc  default)
 *            always present
 *
 * The Image model has: order (String → sorted numerically), updatedAt
 * (DateTime), tag_en/tag_cn, type, etc. The sort bar correctly handles
 * order as numeric even though it is stored as a String in MongoDB.
 *
 * Props for <BatchEditSortBar> (spread BatchEditSortBarProps from the hook):
 *   sortKey    {string}
 *   sortDir    {string}   "asc" | "desc"
 *   fields     {Array}
 *   defaultKey {string}
 *   defaultDir {string}
 *   isDefault  {boolean}
 *   onSort     {Function} (key, dir) => void
 *   onReset    {Function} () => void
 *   labelFontStyle {object}
 *   sx             {object}
 *
 * hideSortBar prop on BatchEditCardList gates rendering; this file is
 * unchanged by that flag.
 */

// ─── tokens ───────────────────────────────────────────────────────────────────

function useTokens() {
  const isDark = useDarkMode();
    return {
    text:        "var(--color-fg)",
    muted:       isDark ? "var(--text-primary)" : "var(--text-primary)",
    hint:        isDark ? "var(--text-primary)" : "var(--text-primary)",
    bg:          "transparent",
    bgHover:     "transparent",
    bgSelected:  "transparent",
    borderSoft:  isDark ? "var(--border-light))" : "var(--border-light))",
    accentSort:  isDark ? "var(--text-primary)" : "var(--text-primary)",
  };
}

// ─── field detection ──────────────────────────────────────────────────────────

/* detectSortFields moved to .utils */

// ─── field list builder ───────────────────────────────────────────────────────

/**
 * Build the canonical fields array.
 * Each field: { key, label, icon, type, defaultDir }
 *
 * Field order: order → year → updatedAt → alpha → extras
 */
function buildFields(data, { labels = {}, extraFields = [] } = {}) {
  const { hasYear, hasOrder, hasUpdatedAt } = detectSortFields(data);
  const fields = [];

  // Order # — numeric, stored as String in Image model but parsed as float
  if (hasOrder) fields.push({
    key:        "order",
    label:      labels.order ?? "Order #",
    icon:       NumbersIcon,
    type:       "numeric",
    defaultDir: "asc",
  });

  if (hasYear) fields.push({
    key:        "year",
    label:      labels.year ?? "Year",
    icon:       CalendarTodayIcon,
    type:       "numeric",
    defaultDir: "desc",
  });

  if (hasUpdatedAt) fields.push({
    key:        "updatedAt",
    label:      labels.updatedAt ?? "Updated",
    icon:       CalendarTodayIcon,
    type:       "date",
    defaultDir: "desc",
  });

  // A–Z always present
  fields.push({
    key:        "alpha",
    label:      labels.alpha ?? "A – Z",
    icon:       SortByAlphaIcon,
    type:       "string",
    defaultDir: "asc",
  });

  for (const ef of extraFields) {
    fields.push({
      key:        ef.key,
      label:      ef.label ?? ef.key,
      icon:       ef.icon ?? SortIcon,
      type:       ef.type ?? "string",
      defaultDir: ef.defaultDir ?? "asc",
    });
  }

  return fields;
}

// ─── default key resolution ───────────────────────────────────────────────────

/* resolveDefault moved to .utils */

// ─── sort engine ─────────────────────────────────────────────────────────────

/* sortData moved to .utils */

// ─── hook ─────────────────────────────────────────────────────────────────────

function useBatchEditSortBar(data, options = {}) {
  const {
    labels      = {},
    extraFields = [],
    defaultKey:  overrideKey,
    defaultDir:  overrideDir,
    getAlphaKey,
  } = options;

  const rowShape = data.length > 0 ? JSON.stringify(Object.keys(data[0] ?? {})) : "";
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fields = useMemo(() => buildFields(data, { labels, extraFields }), [rowShape]);

  const { key: initKey, dir: initDir } = useMemo(
    () => resolveDefault(fields, overrideKey, overrideDir),
    [fields, overrideKey, overrideDir]
  );

  const [sortKey, setSortKey] = useState(initKey);
  const [sortDir, setSortDir] = useState(initDir);

  const { key: defKey, dir: defDir } = useMemo(
    () => resolveDefault(fields, overrideKey, overrideDir),
    [fields, overrideKey, overrideDir]
  );

  const handleSort  = useCallback((k, d) => { setSortKey(k); setSortDir(d); }, []);
  const handleReset = useCallback(() => { setSortKey(defKey); setSortDir(defDir); }, [defKey, defDir]);

  const sortedData = useMemo(
    () => sortData(data, sortKey, sortDir, { getAlphaKey, fields }),
    [data, sortKey, sortDir, getAlphaKey, fields]
  );

  const isDefault = sortKey === defKey && sortDir === defDir;

  return {
    sortedData,
    sortKey,
    sortDir,
    setSortKey,
    setSortDir,
    BatchEditSortBarProps: {
      sortKey,
      sortDir,
      fields,
      defaultKey: defKey,
      defaultDir: defDir,
      isDefault,
      onSort:  handleSort,
      onReset: handleReset,
    },
  };
}

// ─── BatchEditSortBar UI ───────────────────────────────────────────────────────

function BatchEditSortBar({
  sortKey,
  sortDir,
  fields = [],
  defaultKey,
  defaultDir,
  isDefault,
  onSort,
  onReset,
  labelFontStyle = {},
  sx = {},
}) {
  const tok = useTokens();
  const _isDefault = isDefault ?? (sortKey === defaultKey && sortDir === defaultDir);

  return (
    <Box sx={{
      display: "flex", alignItems: "center", gap: "6px",
      padding: "5px 10px",
      borderRadius: "8px",
      border: `1px solid ${tok.borderSoft}`,
      backgroundColor: tok.bgHover,
      flexWrap: "wrap",
      ...sx,
    }}>
      <Typography sx={{
        fontSize: "var(--font-size-3xs)", fontWeight: 600, letterSpacing: "0.08em",
        textTransform: "uppercase", color: tok.hint,
        marginRight: "2px", flexShrink: 0,
        ...labelFontStyle,
      }}>
        Sort
      </Typography>

      {fields.map((field) => (
        <SortButton
          key={field.key}
          field={field}
          active={sortKey === field.key}
          sortDir={sortDir}
          onSort={onSort}
          tok={tok}
          labelFontStyle={labelFontStyle}
        />
      ))}

      <Box sx={{ flex: 1 }} />

      {!_isDefault && (
        <Tooltip title="Reset to default order" placement="top">
          <IconButton
            size="small"
            onClick={onReset}
            sx={{
              width: 24, height: 24, borderRadius: "5px",
              border: `1px solid ${tok.borderSoft}`,
              color: tok.muted,
              "&:hover": { backgroundColor: tok.bgHover, color: tok.text },
            }}
          >
            <RestartAltIcon sx={{ fontSize: "var(--font-size-sm)" }} />
          </IconButton>
        </Tooltip>
      )}
    </Box>
  );
}

// ─── internal: single sort button ────────────────────────────────────────────

function SortButton({ field, active, sortDir, onSort, tok, labelFontStyle }) {
  const { key, label, icon: Icon, defaultDir = "asc" } = field;
  const nextDir = active ? (sortDir === "asc" ? "desc" : "asc") : defaultDir;
  const DirIcon = active ? (sortDir === "asc" ? ArrowUpwardIcon : ArrowDownwardIcon) : null;

  return (
    <Tooltip
      title={active ? `${label} — click to reverse` : `Sort by ${label}`}
      placement="top"
    >
      <Box
        onClick={() => onSort(key, nextDir)}
        sx={{
          display: "flex", alignItems: "center", gap: "4px",
          padding: "3px 8px", borderRadius: "6px", cursor: "pointer",
          border: active
            ? `1px solid ${tok.accentSort}`
            : `1px solid ${tok.borderSoft}`,
          backgroundColor: active ? tok.bgSelected : "transparent",
          transition: "all 0.15s",
          "&:hover": { backgroundColor: tok.bgHover, borderColor: tok.muted },
          userSelect: "none",
        }}
      >
        {Icon && <Icon sx={{ fontSize: "var(--font-size-sm)", color: active ? tok.text : tok.muted }} />}
        <Typography sx={{
          fontSize: "var(--font-size-3xs)",
          fontWeight: active ? 700 : 400,
          color: active ? tok.text : tok.muted,
          letterSpacing: "0.04em",
          lineHeight: 1,
          ...labelFontStyle,
        }}>
          {label}
        </Typography>
        {DirIcon && <DirIcon sx={{ fontSize: "var(--font-size-3xs)", color: tok.text }} />}
      </Box>
    </Tooltip>
  );
}

// ============================================================
// FieldRow
// ============================================================
// FieldRow.jsx
// Generic key-value field row for detail/expand views.
// Suitable for any record detail panel, not just batch-edit.

/**
 * FieldRow
 *
 * Renders a two-column (label | value) row with a top divider line.
 * If col.renderCell is provided it renders that instead of plain text.
 *
 * @param {object}   col            – Column definition: { field, headerName?, label?, renderCell? }
 * @param {object}   row            – The data record
 * @param {function} onCellUpdate   – Passed through to renderCell: (rowId, field, value) => void
 * @param {object}   labelFontStyle – Optional MUI sx font overrides
 *
 * Usage:
 *   <FieldRow col={col} row={row} onCellUpdate={onCellUpdate} />
 */
function FieldRow({ col, row, onCellUpdate, labelFontStyle = {}, isCn = false }) {
  const fieldLabel = resolveFieldLabel(col, { getSystemLabel, isCn });
  const tok      = useBatchEditTokens();
  const rawValue = row[col.field];
  const isEmpty  = rawValue === null || rawValue === undefined || rawValue === "";

  return (
    <Box
      sx={{
        display:             "grid",
        gridTemplateColumns: "120px 1fr",
        alignItems:          "start",
        gap:                 "10px",
        padding:             "8px 0",
        borderTop:           `1px solid ${tok.borderSoft}`,
      }}
    >
      {/* Label */}
      <Typography sx={{
        fontSize: "var(--font-size-3xs)",
        fontWeight:    600,
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        color:         tok.muted,
        paddingTop:    "6px",
        ...labelFontStyle,
      }}>
        {fieldLabel}
      </Typography>

      {/* Value */}
      <Box>
        {col.renderCell
          ? col.renderCell(row, col, onCellUpdate)
          : (
            <Typography sx={{
              fontSize: "var(--font-size-xs)",
              color:     isEmpty ? tok.hint : tok.text,
              fontStyle: isEmpty ? "italic" : "normal",
              ...labelFontStyle,
            }}>
              {isEmpty ? "—" : rawValue}
            </Typography>
          )
        }
      </Box>
    </Box>
  );
}

// ============================================================
// ListEmptyState
// ============================================================
// ListEmptyState.jsx
// Zero-data placeholder for any list view.

/**
 * ListEmptyState
 *
 * @param {boolean}  isFiltered     – True when a search/filter is active
 *                                    (shows "no matching" vs "no data" copy)
 * @param {string}   emptyText      – Override the no-data message
 * @param {string}   filteredText   – Override the no-match message
 * @param {function} getLabel       – Optional label resolver: getLabel("noData") etc.
 * @param {object}   labelFontStyle – Optional MUI sx font overrides
 * @param {object}   sx             – Container sx overrides
 *
 * Usage:
 *   <ListEmptyState isFiltered={!!searchTerm} getLabel={getLabel} />
 */
function ListEmptyState({
  isFiltered     = false,
  emptyText,
  filteredText,
  getLabel,
  labelFontStyle = {},
  sx             = {},
}) {
  const tok = useBatchEditTokens();

  const message = isFiltered
    ? (filteredText ?? getLabel?.("noMatchingData") ?? "No matching records")
    : (emptyText    ?? getLabel?.("noData")         ?? "No records yet");

  return (
    <Box
      sx={{
        border:       `1px solid ${tok.borderSoft}`,
        borderRadius: "10px",
        padding:      "40px 20px",
        textAlign:    "center",
        ...sx,
      }}
    >
      <Typography sx={{ color: tok.hint, fontSize: "var(--font-size-xs)", ...labelFontStyle }}>
        {message}
      </Typography>
    </Box>
  );
}

// ============================================================
// ListPaginationBar
// ============================================================
// ListPaginationBar.jsx
// Reusable pagination footer: rows-per-page selector + range text + page buttons.
// Rows-per-page uses a custom dropdown (same AnimatePresence pattern as MobileDropdown)
// so it fully respects tok.bg / tok.text — no MUI Portal / Paper blowout.

const ROWS_OPTIONS = [10, 25, 50, 100, 500];

// ─── animation presets (mirrors MobileDropdown) ──────────────────────────────
const dropdownVariants = {
  hidden:  { height: 0, opacity: 0 },
  visible: {
    height: "auto",
    opacity: 1,
    transition: { duration: 0.22, ease: "easeOut", staggerChildren: 0.03 },
  },
  exit: {
    height: 0,
    opacity: 0,
    transition: { duration: 0.16, ease: "easeIn" },
  },
};

const itemVariants = {
  hidden:  { opacity: 0, x: -8 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.18, ease: "easeOut" } },
  exit:    { opacity: 0, x: -8, transition: { duration: 0.1 } },
};

// ─── RowsDropdown ─────────────────────────────────────────────────────────────
function RowsDropdown({ value, options, onChange, tok }) {
  const [open,        setOpen]        = useState(false);
  const [hoveredOpt,  setHoveredOpt]  = useState(null);
  const [pressedOpt,  setPressedOpt]  = useState(null);
  const [trigHovered, setTrigHovered] = useState(false);
  const [trigPressed, setTrigPressed] = useState(false);
  const containerRef                  = useRef(null);

  // close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    document.addEventListener("touchstart", handler);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("touchstart", handler);
    };
  }, [open]);

  const toggle = useCallback(() => setOpen((p) => !p), []);

  const handleSelect = useCallback(
    (opt) => {
      onChange({ target: { value: opt } });
      setOpen(false);
    },
    [onChange]
  );

  return (
    <Box
      ref={containerRef}
      sx={{ position: "relative", display: "inline-block", minWidth: 72 }}
    >
      {/* Trigger button — same style logic as MobileDropdown parent row */}
      <button
        onClick={toggle}
        onMouseEnter={() => setTrigHovered(true)}
        onMouseLeave={() => { setTrigHovered(false); setTrigPressed(false); }}
        onMouseDown={() => setTrigPressed(true)}
        onMouseUp={() => setTrigPressed(false)}
        onTouchStart={() => setTrigPressed(true)}
        onTouchEnd={() => setTrigPressed(false)}
        style={{
          display:                  "flex",
          alignItems:               "center",
          justifyContent:           "space-between",
          gap:                      "6px",
          padding:                  "4px 10px",
          background:               trigPressed
            ? `${tok.text}18`
            : trigHovered
            ? `${tok.text}0e`
            : tok.bg,
          border:                   `1px solid ${tok.borderSoft}`,
          borderRadius:             "6px",
          cursor:                   "pointer",
          outline:                  "none",
          WebkitTapHighlightColor:  "transparent",
          userSelect:               "none",
          transition:               "background 0.15s ease, transform 0.12s ease",
          transform:                trigPressed ? "scale(0.97)" : "scale(1)",
          minWidth:                 72,
        }}
      >
        <span style={{ fontSize: "var(--font-size-3xs)", color: tok.text, fontWeight: 500 }}>
          {value}
        </span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          style={{
            display:    "inline-flex",
            alignItems: "center",
            color:      tok.text,
            fontSize: "var(--font-size-3xs)",
            opacity:    trigPressed ? 0.4 : 0.6,
            transition: "opacity 0.12s ease",
          }}
        >
          ▾
        </motion.span>
      </button>

      {/* Dropdown — absolutely positioned, no Portal */}
      <AnimatePresence>
        {open && (
          <motion.div
            variants={dropdownVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            style={{
              position:     "absolute",
              bottom:       "calc(100% + 4px)",  // opens upward (above trigger)
              left:         0,
              minWidth:     "100%",
              overflow:     "hidden",
              backgroundColor: tok.bg,
              border:       `1px solid ${tok.borderSoft}`,
              borderRadius: "6px",
              boxShadow:    `0 4px 16px ${tok.text}18`,
              zIndex:       999,
            }}
          >
            {options.map((opt) => (
              <motion.div
                key={opt}
                variants={itemVariants}
                onMouseEnter={() => setHoveredOpt(opt)}
                onMouseLeave={() => { setHoveredOpt(null); setPressedOpt(null); }}
                onMouseDown={() => setPressedOpt(opt)}
                onMouseUp={() => setPressedOpt(null)}
                onTouchStart={() => setPressedOpt(opt)}
                onTouchEnd={() => setPressedOpt(null)}
                onClick={() => handleSelect(opt)}
                style={{
                  padding:         "8px 14px",
                  cursor:          "pointer",
                  fontSize: "var(--font-size-3xs)",
                  color:           tok.text,
                  backgroundColor:
                    opt === value
                      ? `${tok.text}14`
                      : pressedOpt === opt
                      ? `${tok.text}18`
                      : hoveredOpt === opt
                      ? `${tok.text}0c`
                      : "transparent",
                  fontWeight:      opt === value ? 600 : 400,
                  transition:      "background-color 0.12s ease",
                  whiteSpace:      "nowrap",
                }}
              >
                {opt}
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </Box>
  );
}

// ─── ListPaginationBar ────────────────────────────────────────────────────────

/**
 * @param {number}   page                – 0-based current page index
 * @param {number}   rowsPerPage         – Rows shown per page
 * @param {number}   count               – Total record count
 * @param {function} onPageChange        – (event, newPage0Based) => void
 * @param {function} onRowsPerPageChange – (event) => void  (event.target.value = new rowsPerPage)
 * @param {number[]} rowsOptions         – Override the page-size options
 * @param {object}   labelFontStyle      – Optional MUI sx font overrides
 * @param {object}   sx                  – Container sx overrides
 */
function ListPaginationBar({
  page,
  rowsPerPage,
  count,
  onPageChange,
  onRowsPerPageChange,
  isCn           = false,
  rowsOptions    = ROWS_OPTIONS,
  labelFontStyle = {},
  sx             = {},
}) {
  const tok = useBatchEditTokens();

  // Page controls are the only place the manager still spoke English-only:
  // MUI ships "Go to page N" and the two labels here were hard-coded.
  const pageLabel = (type, n) => {
    if (type === "page") return isCn ? `第 ${n} 页` : `Go to page ${n}`;
    if (type === "previous") return isCn ? "上一页" : "Previous page";
    if (type === "next") return isCn ? "下一页" : "Next page";
    if (type === "first") return isCn ? "第一页" : "First page";
    return isCn ? "最后一页" : "Last page";
  };

  const rangeStart = page * rowsPerPage + 1;
  const rangeEnd   = Math.min((page + 1) * rowsPerPage, count);

  return (
    <Box
      sx={{
        display:        "flex",
        justifyContent: "space-between",
        alignItems:     "center",
        padding:        "16px 0",
        borderTop:      `1px solid ${tok.borderSoft}`,
        marginTop:      "16px",
        flexWrap:       "wrap",
        gap:            "8px",
        ...sx,
      }}
    >
      {/* Rows-per-page — custom dropdown, no MUI Portal */}
      <Box sx={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <Typography sx={{ fontSize: "var(--font-size-3xs)", color: tok.muted, ...labelFontStyle }}>
          {isCn ? "每页条数：" : "Rows per page:"}
        </Typography>
        <RowsDropdown
          value={rowsPerPage}
          options={rowsOptions}
          onChange={onRowsPerPageChange}
          tok={tok}
        />
      </Box>

      {/* Range label */}
      <Typography sx={{ fontSize: "var(--font-size-3xs)", color: tok.muted, ...labelFontStyle }}>
        {isCn ? `${rangeStart}–${rangeEnd} / 共 ${count} 条` : `${rangeStart}–${rangeEnd} of ${count}`}
      </Typography>

      {/* Page buttons — MUI Pagination is fine (no Portal) */}
      <Pagination
        count={Math.ceil(count / rowsPerPage)}
        page={page + 1}
        onChange={(_, p) => onPageChange(null, p - 1)}
        getItemAriaLabel={(type, n) => pageLabel(type, n)}
        size="small"
        siblingCount={1}
        sx={{
          "& .MuiPaginationItem-root": {
            color:        tok.text,
            border:       `1px solid ${tok.borderSoft}`,
            borderRadius: "6px",
            fontSize: "var(--font-size-3xs)",
            "&.Mui-selected": {
              backgroundColor: tok.text,
              color:           tok.bg,
              "&:hover":       { backgroundColor: tok.text },
            },
            "&:hover": { backgroundColor: tok.bgHover },
          },
        }}
      />
    </Box>
  );
}

// ============================================================
// OrderBadge
// ============================================================
// OrderBadge.jsx
// Inline-editable order number badge.
// Click to edit in place; Enter / blur to save; Escape to cancel.
// Usable in any list or table row — not tied to batch-edit specifically.

/**
 * OrderBadge
 *
 * @param {string}   rowId         – Identifier of the row being edited
 * @param {any}      value         – Current order value. A scalar is inline
 *                                   editable; an object (multi page-order, e.g.
 *                                   { artist_page_order, exhibition_page_order })
 *                                   renders as a compact read-only summary.
 * @param {function} onSave        – Called with (rowId, newValue) on commit
 * @param {object}   labelFontStyle – Optional MUI sx font overrides
 * @param {string}   tooltipText   – Override the edit tooltip (default: "Click to edit order")
 *
 * Usage:
 *   <OrderBadge rowId={row.id} value={row.order} onSave={(id, val) => update(id, "order", val)} />
 */
/** True for a plain object (an order map), not a scalar/array/null. */
/* isOrderMap moved to .utils */

/** Non-empty entries of an order map. */
/* orderMapEntries moved to .utils */

/** "artist_page_order" → "Artist", "rolling_img_order" → "Rolling Img". */
/* shortOrderKey moved to .utils */

function OrderBadge({
  rowId,
  value,
  onSave,
  // legacy alias — BatchEditCardList called this onCellUpdate(rowId, "order", val)
  onCellUpdate,
  labelFontStyle = {},
  tooltipText    = "Click to edit order",
}) {
  const tok = useBatchEditTokens();

  const [editing, setEditing] = useState(false);
  const [draft,   setDraft]   = useState(String(value ?? ""));
  const inputRef              = useRef(null);

  // Support both onSave and legacy onCellUpdate
  const handleSave = useCallback((newVal) => {
    if (onSave)        onSave(rowId, newVal);
    if (onCellUpdate)  onCellUpdate(rowId, "order", newVal);
  }, [onSave, onCellUpdate, rowId]);

  // Keep draft in sync when value changes externally
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync draft when not editing
    if (!editing) setDraft(String(value ?? ""));
  }, [value, editing]);

  const startEdit = useCallback((e) => {
    e.stopPropagation();
    setDraft(String(value ?? ""));
    setEditing(true);
  }, [value]);

  useEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);

  const commit = useCallback(() => {
    const trimmed = draft.trim();
    if (trimmed !== String(value ?? "")) handleSave(trimmed);
    setEditing(false);
  }, [draft, value, handleSave]);

  const cancel = useCallback(() => {
    setDraft(String(value ?? ""));
    setEditing(false);
  }, [value]);

  const handleKey = useCallback((e) => {
    e.stopPropagation();
    if (e.key === "Enter")  { e.preventDefault(); commit(); }
    if (e.key === "Escape") { cancel(); }
  }, [commit, cancel]);

  const orderMap = isOrderMap(value) ? orderMapEntries(value) : null;
  const isEmpty = isOrderMap(value)
    ? orderMap.length === 0
    : value === null || value === undefined || String(value).trim() === "";

  // ── Multi-key order maps (artworks/images) — read-only summary ──────────
  // The order pages own those values; typing a JSON blob in one field would
  // be wrong, so we only show what is set.
  if (orderMap) {
    const raw = orderMap.map(([k, v]) => `${shortOrderKey(k)}: ${v}`).join("\n");
    // Read-only summary, kept as plain muted text — no pill, no border.
    return (
      <Tooltip title={raw || "No order set"} placement="top">
        <Typography
          sx={{
            fontSize: "var(--font-size-3xs)",
            fontWeight: 500,
            color: isEmpty ? tok.hint : tok.muted,
            fontVariantNumeric: "tabular-nums",
            letterSpacing: "0.04em",
            flexShrink: 0,
            cursor: "default",
            ...labelFontStyle,
          }}
        >
          {isEmpty
            ? "#—"
            : orderMap.map(([, v]) => `#${v}`).join(" · ")}
        </Typography>
      </Tooltip>
    );
  }

  if (editing) {
    return (
      <Box
        onClick={(e) => e.stopPropagation()}
        sx={{
          display:      "flex",
          alignItems:   "center",
          border:       `1.5px solid ${tok.accentOrder}`,
          borderRadius: "6px",
          overflow:     "hidden",
          bgcolor:      tok.bgOrder,
          flexShrink:   0,
          height:       24,
        }}
      >
        <Typography sx={{
          fontSize: "var(--font-size-3xs)", fontWeight: 700, color: tok.accentOrder,
          px: "5px", letterSpacing: "0.06em", userSelect: "none",
          ...labelFontStyle,
        }}>
          #
        </Typography>
        <InputBase
          inputRef={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={handleKey}
          inputProps={{
            style: {
              width:              Math.max(28, draft.length * 8 + 12),
              fontSize: "var(--font-size-2xs)",
              fontWeight:         600,
              padding:            "0 4px 0 0",
              color:              tok.text,
              fontVariantNumeric: "tabular-nums",
            },
          }}
          sx={{ flex: 1 }}
        />
      </Box>
    );
  }

  return (
    <Tooltip title={tooltipText} placement="top">
      <Typography
        onClick={startEdit}
        sx={{
          fontSize: "var(--font-size-3xs)",
          fontWeight: 500,
          color: isEmpty ? tok.hint : tok.muted,
          fontVariantNumeric: "tabular-nums",
          letterSpacing: "0.04em",
          cursor: "pointer",
          flexShrink: 0,
          fontStyle: isEmpty ? "italic" : "normal",
          transition: "color 0.15s",
          "&:hover": { color: tok.text },
          ...labelFontStyle,
        }}
      >
        {isEmpty ? "#—" : `#${value}`}
      </Typography>
    </Tooltip>
  );
}

// ============================================================
// StatusBadge
// ============================================================
// StatusBadge.jsx
// Generic pill badge for status labels (new, edited, draft, etc.)
// Fully standalone — no tok dependency, accepts raw color.

/**
 * StatusBadge
 *
 * @param {string} label  – Text shown inside the badge (auto-uppercased)
 * @param {string} color  – Border + text color (hex / css var)
 * @param {object} sx     – Optional MUI sx overrides
 *
 * Usage:
 *   <StatusBadge label="new"    color="#1a7f1a" />
 *   <StatusBadge label="edited" color="#a07800" />
 */
function StatusBadge({ label, color, sx = {} }) {
  return (
    <Box
      component="span"
      sx={{
        display:       "inline-block",
        fontSize: "var(--font-size-3xs)",
        fontWeight:    600,
        letterSpacing: "0.04em",
        textTransform: "uppercase",
        padding:       "2px 7px",
        borderRadius:  "20px",
        border:        `1px solid ${color}`,
        color,
        lineHeight:    1.6,
        flexShrink:    0,
        ...sx,
      }}
    >
      {label}
    </Box>
  );
}

// ============================================================
// SelectCircle
// ============================================================
/**
 * SelectCircle — the batch list's selection control.
 *
 * A square checkbox next to a square thumbnail next to a square expand button
 * gave the list a grid-of-boxes look (26 squares on one screen). Selection is a
 * binary state, so it reads better as a circle: empty ring = not selected,
 * filled = selected, filled with a dash = some rows in this group are selected.
 *
 * Rendered as a real button with role="checkbox" so keyboard and screen readers
 * still get checkbox semantics.
 */
function SelectCircle({
  checked = false,
  indeterminate = false,
  onChange,
  label,
  size = 18,
  color = "currentColor",
}) {
  const filled = checked || indeterminate;
  return (
    <Box
      component="button"
      type="button"
      role="checkbox"
      aria-checked={indeterminate ? "mixed" : checked}
      aria-label={label}
      title={label}
      data-no-gs-hover=""
      onClick={(e) => {
        e.stopPropagation();
        onChange?.(e);
      }}
      sx={{
        width: size,
        height: size,
        flexShrink: 0,
        padding: 0,
        borderRadius: "50%",
        border: "1px solid",
        borderColor: filled ? color : "currentColor",
        backgroundColor: filled ? color : "transparent",
        opacity: filled ? 1 : 0.4,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        transition: "opacity 0.15s ease, border-color 0.15s ease, background-color 0.15s ease",
        "&:hover": { opacity: filled ? 1 : 0.75 },
        "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: 2, opacity: 1 },
      }}
    >
      {filled && (
        <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 12 12" aria-hidden="true">
          {indeterminate ? (
            <rect x="2.4" y="5.1" width="7.2" height="1.8" fill="var(--color-bg)" />
          ) : (
            <path
              d="M2.1 6.4 4.7 9 9.9 3.2"
              fill="none"
              stroke="var(--color-bg)"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </svg>
      )}
    </Box>
  );
}

// ============================================================
// BatchListToolbar
// ============================================================
/**
 * BatchListToolbar — the strip above a batch list: select-all, the selected
 * count, and expand/collapse-all. Split out of BatchEditCardList so that file
 * stays under the repo's size limit.
 */
function BatchListToolbar({ sortedData, selectedRows, onSelectAll, allExpanded, onToggleAll, tok, labelFontStyle, isCn = false, hideSelectAll = false, hideExpandAll = false }) {
  return (
    <Box sx={{
      display: "flex", alignItems: "center", gap: "8px",
      padding: "4px 2px 8px", marginBottom: "2px",
      backgroundColor: "transparent",
      borderTop: `1px solid ${tok.borderSoft}`,
    }}>
      {!hideSelectAll && (
        <>
          <SelectCircle
            checked={sortedData.length > 0 && selectedRows.length === sortedData.length}
            indeterminate={selectedRows.length > 0 && selectedRows.length < sortedData.length}
            onChange={onSelectAll}
            label="Select all rows"
            color={tok.text}
          />
          <Typography sx={{ fontSize: "var(--font-size-3xs)", color: tok.muted, ...labelFontStyle }}>
            {selectedRows.length > 0
              ? isCn
                ? `已选 ${selectedRows.length} / ${sortedData.length}`
                : `${selectedRows.length} of ${sortedData.length} selected`
              : isCn
                ? `全选（${sortedData.length}）`
                : `Select all (${sortedData.length})`}
          </Typography>
        </>
      )}
      {hideSelectAll && selectedRows.length > 0 && (
        // The group header owns "select all"; here we only report progress.
        <Typography sx={{ fontSize: "var(--font-size-3xs)", color: tok.muted, ...labelFontStyle }}>
          {isCn ? `已选 ${selectedRows.length} / ${sortedData.length}` : `${selectedRows.length} of ${sortedData.length} selected`}
        </Typography>
      )}
      <Box sx={{ flex: 1 }} />
      {!hideExpandAll && (
      <Typography
        onClick={onToggleAll}
        sx={{
          fontSize: "var(--font-size-3xs)", color: tok.muted, cursor: "pointer",
          textDecoration: "underline", textUnderlineOffset: "2px",
          "&:hover": { color: tok.text },
          ...labelFontStyle,
        }}
      >
        {isCn
          ? allExpanded ? "全部收起" : "全部展开"
          : allExpanded ? "Collapse all" : "Expand all"}
      </Typography>
      )}
    </Box>
  );
}

export default BatchGroupList;
export { BatchEditCardList };
export { useBatchEditSortBar };
