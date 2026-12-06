"use client";

/**
 * QuickEditHistory — the persisted change notes for one record.
 *
 * Split out of QuickEditDrawer so the drawer keeps the editing state machine
 * and this keeps the read-only history list (both stay inside the size gate).
 */

import React from "react";
import { Box, Typography } from "@mui/material";

const show = (v) => (v === undefined || v === null || String(v).trim() === "" ? "—" : String(v));

export default function QuickEditHistory({ history = [], error, isCn, receipt = null }) {
  if (!history.length && !receipt) {
    return error ? (
      <Typography sx={{ fontSize: "var(--font-size-2xs)", color: "text.disabled", mt: 1 }}>
        {isCn ? "历史暂不可用" : "history unavailable"}
      </Typography>
    ) : null;
  }

  return (
    <>
    {receipt && (
      <Box sx={{ mt: 2, borderTop: "1px solid", borderColor: "divider", pt: 1.5 }}>
        <Typography sx={{ fontSize: "var(--font-size-3xs)", letterSpacing: "0.18em", textTransform: "uppercase", color: "text.disabled", mb: 0.5 }}>
          {isCn ? "已保存的修改记录" : "Saved change note"}
        </Typography>
        <Typography sx={{ fontSize: "var(--font-size-xs)", color: "text.secondary", mb: 0.75 }}>
          {receipt.at.toLocaleTimeString()} · {receipt.changes.length} {isCn ? "项" : "fields"}
        </Typography>
        {receipt.changes.map((c) => (
          <Typography key={c.key} sx={{ fontSize: "var(--font-size-xs)", color: "text.secondary" }}>
            {c.label}: {show(c.from)} → <strong>{show(c.to)}</strong>
          </Typography>
        ))}
      </Box>
    )}
    <Box sx={{ mt: history.length ? 2 : 0, borderTop: history.length ? "1px solid" : "none", borderColor: "divider", pt: history.length ? 1.5 : 0 }}>
      <Typography sx={{ fontSize: "var(--font-size-3xs)", letterSpacing: "0.18em", textTransform: "uppercase", color: "text.disabled", mb: 0.75 }}>
        {isCn ? "改动历史" : "Change history"}
      </Typography>
      {history.slice(0, 3).map((note, i) => (
        <Box key={(note.at || "") + i} sx={{ mb: 0.75 }}>
          <Typography sx={{ fontSize: "var(--font-size-2xs)", color: "text.disabled" }}>
            {new Date(note.at).toLocaleString()}
          </Typography>
          {(note.fields || []).map((f) => (
            <Typography key={f.field} sx={{ fontSize: "var(--font-size-xs)", color: "text.secondary" }}>
              {f.field}: {show(f.from)} → <strong>{show(f.to)}</strong>
            </Typography>
          ))}
        </Box>
      ))}
    </Box>
    </>
  );
}

