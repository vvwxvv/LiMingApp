"use client";

import React, { useCallback } from "react";
import { Typography, Divider, Box } from "@mui/material";
import BatchEditLayout from "@/modules/manager/components/layouts/ManagerBatchEditLayout";
import BatchGroupList  from "@/modules/manager/components/batch_edit/ManagerBatchEditList";
import { PAGE_CONFIGS } from "@/modules/manager/config/schemaBatchGroupConfig";
import { normalizeAboutRow } from "@/modules/manager/utils/aboutExportUtils";
import {
  getAboutFieldGroups,
  getAboutSchemaFields,
  getAboutFieldTypes,
} from "@/modules/manager/utils/aboutBatchEditUtils";
import batch_text_labels from "@/modules/manager/components/labels/manager_batch_text_labels";

// ── Swap to a different PAGE_CONFIGS entry if grouping changes ─────────────
const ACTIVE_CONFIG = PAGE_CONFIGS.about;
// ──────────────────────────────────────────────────────────────────────────

const CSV_HEADERS = [
  "artist",
  "portrait_image_url",
  "caption",
  "introduction",
  "language",
  "order",
  "mark",
];

export default function AboutBatchEditPage() {
  const renderDeleteRow = useCallback(
    (row, index, selectedRowsData, labelFontStyle, getLabel, isCn) => {
      const t       = isCn ? batch_text_labels.CN : batch_text_labels.EN;
      const artist  = row.artist || t.UNTITLED    || "Untitled";
      const caption = row.caption || t.NO_VALUE   || "—";
      return (
        <React.Fragment key={row.id ?? index}>
          <Box sx={{ py: 0.75, px: 0 }}>
            <Typography variant="body2" sx={{ fontWeight: 500, ...labelFontStyle }}>
              {artist}
              {row.isNew && (
                <Box component="span" sx={{ color: "var(--color-success)", ml: 1, fontSize: "0.8em" }}>
                  {t.NEW_TAG}
                </Box>
              )}
            </Typography>
            <Typography variant="caption" sx={{ color: "text.secondary", ...labelFontStyle }}>
              {caption}
            </Typography>
          </Box>
          {index < selectedRowsData.length - 1 && <Divider />}
        </React.Fragment>
      );
    },
    []
  );

  const renderList = useCallback(
    (rows, isCn, labelFontStyle, extra = {}) => (
      <BatchGroupList
        {...extra}
        config={extra.groupConfig || ACTIVE_CONFIG}
        rows={rows}
        isCn={isCn}
        labelFontStyle={labelFontStyle}
        columns={extra.columns || []}
        selectedRows={extra.selectedRows || []}
        onSelectRow={extra.onSelectRow}
        onSelectAll={extra.onSelectAll}
        onCellUpdate={extra.onCellUpdate}
        getLabel={extra.getLabel}
      />
    ),
    []
  );

  return (
    <BatchEditLayout
      entityName="about"
      apiEndpoint="/api/about"
      normalizeRow={normalizeAboutRow}
      getFieldGroups={getAboutFieldGroups}
      getSchemaFields={getAboutSchemaFields}
      getFieldTypes={getAboutFieldTypes}
      alphabetField="artist"
      csvHeaders={CSV_HEADERS}
      renderDeleteRow={renderDeleteRow}
      renderList={renderList}
      titles={{ en: "About Batch Edit", cn: "关于批量编辑" }}
      defaultFieldGroup="core"
    />
  );
}
