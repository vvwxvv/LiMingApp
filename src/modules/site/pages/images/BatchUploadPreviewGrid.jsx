"use client";

/**
 * BatchUploadPreviewGrid — the thumbnail strip of the batch uploader.
 *
 * Split out of BatchImageUploadPageComponent so the page keeps the state
 * machine and this keeps the pixels; both stay under the 300-line gate.
 */

import React from "react";
import { Box, Typography } from "@mui/material";
import { formatBytes } from "@/utils/imageUploadRules";

export default function BatchUploadPreviewGrid({ files, busy, onRemove, t }) {
  const statusLabel = (s) =>
    s === "done" ? t("Uploaded", "已上传")
      : s === "uploading" ? t("Uploading…", "上传中…")
        : s === "error" ? t("Failed", "失败")
          : t("Ready", "待上传");

  return (
    <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 1.5 }}>
      {files.map((f) => (
        <Box key={f.id} sx={{ border: "1px solid", borderColor: f.status === "error" ? "error.main" : "divider", p: 1 }}>
          <Box sx={{ position: "relative", aspectRatio: "1 / 1", backgroundColor: "action.hover", overflow: "hidden" }}>
            {f.url ? (
               
              <img src={f.url} alt={f.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <Box sx={{ display: "grid", placeItems: "center", height: "100%", fontSize: "var(--font-size-2xs)", color: "text.disabled" }}>
                {t("invalid", "无效")}
              </Box>
            )}
            {!busy && (
              <Box component="button" type="button" onClick={() => onRemove(f.id)}
                sx={{ position: "absolute", top: 2, right: 2, border: 0, background: "var(--fg-55)", color: "var(--color-bg)", fontSize: "var(--font-size-2xs)", px: 0.6, py: 0.2, cursor: "pointer" }}>
                ×
              </Box>
            )}
          </Box>
          <Typography sx={{ fontSize: "var(--font-size-2xs)", mt: 0.5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }} title={f.name}>
            {f.name}
          </Typography>
          <Typography sx={{ fontSize: "var(--font-size-2xs)", color: f.status === "error" ? "error.main" : "text.disabled" }}>
            {formatBytes(f.size)} · {statusLabel(f.status)}
          </Typography>
          {f.error && <Typography sx={{ fontSize: "var(--font-size-2xs)", color: "error.main", lineHeight: 1.3 }}>{f.error}</Typography>}
        </Box>
      ))}
    </Box>
  );
}

