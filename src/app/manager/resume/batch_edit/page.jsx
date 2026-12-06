"use client";

import React, { useCallback } from "react";
import { Typography, Divider, Box } from "@mui/material";
import BatchEditLayout from "@/modules/manager/components/layouts/ManagerBatchEditLayout";
import BatchGroupList from "@/modules/manager/components/batch_edit/ManagerBatchEditList";
import { PAGE_CONFIGS } from "@/modules/manager/config/schemaBatchGroupConfig";
import { normalizeResumeRow } from "@/modules/manager/utils/resumeExportUtils";
import {
  getResumeFieldGroups,
  getResumeSchemaFields,
  getResumeFieldTypes,
} from "@/modules/manager/utils/resumeBatchEditUtils";
import batch_text_labels from "@/modules/manager/components/labels/manager_batch_text_labels";

// ── Swap to a different PAGE_CONFIGS entry if grouping changes ─────────────
const ACTIVE_CONFIG = PAGE_CONFIGS.resume;
// ──────────────────────────────────────────────────────────────────────────

const CSV_HEADERS = [
  "artist",
  "year",
  "start_date",
  "end_date",
  "type",
  "description",
  "introduction",
];

export default function ResumeBatchEditPage() {
  const renderDeleteRow = useCallback(
    (row, index, selectedRowsData, labelFontStyle, getLabel, isCn) => {
      const t      = isCn ? batch_text_labels.CN : batch_text_labels.EN;
      const title  = row.type || row.artist || t.UNTITLED || "Untitled";
      const artist = row.artist || t.NO_VALUE || "—";
      return (
        <React.Fragment key={row.id ?? index}>
          <Box sx={{ py: 0.75, px: 0 }}>
            <Typography variant="body2" sx={{ fontWeight: 500, ...labelFontStyle }}>
              {title}
              {row.isNew && (
                <Box component="span" sx={{ color: "var(--color-success)", ml: 1, fontSize: "0.8em" }}>
                  {t.NEW_TAG}
                </Box>
              )}
            </Typography>
            <Typography variant="caption" sx={{ color: "text.secondary", ...labelFontStyle }}>
              {artist}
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
      entityName="resume"
      apiEndpoint="/api/resume"
      normalizeRow={normalizeResumeRow}
      getFieldGroups={getResumeFieldGroups}
      getSchemaFields={getResumeSchemaFields}
      getFieldTypes={getResumeFieldTypes}
      alphabetField="artist"
      csvHeaders={CSV_HEADERS}
      renderDeleteRow={renderDeleteRow}
      renderList={renderList}
      titles={{ en: "Resume Batch Edit", cn: "履历批量编辑" }}
      defaultFieldGroup="basic"
    />
  );
}
