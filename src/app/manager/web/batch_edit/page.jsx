"use client";

import React, { useCallback, useContext, useMemo } from "react";
import { Typography, Divider, Box } from "@mui/material";
import BatchEditLayout from "@/modules/manager/components/layouts/ManagerBatchEditLayout";
import BatchGroupList  from "@/modules/manager/components/batch_edit/ManagerBatchEditList";
import { PAGE_CONFIGS } from "@/modules/manager/config/schemaBatchGroupConfig";
import batch_text_labels from "@/modules/manager/components/labels/manager_batch_text_labels";
import { LanguageContext } from "@/components/contexts/LanguageContext";
import { getBatchGroupOptions } from "@/modules/manager/utils/batch_edit/batchGroupOptions";
import {
  indexArtistFacet,
  indexRelatedFacet,
} from "@/modules/manager/utils/batch_edit/tagFacetConfig";
import useBatchTagIndex, {
  makeTagResolvers,
} from "@/modules/manager/hooks/useBatchTagIndex";

import {
  normalizeRow,
  getWebSchemaFields,
  getWebFieldGroups,
  getWebFieldTypes,
} from "@/modules/manager/utils/webBatchEditUtils";

const ACTIVE_CONFIG = PAGE_CONFIGS.web || PAGE_CONFIGS.artwork;

export default function WebBatchEditPage() {
  const { isCn } = useContext(LanguageContext);

  // A web row has no artist column: its tag names a work or a show, and
  // the index resolves that to the artist(s). Both the filter bar and the
  // Group selector read from here.
  const tagIndex = useBatchTagIndex();
  const resolvers = useMemo(() => makeTagResolvers(tagIndex, isCn), [tagIndex, isCn]);
  const groupOptions = useMemo(
    () =>
      getBatchGroupOptions("web", isCn, {
        artist: indexArtistFacet(resolvers, isCn),
        related: indexRelatedFacet(resolvers, isCn),
      }),
    [resolvers, isCn]
  );
  const csvHeaders = [
    "artist",
    "title",
    "type",
    "year",
    "caption",
    "introduction",
    "web_url",
    "cover_img_url",
    "order",
    "language",
  ];

  const renderDeleteRow = useCallback(
    (row, index, selectedRowsData, labelFontStyle, getLabel, isCn) => {
      const t      = isCn ? batch_text_labels.CN : batch_text_labels.EN;
      const title  = row.title  || t.UNTITLED       || "Untitled";
      const artist = row.artist || t.UNKNOWN_ARTIST || "Unknown Artist";

      return (
        <React.Fragment key={row.id ?? index}>
          <Box sx={{ py: 0.75, px: 0 }}>
            <Typography
              variant="body2"
              sx={{ fontWeight: 500, ...labelFontStyle }}
            >
              {title}
            </Typography>
            <Typography
              variant="caption"
              sx={{ color: "text.secondary", ...labelFontStyle }}
            >
              {[artist, row.year, row.type].filter(Boolean).join(" · ")}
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
      entityName="web"
      apiEndpoint="/api/web"
      normalizeRow={normalizeRow}
      getSchemaFields={getWebSchemaFields}
      getFieldGroups={getWebFieldGroups}
      getFieldTypes={getWebFieldTypes}
      alphabetField="tag_en"
      csvHeaders={csvHeaders}
      renderDeleteRow={renderDeleteRow}
      renderList={renderList}
      titles={{ en: "Web Batch Edit", cn: "网页批量编辑" }}
      defaultFieldGroup="core"
      groupOptions={groupOptions}
      filterIndex={tagIndex}
    />
  );
}
