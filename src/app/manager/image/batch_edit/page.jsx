"use client";

import React, { useCallback, useContext, useMemo } from "react";
import { Typography, Divider, Box } from "@mui/material";
import BatchEditLayout  from "@/modules/manager/components/layouts/ManagerBatchEditLayout";
import BatchGroupList from "@/modules/manager/components/batch_edit/ManagerBatchEditList";
import { PAGE_CONFIGS } from "@/modules/manager/config/schemaBatchGroupConfig";
import { normalizeRow } from "@/modules/manager/utils/imageExportUtils";
import {
  getImageFieldGroups,
  getImageSchemaFields,
  getImageFieldTypes,
} from "@/modules/manager/utils/imageBatchEditUtils";
import batch_text_labels from "@/modules/manager/components/labels/manager_batch_text_labels";
import useData from "@/hooks/useData";
import { LanguageContext } from "@/components/contexts/LanguageContext";
import { getBatchGroupOptions } from "@/modules/manager/utils/batch_edit/batchGroupOptions";
import { buildImageSourceIndex } from "@/modules/site/pages/images/hooks/useImageSourceIndex";
import {
  indexArtistFacet,
  indexRelatedFacet,
} from "@/modules/manager/utils/batch_edit/tagFacetConfig";
import { makeTagResolvers } from "@/modules/manager/hooks/useBatchTagIndex";

// ── Change this one line to switch group-by field ──────────────────────────
const ACTIVE_CONFIG = PAGE_CONFIGS.image;   // groups by tag_en / tag_cn
// ──────────────────────────────────────────────────────────────────────────

export default function ImageBatchEditPage() {
  const { isCn } = useContext(LanguageContext);

  // Same data the image manager uses, so the batch page can group by ARTIST
  // exactly like the manager does (image tag → artwork/exhibition → artist).
  const { data: rawArtworks = [] } = useData("/api/artwork");
  const { data: rawImages = [] } = useData("/api/image");
  // Shows are what most image tags name, so they must be in the index too.
  const { data: rawExhibitions = [] } = useData("/api/exhibition");
  const sourceIndex = useMemo(
    () =>
      buildImageSourceIndex({
        artworks: Array.isArray(rawArtworks) ? rawArtworks : [],
        images: Array.isArray(rawImages) ? rawImages : [],
        exhibitions: Array.isArray(rawExhibitions) ? rawExhibitions : [],
      }),
    [rawArtworks, rawImages, rawExhibitions]
  );

  // Tag -> work / exhibition -> artist. One resolver set feeds the filter bar
  // and the Group selector, so both agree on what an image belongs to.
  const resolvers = useMemo(() => makeTagResolvers(sourceIndex, isCn), [sourceIndex, isCn]);
  const groupOptions = useMemo(
    () =>
      getBatchGroupOptions("image", isCn, {
        artist: indexArtistFacet(resolvers, isCn),
        related: indexRelatedFacet(resolvers, isCn),
      }),
    [resolvers, isCn]
  );

  const csvHeaders = [
    "img_url",
    "tag_en",    "tag_cn",
    "type",
    "caption_en","caption_cn",
    "mark",      "tag_source",
    "order.artist_page_order", "order.exhibition_page_order",
    "order.art_fair_page_order", "order.rolling_img_order", "order.artist_detail_rolling_img_order",
  ];

  const renderDeleteRow = useCallback(
    (row, index, selectedRowsData, labelFontStyle, getLabel, isCn) => {
      const t   = isCn ? batch_text_labels.CN : batch_text_labels.EN;
      const tag = row.tag_cn || row.tag_en || t.UNTITLED || "Untitled";
      return (
        <React.Fragment key={row.id ?? index}>
          <Box sx={{ py: 0.75, px: 0 }}>
            <Typography variant="body2" sx={{ fontWeight: 500, ...labelFontStyle }}>
              {tag}
            </Typography>
            <Typography variant="caption" sx={{ color: "text.secondary", ...labelFontStyle }}>
              {[row.type, row.caption_cn || row.caption_en].filter(Boolean).join(" · ")}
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
      entityName="image"
      apiEndpoint="/api/image"
      normalizeRow={normalizeRow}
      getFieldGroups={getImageFieldGroups}
      getSchemaFields={getImageSchemaFields}
      getFieldTypes={getImageFieldTypes}
      alphabetField="tag_en"
      csvHeaders={csvHeaders}
      renderDeleteRow={renderDeleteRow}
      renderList={renderList}
      titles={{ en: "Image Batch Edit", cn: "图片批量编辑" }}
      groupOptions={groupOptions}
      defaultGroup="tag"
      filterIndex={sourceIndex}
      defaultFieldGroup="core"
    />
  );
}