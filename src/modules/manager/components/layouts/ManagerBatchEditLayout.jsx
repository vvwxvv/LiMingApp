"use client";

import React, { useEffect, useState, useContext, useMemo, useCallback } from "react";
import {
  Alert,
  Box,
  Paper,
  Typography,
  Container,
  Stack,
  
  Divider,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { Warning as WarningIcon } from "@mui/icons-material";
import { LanguageContext } from "@/components/contexts/LanguageContext";
import useFont from '@/hooks/useFont';
import { getSystemLabel } from "@/modules/manager/components/labels/manager_system_labels";
import { buildBatchColumn } from "@/modules/manager/components/batch_edit/ManagerBatchEditCell";
import { BatchFilterBar } from "@/modules/manager/components/batch_edit/ManagerBatchEditHeader";
import { getBatchFilterSpecs, applyBatchFilters } from "@/modules/manager/utils/batch_edit/batchFilterOptions";
import useBatchFilters from "@/modules/manager/hooks/useBatchFilters";
import useBatchDictionaries from "@/modules/manager/hooks/useBatchDictionaries";
import {
  indexArtistFacet,
  rowArtistResolvers,
  termFieldFacet,
} from "@/modules/manager/utils/batch_edit/tagFacetConfig";
import { getBatchGroupOptions } from "@/modules/manager/utils/batch_edit/batchGroupOptions";
const StyledPaper = styled(Paper)(() => ({
  padding: 0,
  borderRadius: 0,
  backgroundColor: "transparent",
  border: "none",
  boxShadow: "none",
  transition: "all 0.3s ease",
  "&:hover": {
    boxShadow: "none",
  }
}));

const AnimatedBox = styled(Box)(() => ({
  "@keyframes fadeIn": {
    from: { opacity: 0, transform: "translateY(20px)" },
    to: { opacity: 1, transform: "translateY(0)" }
  },
  animation: "fadeIn 0.5s ease-out",
}));
import { makeBatchEditColumns } from "@/modules/manager/utils/makeBatchEditColumns";
import { BatchEditToolbar } from "@/modules/manager/components/batch_edit/ManagerBatchEditHeader";
import { BatchArchiveTop } from "@/modules/manager/components/batch_edit/ManagerBatchEditHeader";
import { BatchNotices } from "@/modules/manager/components/batch_edit/ManagerBatchEditHeader";
import { BatchEditCardList } from "@/modules/manager/components/batch_edit/ManagerBatchEditList";
import AppSnackbar from "@/components/alerts/Snackbar";
import AlertInfo from "@/components/alerts/AlertInfo";
import BatchDialog from "@/modules/manager/components/batch_edit/ManagerBatchDialog";
import LoadingLayer from "@/components/animations/LoadingLayer";
import { useDarkMode } from "@/hooks/useDarkMode";
import batch_text_labels from "@/modules/manager/components/labels/manager_batch_text_labels";
import {
  getBatchSortOptions,
  sortRowsBySpec,
} from "@/modules/manager/utils/batch_edit/batchSortOptions";
import { saveBatchChanges } from "@/modules/manager/utils/batch_edit/saveBatchChanges";
import {
  checkForChanges,
  hasNewRowsInData,
  calculateChanges,
  filterBySearchTerm,
  exportToCSV,
  toDisplayText,
  collectPendingChanges,
  changedKeysOf,
} from "@/modules/manager/utils/batchEditCommonUtils";

/**
 * BatchEditLayout — the shared shell of every batch-edit page.
 * `config` carries entityName, apiEndpoint, row normalisers, field groups, schema
 * fields, csvHeaders, dialog renderers, titles and defaultFieldGroup;
 * optional `renderList(rows, isCn, labelFontStyle, handlers)` replaces the list area.
 */
export default function BatchEditLayout({
  entityName,
  apiEndpoint,
  normalizeRow,
  getSchemaFields: getSchemaFieldsProp,
  getFieldGroups,
  getFieldTypes,
  alphabetField = "date",
  csvHeaders = [],
  renderDeleteRow,
  titles = { en: "Batch Edit", cn: "批量编辑" },
  renderList,
  // Grouping: by default the batch page mirrors the manager page's own
  // dimension (see utils/batchGroupOptions). Pass `groupOptions` to override.
  groupOptions = null,
  defaultGroup = null,
  // Optional tag -> artist / work / exhibition index (image, video, web).
  filterIndex = null,
}) {
  const getSchemaFields = getSchemaFieldsProp ?? getFieldGroups;

  const [data, setData] = useState([]);
  const [prevData, setPrevData] = useState(data);
  const [originalData, setOriginalData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
  const [selectedRows, setSelectedRows] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [ManagerDeleteDialogOpen, setManagerDeleteDialogOpen] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(100);
  const [hasNewRows, setHasNewRows] = useState(false);

  // Bumped after a successful save so the grouped list re-freezes at the
  // freshly loaded data (otherwise rows keep the pre-save group structure).
  const [commitSignal, setCommitSignal] = useState(0);

  const { isCn } = useContext(LanguageContext);
  // Leaving with unsaved edits asks first — refresh/close AND internal links.
  useEffect(() => {
    if (!hasChanges && !hasNewRows) return undefined;
    const warn = (event) => { event.preventDefault(); event.returnValue = ""; };
    const ask = isCn ? "有未保存的改动，确定离开？" : "Unsaved changes — leave anyway?";
    const click = (event) => {
      const link = event.target.closest?.('a[href^="/"]');
      if (!link || link.target === "_blank" || event.metaKey || event.ctrlKey) return;
      if (!window.confirm(ask)) { event.preventDefault(); event.stopPropagation(); }
    };
    window.addEventListener("beforeunload", warn); document.addEventListener("click", click, true);
    return () => { window.removeEventListener("beforeunload", warn); document.removeEventListener("click", click, true); };
  }, [hasChanges, hasNewRows, isCn]);
  // Batch-edit pages run 2px tighter than the rest of the app. `labelFontStyle`
  // is spread (often *after* local sizes) across the whole page — the list
  // renderers, the grouped list and the cards — so trimming it here keeps the
  // whole batch UI consistently 2px smaller without touching global fonts.
  const { style: rawFontStyle } = useFont();
  const labelFontStyle = useMemo(() => {
    if (!rawFontStyle) return rawFontStyle;
    const size = parseFloat(rawFontStyle.fontSize);
    const next = { ...rawFontStyle };
    if (Number.isFinite(size)) next.fontSize = `${Math.max(9, size - 2)}px`;
    const lineHeight = parseFloat(rawFontStyle.lineHeight);
    if (Number.isFinite(lineHeight))
      next.lineHeight = `${Math.max(10, lineHeight - 2)}px`;
    return next;
  }, [rawFontStyle]);
  const isDark = useDarkMode();

  // Grouping dimension (mirrors the manager page); artists decide the "Artist" option.
  // "Li Ming" and "李明" are one artist (hooks/useArtistPairIndex); counting the
  // raw strings would think this is a two-artist site and keep the dimension.
  // Image / video / web ship their own tag index, so only the term dictionary
  // applies there; every other page also pairs EN/CN artist names.
  const { artistIndex, termIndex } = useBatchDictionaries(entityName, {
    artistPairing: !groupOptions,
  });
  const artistKeyOf = useCallback((row) => {
    const name = String(row?.artist || "").trim();
    if (!name) return "";
    return artistIndex?.keyOf?.(name) || name;
  }, [artistIndex]);
  const artistCount = useMemo(
    () => new Set(data.map(artistKeyOf).filter(Boolean)).size,
    [data, artistKeyOf]
  );
  const resolvedGroupOptions = useMemo(
    () =>
      groupOptions ||
      getBatchGroupOptions(
        entityName,
        isCn,
        {
          ...(artistIndex ? { artist: indexArtistFacet(rowArtistResolvers(artistIndex, isCn), isCn) } : {}),
          ...(termIndex ? { type: termFieldFacet("type", termIndex, isCn) } : {}),
        },
        { distinctArtists: artistCount }
      ),
    [groupOptions, entityName, isCn, artistCount, artistIndex, termIndex]
  );
  const [groupBy, setGroupBy] = useState(defaultGroup || resolvedGroupOptions?.[0]?.value || null);

  // -- filters ---------------------------------------------------------------
  // Which facets exist comes from the collection; which are ON comes from the
  // app type (an Artist Website starts with the artist facet OFF) plus the
  // editor saved choice, so the toolbar never grows filters nobody wants.
  const filterSpecs = useMemo(
    () => getBatchFilterSpecs(entityName, isCn, { rows: data, index: filterIndex, artistIndex, termIndex }),
    [entityName, isCn, data, filterIndex, artistIndex, termIndex]
  );
  const filterState = useBatchFilters(entityName, filterSpecs);
  const activeGroupOption =
    resolvedGroupOptions.find((o) => o.value === groupBy) ||
    resolvedGroupOptions[0] ||
    null;

  // ── Order by (same quiet dropdown as the manager pages) ──────────────────
  const sortOptions = useMemo(
    () => getBatchSortOptions(entityName, isCn, { alphabetField }),
    [entityName, isCn, alphabetField]
  );
  const [sortValue, setSortValue] = useState(null);
  const activeSort =
    sortOptions.find((o) => o.value === sortValue) || sortOptions[0] || null;


  const getLabel = useCallback((key) => getSystemLabel(key, isCn), [isCn]);
  const t = isCn ? batch_text_labels.CN : batch_text_labels.EN;

  // Recompute hasNewRows whenever data changes (adjust during render).
  if (prevData !== data) {
    setPrevData(data);
    setHasNewRows(hasNewRowsInData(data));
  }

  const getSelectedRowsData = () => data.filter((row) => selectedRows.includes(row.id));

  // ── fetch ─────────────────────────────────────────────────────────────────
  const fetchData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await fetch(apiEndpoint, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });
      if (response.status === 401 || response.status === 403) {
        setError("login_required"); setData([]); return;
      }
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        setError(errorData.message || `Server error: ${response.status}`);
        setData([]); return;
      }
      const result = await response.json();
      const dataArray = result.data || result;
      if (!Array.isArray(dataArray)) {
        setError(isCn ? "收到的数据格式无效" : "Invalid data format received"); setData([]); return;
      }
      const normalizedData = dataArray.map(normalizeRow);
      setData(normalizedData);
      setOriginalData(JSON.parse(JSON.stringify(normalizedData)));
      setHasNewRows(false);
    } catch (err) {
      console.error("Fetch error:", err);
      setError(err.message || (isCn ? "数据加载失败" : "Failed to load data"));
      setData([]);
    } finally {
      setIsLoading(false);
    }
  };


  // ── sort ──────────────────────────────────────────────────────────────────
  // Sorting is locked while edits are pending so rows don't jump mid-edit.

  // ── columns ───────────────────────────────────────────────────────────────
  const allColumns = useMemo(() => {
    if (typeof getSchemaFields !== "function" || typeof getFieldTypes !== "function") return [];
    const { arrayFields, multilineFields } = getFieldTypes();
    const ctx = { labelFontStyle, isCn, t, arrayFields, multilineFields };
    return makeBatchEditColumns({ schemaFields: getSchemaFields(), getLabel }).map((col) =>
      buildBatchColumn(col, ctx)
    );
  }, [getSchemaFields, getFieldTypes, labelFontStyle, isCn, t, getLabel]);

  // ── derived data ──────────────────────────────────────────────────────────
  const sortedData = useMemo(() => {
    if (hasChanges || hasNewRows) {
      // Keep freshly added rows on top while editing so they stay reachable.
      const newRows = data.filter(
        (item) => item.isNew && (!item._id || item.id?.startsWith("temp"))
      );
      const existingRows = data.filter(
        (item) => !(item.isNew && (!item._id || item.id?.startsWith("temp")))
      );
      return [...newRows, ...existingRows];
    }
    return data;
  }, [data, hasChanges, hasNewRows]);

  const processedData = useMemo(() => {
    const searched = filterBySearchTerm(sortedData, searchTerm);
    const result = applyBatchFilters(searched, filterState.activeSpecs, filterState.values);
    if (hasChanges || hasNewRows || !activeSort) return result;
    return sortRowsBySpec(result, activeSort);
  }, [sortedData, searchTerm, hasChanges, hasNewRows, activeSort, filterState.activeSpecs, filterState.values]);

  const paginatedData = processedData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  // ── cell update ───────────────────────────────────────────────────────────
  const handleCellUpdate = useCallback((rowId, field, value) => {
    setHasChanges(true);
    setData((prev) => prev.map((row) => (row.id === rowId ? { ...row, [field]: value } : row)));
  }, []);

  // Load once on mount; fetchData is intentionally not a dependency.
  // eslint-disable-next-line react-hooks/exhaustive-deps, react-hooks/set-state-in-effect -- fetch once on mount
  useEffect(() => { fetchData(); }, []);

  // ── delete rows from renderList ───────────────────────────────────────────
  const handleDeleteRowsFromList = useCallback((rowIds) => {
    if (!rowIds || rowIds.length === 0) return;
    const tempIds = rowIds.filter((id) => {
      const row = data.find((r) => r.id === id);
      return row && (row.isNew || !row._id || row._id.startsWith("temp_"));
    });
    const persistedIds = rowIds.filter((id) => !tempIds.includes(id));
    if (tempIds.length > 0) {
      setData((prev) => {
        const updated = prev.filter((r) => !tempIds.includes(r.id));
        setHasNewRows(hasNewRowsInData(updated));
        setHasChanges(checkForChanges(updated, originalData));
        return updated;
      });
    }
    if (persistedIds.length > 0) {
      setSelectedRows(persistedIds);
      setManagerDeleteDialogOpen(true);
    }
  }, [data, originalData]);

  // ── save ──────────────────────────────────────────────────────────────────
  const handleSaveClick = () => setSaveDialogOpen(true);

  const handleSave = async () => {
    try {
      setIsSaving(true);
      setSaveDialogOpen(false);
      const { created, updated } = collectPendingChanges(data, originalData);
      const result = await saveBatchChanges({
        apiEndpoint,
        created,
        updated,
        labelOf: (item) => toDisplayText(item.title || item.name),
      });
      await fetchData();

      if (result.failures.length > 0) {
        const first = result.failures[0];
        const more = result.failures.length > 1 ? ` +${result.failures.length - 1}` : "";
        setSnackbar({ open: true, message: `${t.SAVE_FAILED || "Save failed"}: ${first.label} — ${first.error}${more}`, severity: "error" });
        return; // keep pending flags so the user can retry
      }

      setHasChanges(false); setHasNewRows(false); setSelectedRows([]);
      setCommitSignal((n) => n + 1);
      const summary = [result.created && `${result.created} new`, result.updated && `${result.updated} updated`].filter(Boolean).join(", ");
      setSnackbar({ open: true, message: summary ? `${t.SAVE_SUCCESS || "Saved"}: ${summary}` : (t.SAVE_SUCCESS || "Saved"), severity: "success" });
    } catch (err) {
      console.error("Save error:", err);
      setSnackbar({ open: true, message: err.message || getLabel("saveFailed") || t.SAVE_FAILED, severity: "error" });
    } finally {
      setIsSaving(false);
    }
  };

  // ── add row ───────────────────────────────────────────────────────────────
  const handleAddRow = () => {
    // Single-artist site: inherit artist/language so a new row doesn't read
    // "Unknown Artist".
    const sample = data.find((r) => toDisplayText(r.artist)) || {};
    const newRow = normalizeRow({
      id: `temp_${Date.now()}_${Math.random()}`, isNew: true,
      artist: sample.artist || "", language: sample.language || "EN",
    });
    setData((prev) => [newRow, ...prev]);
    setHasChanges(true); setHasNewRows(true); setPage(0);
  };

  // ── delete ────────────────────────────────────────────────────────────────
  const handleDeleteSelectedClick = () => { if (selectedRows.length === 0) return; setManagerDeleteDialogOpen(true); };

  const handleDeleteConfirm = async () => {
    try {
      setManagerDeleteDialogOpen(false); setIsSaving(true);
      const itemsToDelete = data.filter((row) => selectedRows.includes(row.id));
      let deletedCount = 0;
      for (const item of itemsToDelete) {
        if (!item._id || item._id.startsWith("temp_")) { deletedCount++; continue; }
        const response = await fetch(`${apiEndpoint}/${item._id}`, { method: "DELETE" });
        if (!response.ok) throw new Error(`Failed to delete item ${item._id}: ${await response.text()}`);
        deletedCount++;
      }
      const updatedData = data.filter((row) => !selectedRows.includes(row.id));
      const updatedOriginal = originalData.filter((row) => !selectedRows.includes(row.id));
      setData(updatedData); setOriginalData(updatedOriginal); setSelectedRows([]);
      setHasNewRows(hasNewRowsInData(updatedData));
      setHasChanges(checkForChanges(updatedData, updatedOriginal));
      setCommitSignal((n) => n + 1);
      setSnackbar({ open: true, message: t.DELETE_SUCCESS_TEMPLATE(deletedCount), severity: "success" });
    } catch (err) {
      console.error("Delete error:", err);
      setSnackbar({ open: true, message: err.message || t.DELETE_FAILED, severity: "error" });
    } finally {
      setIsSaving(false);
    }
  };

  // ── row selection ─────────────────────────────────────────────────────────
  const handleSelectRow = (rowId) => {
    setSelectedRows((prev) => prev.includes(rowId) ? prev.filter((id) => id !== rowId) : [...prev, rowId]);
  };
  const handleSelectAll = () => {
    if (selectedRows.length === paginatedData.length) setSelectedRows([]);
    else setSelectedRows(paginatedData.map((row) => row.id));
  };

  // ── CSV export ────────────────────────────────────────────────────────────
  const downloadCSV = () => {
    exportToCSV(processedData, csvHeaders, `${entityName}_export_${new Date().toISOString().split("T")[0]}.csv`);
  };

  // ── early returns ─────────────────────────────────────────────────────────
  if (isLoading) return <LoadingLayer isLoading={isLoading} />;
  if (error === "login_required") {
    return <AlertInfo message={getSystemLabel("loginRequired", isCn) || t.LOGIN_REQUIRED} subMessage={getSystemLabel("loginPrompt", isCn) || ""} isCn={isCn} />;
  }
  if (error && error !== "login_required") {
    return <AlertInfo message={getSystemLabel("saveFailed", isCn) || t.ERROR_LOADING} subMessage={error} isCn={isCn} />;
  }

  const selectedRowsData = getSelectedRowsData();
  const { newCount, modifiedCount } = calculateChanges(data, originalData);

  // ── render ────────────────────────────────────────────────────────────────
  return (
    <AnimatedBox>
      <Container maxWidth={false} sx={{ px: 3, py: 4 }}>
        <StyledPaper elevation={0}>
          <Stack spacing={2} sx={{ minHeight: 500 }}>

            <BatchArchiveTop
              title={isCn ? titles.cn : titles.en}
              isCn={isCn}
              rows={processedData}
              total={data.length}
              sortLabel={activeSort?.label}
              groupLabel={groupBy ? (resolvedGroupOptions.find((o) => o.value === groupBy)?.label?.[isCn ? "cn" : "en"] || groupBy) : null}
              onPickYear={() => { if (groupBy !== "year") setGroupBy("year"); }}
              actionProps={{ onSave: handleSaveClick, onAdd: handleAddRow, onDelete: handleDeleteSelectedClick, onDownloadCSV: downloadCSV,
                hasChanges: hasChanges || hasNewRows, isSaving, selectedRows, processedData, getLabel, isCn, labelFontStyle }}
            />

            <BatchEditToolbar
              hideChrome
              title={isCn ? titles.cn : titles.en}
              isCn={isCn}
              labelFontStyle={labelFontStyle}
              hasChanges={hasChanges || hasNewRows}
              isSaving={isSaving}
              selectedRows={selectedRows}
              onSave={handleSaveClick}
              onAdd={handleAddRow}
              onDelete={handleDeleteSelectedClick}
              onExport={downloadCSV}
              processedData={processedData}
              getLabel={getLabel}
              sortOptions={sortOptions}
              activeSort={activeSort}
              onSortChange={(next) => {
                if (hasChanges || hasNewRows) {
                  setSnackbar({ open: true, message: t.SAVE_CHANGES_BEFORE_SORT, severity: "warning" });
                  return;
                }
                setSortValue(next);
                setPage(0);
              }}
              groupOptions={resolvedGroupOptions}
              groupBy={groupBy}
              onGroupChange={setGroupBy}
              filters={
                <BatchFilterBar
                  specs={filterSpecs} enabledKeys={filterState.enabledKeys} values={filterState.values}
                  onValueChange={filterState.setValue} onToggleKey={filterState.toggleKey} onClear={filterState.clear}
                  shown={processedData.length} total={data.length} isCn={isCn} labelFontStyle={labelFontStyle}
                />
              }
              searchTerm={searchTerm}
              onSearchChange={(next) => { setSearchTerm(next); setPage(0); }}
              searchPlaceholder={isCn ? "搜索…" : "Search…"}
            />

            <BatchNotices
              error={error}
              onDismissError={() => setError(null)}
              dataLength={data.length}
              processedLength={processedData.length}
              hasNewRows={hasNewRows}
              isCn={isCn}
              t={t}
              labelFontStyle={labelFontStyle}
              onClearFilters={filterState.clear}
            />

            {/* ── List area ── */}
            {data.length > 0 && processedData.length === 0 && !hasNewRows && (
              <Alert severity="info" sx={{ borderRadius: 0, "& .MuiAlert-message": labelFontStyle }}>
                {isCn
                  ? `没有记录符合当前筛选（共 ${data.length} 条）。`
                  : `No rows match the current filters (${data.length} total).`}{" "}
                <Box
                  component="span"
                  onClick={filterState.clear}
                  sx={{ cursor: "pointer", textDecoration: "underline" }}
                >
                  {isCn ? "清除筛选" : "Clear filters"}
                </Box>
              </Alert>
            )}

            {renderList ? (
              renderList(processedData, isCn, labelFontStyle, {
                onCellUpdate: handleCellUpdate,
                onDeleteRows: handleDeleteRowsFromList,
                selectedRows,
                onSelectRow: handleSelectRow,
                onSelectAll: handleSelectAll,
                columns: allColumns,
                getLabel,
                // Grouping (same shape as the manager's group config)
                groupConfig: activeGroupOption?.config || null,
                groupBy,
                setGroupBy,
                groupOptions: resolvedGroupOptions,
                // Toolbar state owned by the layout
                search: searchTerm,
                sortSpec: activeSort ? { field: activeSort.field, dir: activeSort.dir } : null,
                commitSignal,
              })
            ) : (
              <BatchEditCardList
                columns={allColumns}
                data={paginatedData}
                loading={isLoading}
                error={error}
                page={page}
                rowsPerPage={rowsPerPage}
                count={processedData.length}
                onPageChange={(e, newPage) => setPage(newPage)}
                onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
                selectedRows={selectedRows}
                onSelectRow={handleSelectRow}
                onSelectAll={handleSelectAll}
                onCellUpdate={handleCellUpdate}
                getLabel={getLabel}
                labelFontStyle={labelFontStyle}
                searchTerm={searchTerm}
                sortingDisabled={hasChanges || hasNewRows}
                emptyMessage={t.EMPTY_TABLE_MESSAGE}
              />
            )}


            {/* Delete Confirmation Dialog */}
            <BatchDialog
              open={ManagerDeleteDialogOpen}
              onClose={() => setManagerDeleteDialogOpen(false)}
              onConfirm={handleDeleteConfirm}
              title={getLabel("confirmDelete") || t.CONFIRM_DELETE_TITLE}
              content={getLabel("confirmDeleteMessage") || t.CONFIRM_DELETE_MESSAGE}
              confirmLabel={getLabel("delete") || t.DELETE_BUTTON}
              cancelLabel={getLabel("cancel") || t.CANCEL_BUTTON}
              type="delete"
              rowsData={selectedRowsData}
              getLabel={getLabel}
              listLabel={t.SELECTED_RECORDS}
              labelFontStyle={labelFontStyle}
              renderRow={renderDeleteRow}
            />

            {/* Save Confirmation Dialog */}
            <BatchDialog
              open={saveDialogOpen}
              onClose={() => setSaveDialogOpen(false)}
              onConfirm={handleSave}
              title={getLabel("confirmSave") || t.CONFIRM_SAVE_TITLE}
              content={
                <span style={{ display: "block", marginBottom: 8, color: isDark ? "var(--color-bg)" : "var(--color-fg)", fontWeight: 500 }}>
                  {t.CONFIRM_SAVE_MESSAGE(newCount, modifiedCount)}
                </span>
              }
              confirmLabel={getLabel("confirm") || t.CONFIRM_BUTTON}
              cancelLabel={getLabel("cancel") || t.CANCEL_BUTTON}
              icon={<WarningIcon sx={{ color: "var(--fg-55)" }} />}
              rowsData={(() => {
                const SKIP = new Set(["id", "_id", "isNew", "_modified", "updatedAt", "createdAt"]);
                return data.map((item) => {
                  if (item.isNew && (!item._id || item._id.startsWith("temp_"))) {
                    const filledKeys = Object.keys(item).filter(
                      (k) => !SKIP.has(k) && item[k] !== null && item[k] !== undefined && String(item[k]).trim() !== ""
                    );
                    return { item, original: null, changedKeys: filledKeys };
                  }
                  const original = originalData.find((o) => o._id === item._id);
                  if (!original) return null;
                  const changedKeys = changedKeysOf(item, original).filter((k) => !SKIP.has(k));
                  if (changedKeys.length === 0) return null;
                  return { item, original, changedKeys };
                }).filter(Boolean);
              })()}
              getLabel={getLabel}
              listLabel={t.SELECTED_RECORDS}
              labelFontStyle={labelFontStyle}
              renderRow={(entry, index, allEntries) => {
                if (!entry) return null;
                const { item, original, changedKeys } = entry;
                const isNew = !original;
                const rowLabel =
                  toDisplayText(item.tag_cn) || toDisplayText(item.tag_en) ||
                  toDisplayText(item.title_cn) || toDisplayText(item.title_en) ||
                  toDisplayText(item.name_cn) || toDisplayText(item.name_en) ||
                  toDisplayText(item.title) || toDisplayText(item.name) ||
                  toDisplayText(item.caption_cn) || toDisplayText(item.caption_en) ||
                  toDisplayText(item.caption) || toDisplayText(item.artist) ||
                  `#${index + 1}`;
                return (
                  <React.Fragment key={item.id ?? index}>
                    <Box sx={{ py: 1, px: 0 }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600, ...labelFontStyle }}>{rowLabel}</Typography>
                        {isNew && (
                          <Box component="span" sx={{ fontSize: "var(--font-size-3xs)", fontWeight: 700, px: "6px", py: "1px", borderRadius: "10px", bgcolor: "success.light", color: "success.dark" }}>
                            NEW
                          </Box>
                        )}
                      </Box>
                      <Box sx={{ display: "flex", flexDirection: "column", gap: 0.4, pl: 1 }}>
                        {changedKeys
                          .filter((key) => toDisplayText(item[key]) || toDisplayText(original?.[key]))
                          .map((key) => (
                          <Box key={key} sx={{ display: "flex", alignItems: "baseline", gap: 0.75, flexWrap: "wrap" }}>
                            <Typography sx={{ fontSize: "var(--font-size-3xs)", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: "text.disabled", minWidth: 80, flexShrink: 0, ...labelFontStyle }}>
                              {key}
                            </Typography>
                            {!isNew && (
                              <>
                                <Typography sx={{ fontSize: "var(--font-size-2xs)", color: "error.main", textDecoration: "line-through", opacity: 0.7, maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", ...labelFontStyle }}>
                                  {toDisplayText(original[key]) || "—"}
                                </Typography>
                                <Typography sx={{ fontSize: "var(--font-size-3xs)", color: "text.disabled" }}>→</Typography>
                              </>
                            )}
                            <Typography sx={{ fontSize: "var(--font-size-2xs)", color: "success.dark", fontWeight: 500, maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", ...labelFontStyle }}>
                              {toDisplayText(item[key]) || "—"}
                            </Typography>
                          </Box>
                          ))}
                      </Box>
                    </Box>
                    {index < allEntries.length - 1 && <Divider />}
                  </React.Fragment>
                );
              }}
            />

            <AppSnackbar
              open={snackbar.open}
              message={snackbar.message}
              severity={snackbar.severity}
              onClose={() => setSnackbar({ ...snackbar, open: false })}
              sx={labelFontStyle}
              snackbarSx={{ zIndex: 1400 }}
              closeLabel={t.CLOSE_BUTTON}
              anchorOrigin={{ vertical: "top", horizontal: "right" }}
              autoHideDuration={6000}
              alertProps={{ icon: <WarningIcon /> }}
            />
          </Stack>
        </StyledPaper>
      </Container>
    </AnimatedBox>
  );
}