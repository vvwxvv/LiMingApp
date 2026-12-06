"use client";

/**
 * QuickEditFields — the field list inside the quick editor.
 *
 * WHY  An artist should not meet ten empty boxes at once. The four fields that
 *      decide whether a record is publishable (artist, title, type, year) are
 *      shown first; everything else waits behind "More fields". A thin line
 *      says how much of the essential set is filled, so the form reads as
 *      "almost done" instead of "endless".
 *
 * EDIT  ESSENTIAL_COUNT only; the order comes from the collection's own
 *       cardView.fields, so no per-collection list lives here.
 */

import React, { useState } from "react";
import { Box, Typography } from "@mui/material";
import EditableCell from "@/modules/manager/components/batch_edit/ManagerBatchEditCell";

const ESSENTIAL_COUNT = 4;

const labelOf = (field, isCn) => {
  const raw = field?.label;
  if (raw && typeof raw === "object") return isCn ? raw.cn || raw.en : raw.en || raw.cn;
  return raw || field?.key || "";
};

const filled = (v) => v !== undefined && v !== null && String(v).trim() !== "";

export default function QuickEditFields({ fields, item, pending, baseline, stage, isCn, fontStyle }) {
  const [showAll, setShowAll] = useState(false);

  const essential = fields.slice(0, ESSENTIAL_COUNT);
  const extra = fields.slice(ESSENTIAL_COUNT);
  const valueOf = (key) => (key in pending ? pending[key] : key in baseline ? baseline[key] : item?.[key]);
  const essentialFilled = essential.filter((f) => filled(valueOf(f.key))).length;

  const row = (field) => {
    const original = field.key in baseline ? baseline[field.key] : item?.[field.key];
    const current = valueOf(field.key);
    const dirty = String(current ?? "") !== String(original ?? "");
    return (
      <Box
        key={field.key}
        sx={{
          display: "flex",
          alignItems: "baseline",
          gap: 1.5,
          px: 1,
          py: 0.4,
          mx: -1,
          transition: "background-color .15s ease",
          "&:hover": { backgroundColor: "action.hover" },
        }}
      >
        <Typography
          sx={{
            fontSize: "var(--font-size-3xs)", letterSpacing: "0.12em", textTransform: "uppercase",
            color: dirty ? "text.primary" : "text.disabled", minWidth: 92, flexShrink: 0,
          }}
        >
          {labelOf(field, isCn)}{dirty ? " *" : ""}
        </Typography>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <EditableCell
            value={current ?? ""}
            onSave={(next) => stage(field.key, next)}
            type={field.type}
            options={field.options}
            fieldType={field.fieldType}
            labelFontStyle={fontStyle}
            isCn={isCn}
            column={{ field: field.key, type: field.type, options: field.options, fieldType: field.fieldType }}
            renderDisplay={(shown) => {
              const val = shown !== undefined ? shown : current;
              if (filled(val)) return <span style={{ ...fontStyle, fontWeight: dirty ? 600 : 400 }}>{String(val)}</span>;
              return (
                <span style={{ ...fontStyle, color: "var(--fg-45)", fontStyle: "italic" }}>
                  {isCn ? "点击添加" : "Click to add"}
                </span>
              );
            }}
          />
        </Box>
      </Box>
    );
  };

  return (
    <>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}>
        <Box sx={{ position: "relative", flex: 1, height: 1, background: "divider" }}>
          <Box sx={{
            position: "absolute", inset: 0, width: `${(essentialFilled / Math.max(1, essential.length)) * 100}%`,
            background: "text.primary", transition: "width .3s ease",
          }} />
        </Box>
        <Typography sx={{ fontSize: "var(--font-size-3xs)", letterSpacing: "0.14em", textTransform: "uppercase", color: "text.disabled", whiteSpace: "nowrap" }}>
          {essentialFilled}/{essential.length} {isCn ? "必填已完成" : "essentials"}
        </Typography>
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}>
        {essential.map(row)}
      </Box>

      {extra.length > 0 && (
        <>
          <Typography
            component="button"
            type="button"
            onClick={() => setShowAll((v) => !v)}
            sx={{
              mt: 1.5, fontSize: "var(--font-size-2xs)", letterSpacing: "0.12em", textTransform: "uppercase",
              background: "none", border: 0, cursor: "pointer", color: "text.disabled",
              px: 1, py: 0.5, mx: -1,
              "&:hover": { color: "text.primary", backgroundColor: "action.hover" },
            }}
          >
            {showAll ? (isCn ? "收起附加信息" : "Hide extra fields") : `${isCn ? "更多信息" : "More fields"} (${extra.length})`}
          </Typography>
          {showAll && (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25, mt: 1.25 }}>
              {extra.map(row)}
            </Box>
          )}
        </>
      )}
    </>
  );
}

