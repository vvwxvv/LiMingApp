"use client";

import { useCallback, useContext, useEffect, useState } from "react";
import { Box, Typography, Button, LinearProgress, Table, TableBody, TableCell, TableHead, TableRow } from "@mui/material";
import { LanguageContext } from "@/components/contexts/LanguageContext";

const fmtBytes = (n) => {
  if (n == null) return "";
  if (n < 1024) return n + " B";
  if (n < 1024 * 1024) return (n / 1024).toFixed(1) + " KB";
  return (n / (1024 * 1024)).toFixed(2) + " MB";
};
const fmtDate = (iso) => (iso ? new Date(iso).toLocaleString() : "");

export default function R2FilesPage() {
  const { isCn } = useContext(LanguageContext);
  const t = (en, cn) => (isCn ? cn : en);
  const [objects, setObjects] = useState([]);
  const [nextToken, setNextToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async (token) => {
    setLoading(true);
    setError(null);
    try {
      const url = "/api/r2" + (token ? "?token=" + encodeURIComponent(token) : "");
      const res = await fetch(url);
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || res.statusText);
      }
      const data = await res.json();
      setObjects((prev) => (token ? [...prev, ...data.objects] : data.objects));
      setNextToken(data.nextToken || null);
    } catch (err) {
      setError(err.message || String(err));
    } finally {
      setLoading(false);
    }
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch on mount
  useEffect(() => { load(); }, [load]);

  let baseUrl = process.env.NEXT_PUBLIC_R2_PUBLIC_URL || "";
  if (baseUrl.endsWith("/")) baseUrl = baseUrl.slice(0, -1);
  const fullUrl = useCallback((key) => (baseUrl ? baseUrl + "/" + key : key), [baseUrl]);

  const downloadCsv = useCallback(() => {
    const rows = [["key", "url", "size"]];
    for (const o of objects) rows.push([o.key, fullUrl(o.key), String(o.size ?? 0)]);
    const csv = rows.map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "r2-objects.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  }, [objects, fullUrl]);

  const copyUrls = useCallback(async () => {
    try { await navigator.clipboard.writeText(objects.map((o) => fullUrl(o.key)).join("\n")); } catch { /* clipboard unavailable */ }
  }, [objects, fullUrl]);

  return (
    <Box sx={{ px: { xs: 2, md: 5 }, py: 4, maxWidth: 1100, mx: "auto" }}>
      <Typography variant="h5" sx={{ fontWeight: 500, letterSpacing: "-0.01em", mb: 0.5 }}>
        {t("R2 bucket files", "R2 存储桶文件")}
      </Typography>
      <Typography sx={{ fontSize: "var(--font-size-sm)", color: "text.secondary", mb: 3 }}>
        {t(
          "Read-only list of objects in the R2 bucket. Export the list as CSV or copy all URLs.",
          "R2 存储桶对象的只读列表。可导出 CSV 或复制全部 URL。",
        )}
      </Typography>

      {loading && objects.length === 0 ? <LinearProgress /> : null}

      {error ? (
        <Typography color="error" sx={{ my: 2 }}>{error}</Typography>
      ) : (
        <>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>{t("Key", "键")}</TableCell>
                <TableCell>{t("Size", "大小")}</TableCell>
                <TableCell>{t("Last modified", "最后修改")}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {objects.map((o, i) => (
                <TableRow key={o.key || i}>
                  <TableCell sx={{ fontFamily: "monospace", wordBreak: "break-all" }}>{o.key}</TableCell>
                  <TableCell>{fmtBytes(o.size)}</TableCell>
                  <TableCell>{fmtDate(o.lastModified)}</TableCell>
                </TableRow>
              ))}
              {objects.length === 0 && !loading ? (
                <TableRow><TableCell colSpan={3}>{t("No objects.", "暂无对象。")}</TableCell></TableRow>
              ) : null}
            </TableBody>
          </Table>
          <Box sx={{ mt: 2, display: "flex", gap: 2, alignItems: "center", flexWrap: "wrap" }}>
            <Typography variant="caption" color="text.secondary">
              {t("Showing", "已显示")} {objects.length} {t("objects", "个对象")}
            </Typography>
            <Button variant="outlined" size="small" disabled={!objects.length} onClick={downloadCsv}>
              {t("Download CSV", "下载 CSV")}
            </Button>
            <Button variant="outlined" size="small" disabled={!objects.length} onClick={copyUrls}>
              {t("Copy URLs", "复制 URL")}
            </Button>
            {nextToken ? (
              <Button variant="outlined" size="small" disabled={loading} onClick={() => load(nextToken)}>
                {loading ? t("Loading…", "加载中…") : t("Load more", "加载更多")}
              </Button>
            ) : null}
          </Box>
        </>
      )}
    </Box>
  );
}
