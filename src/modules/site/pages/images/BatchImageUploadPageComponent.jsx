"use client";

/**
 * BatchImageUploadPageComponent — drop many images, pick ONE target, upload all.
 *
 * WHY  Adding exhibition shots one-by-one (open form → upload → repeat) is the
 *      slowest repeated job in the manager. An exhibition view is just N images
 *      that share one tag, so the tag belongs to the BATCH, not to each file.
 *
 * FLOW  pick a target (artwork / exhibition / event)
 *       → drag files (or click) → previews with per-file validation
 *       → Upload: each file is sent to /api/upload, then an Image record is
 *         created with the target's tag, one at a time so a single bad file
 *         cannot abort the rest.
 *
 * The tag written on every row is the target's title; `type` follows the kind
 * (artwork image / exhibition view), which is what the public pages key on.
 */

import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Box, Typography, LinearProgress } from "@mui/material";
import { LanguageContext } from "@/components/contexts/LanguageContext";
import useData from "@/hooks/useData";
import { buildImageFileName, validateImageForUpload } from "@/utils/imageUploadRules";
import BatchUploadPreviewGrid from "@/modules/site/pages/images/BatchUploadPreviewGrid";
import BatchTargetPicker from "@/modules/site/pages/images/BatchTargetPicker";
import { buildTargets } from "@/modules/site/pages/images/targetIndex";

let seq = 0;
const nextId = () => "u" + (seq += 1);

export default function BatchImageUploadPageComponent() {
  const { isCn } = useContext(LanguageContext);
  const t = useCallback((en, cn) => (isCn ? cn : en), [isCn]);

  const { data: rawArtworks = [] } = useData("/api/artwork");
  const { data: rawExhibitions = [] } = useData("/api/exhibition");
  const { data: rawEvents = [] } = useData("/api/event");

  const targets = useMemo(
    () => buildTargets({ artworks: rawArtworks, exhibitions: rawExhibitions, events: rawEvents }),
    [rawArtworks, rawExhibitions, rawEvents]
  );

  const [kind, setKind] = useState("all");
  const [groupBy, setGroupBy] = useState("kind");
  const [query, setQuery] = useState("");
  const [targetKey, setTargetKey] = useState("");
  const [tagEn, setTagEn] = useState("");
  const [tagCn, setTagCn] = useState("");
  const [files, setFiles] = useState([]);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [summary, setSummary] = useState(null);
  const inputRef = useRef(null);

  const target = targets.find((x) => x.key === targetKey) || null;

  // Picking a record pre-fills both tag sides; the editor may still correct
  // either one (a CN-only record leaves the EN side empty on purpose).
  const pickTarget = useCallback((item) => {
    setTargetKey(item.key);
    setTagEn(item.titleEn || "");
    setTagCn(item.titleCn || "");
  }, []);

  // Object URLs are memory: revoke them when a preview leaves the list.
  useEffect(() => () => { for (const f of files) if (f.url) URL.revokeObjectURL(f.url); }, [files]);

  const addFiles = useCallback((fileList) => {
    const incoming = Array.from(fileList || []);
    if (!incoming.length) return;
    setSummary(null);
    setFiles((prev) => [
      ...prev,
      ...incoming.map((file) => {
        const check = validateImageForUpload(file, { isCn });
        return {
          id: nextId(),
          file,
          url: check.ok ? URL.createObjectURL(file) : "",
          size: file.size,
          name: file.name,
          status: check.ok ? "ready" : "error",
          error: check.ok ? "" : check.message,
        };
      }),
    ]);
  }, [isCn]);

  const removeFile = useCallback((id) => {
    setFiles((prev) => {
      const hit = prev.find((f) => f.id === id);
      if (hit?.url) URL.revokeObjectURL(hit.url);
      return prev.filter((f) => f.id !== id);
    });
  }, []);

  const patch = (id, changes) => setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, ...changes } : f)));

  const readyCount = files.filter((f) => f.status === "ready").length;
  const doneCount = files.filter((f) => f.status === "done").length;

  const uploadOne = async (entry, type) => {
    const form = new FormData();
    form.append("image", entry.file);
    form.append("originalName", entry.file.name);
    form.append("fileName", buildImageFileName(entry.file));
    const up = await fetch("/api/upload", { method: "POST", body: form });
    if (!up.ok) {
      const body = await up.json().catch(() => ({}));
      throw new Error(body.message || body.error || t("Upload failed", "上传失败"));
    }
    const { url } = await up.json();
    if (!url) throw new Error(t("Upload returned no URL", "上传未返回地址"));

    const rec = await fetch("/api/image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ img_url: url, tag_en: tagEn, tag_cn: tagCn, type }),
    });
    if (!rec.ok) {
      const body = await rec.json().catch(() => ({}));
      throw new Error(body.message || body.error || t("Could not create the image record", "无法创建图片记录"));
    }
    const created = await rec.json().catch(() => ({}));
    return created?.id || created?.data?.id || created?.data?._id || "";
  };

  const startUpload = async () => {
    if (!target || busy) return;
    const queue = files.filter((f) => f.status === "ready" || f.status === "error");
    if (!queue.length) return;
    setBusy(true);
    setSummary(null);
    let ok = 0;
    let failed = 0;
    // Upload a few files in parallel (bounded) instead of one-at-a-time so a
    // batch of N images takes ~N/4 wall-clock time; each file is still tried
    // independently, so one bad file never aborts the rest.
    const CONCURRENCY = 4;
    const worker = async () => {
      while (queue.length) {
        const entry = queue.shift();
        if (!entry) return;
        if (entry.status === "error" && !entry.url) { failed += 1; continue; } // still-invalid file
        patch(entry.id, { status: "uploading", error: "" });
        try {
          const recordId = await uploadOne(entry, target.type);
          patch(entry.id, { status: "done", recordId });
          ok += 1;
        } catch (err) {
          patch(entry.id, { status: "error", error: err.message || String(err) });
          failed += 1;
        }
      }
    };
    await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
    setBusy(false);
    setSummary({ ok, failed });
  };

  const clearAll = () => {
    for (const f of files) if (f.url) URL.revokeObjectURL(f.url);
    setFiles([]);
    setSummary(null);
  };

  return (
    <Box sx={{ px: { xs: 2, md: 5 }, py: 4, maxWidth: 1180, mx: "auto" }}>
      <Typography variant="h5" sx={{ fontWeight: 500, letterSpacing: "-0.01em", mb: 0.5 }}>
        {t("Batch image upload", "批量上传图片")}
      </Typography>
      <Typography sx={{ fontSize: "var(--font-size-sm)", color: "text.secondary", mb: 3 }}>
        {t(
          "Pick one artwork / exhibition / event, drop the images, review, upload. Every image inherits that record's tag.",
          "先选一件作品 / 一个展览 / 一个活动，拖入图片，预览后上传；每张图都会继承该记录的标签。",
        )}
      </Typography>

      {/* ── 1. target ─────────────────────────────────────────────────────── */}
      <Box sx={{ mb: 3 }}>
        <BatchTargetPicker
          targets={targets}
          kind={kind}
          onKindChange={setKind}
          query={query}
          onQueryChange={setQuery}
          groupBy={groupBy}
          onGroupByChange={setGroupBy}
          target={target}
          onPick={pickTarget}
          tagEn={tagEn}
          tagCn={tagCn}
          onTagChange={(patch) => {
            if ("tagEn" in patch) setTagEn(patch.tagEn);
            if ("tagCn" in patch) setTagCn(patch.tagCn);
          }}
          isCn={isCn}
          t={t}
        />
      </Box>

      {/* ── 2. drop zone ──────────────────────────────────────────────────── */}
      <Box
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files); }}
        onClick={() => inputRef.current?.click()}
        sx={{
          border: "1px dashed",
          borderColor: dragging ? "text.primary" : "divider",
          backgroundColor: dragging ? "action.hover" : "transparent",
          py: 4, px: 2, textAlign: "center", cursor: "pointer", transition: "background-color .15s",
        }}
      >
        <Typography sx={{ fontSize: "var(--font-size-fine)" }}>
          {t("Drop images here, or click to choose", "把图片拖到这里，或点击选择")}
        </Typography>
        <Typography sx={{ fontSize: "var(--font-size-xs)", color: "text.disabled", mt: 0.5 }}>
          WEBP · {t("one file at a time is no longer necessary", "不必再一张一张开表单")}
        </Typography>
        <input
          ref={inputRef}
          type="file"
          aria-label={t("Choose image files", "选择图片文件")}
          multiple
          accept="image/webp,image/*"
          style={{ display: "none" }}
          onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }}
        />
      </Box>

      {/* ── 3. previews ───────────────────────────────────────────────────── */}
      {files.length > 0 && (
        <>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mt: 3, mb: 1 }}>
            <Typography sx={{ fontSize: "var(--font-size-xs)", letterSpacing: "0.14em", textTransform: "uppercase", color: "text.disabled" }}>
              {files.length} {t("files", "个文件")} · {doneCount} {t("done", "已完成")}
            </Typography>
            <Box sx={{ display: "flex", gap: 2 }}>
              <Typography component="button" onClick={clearAll} disabled={busy}
                sx={{ fontSize: "var(--font-size-xs)", background: "none", border: 0, p: 0, cursor: "pointer", color: "text.secondary", "&:hover": { color: "text.primary" } }}>
                {t("Clear", "清空")}
              </Typography>
            </Box>
          </Box>

          <BatchUploadPreviewGrid files={files} busy={busy} onRemove={removeFile} t={t} />

        </>
      )}

      {/* ── 4. action ─────────────────────────────────────────────────────── */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, mt: 3 }}>
        <Box
          component="button"
          type="button"
          onClick={startUpload}
          disabled={!target || busy || readyCount === 0}
          sx={{
            px: 2.5, py: 1, fontSize: "var(--font-size-xs)", letterSpacing: "0.16em", textTransform: "uppercase",
            border: "1px solid", borderColor: "text.primary", background: "transparent", color: "text.primary",
            cursor: !target || busy || readyCount === 0 ? "not-allowed" : "pointer",
            opacity: !target || busy || readyCount === 0 ? 0.4 : 1,
          }}
        >
          {busy ? t("Uploading…", "上传中…") : t("Upload " , "上传 ") + readyCount + t(" image(s)", " 张")}
        </Box>
        {!target && (
          <Typography sx={{ fontSize: "var(--font-size-xs)", color: "text.disabled" }}>
            {t("Choose a target first", "请先选择目标记录")}
          </Typography>
        )}
        {summary && (
          <Typography sx={{ fontSize: "var(--font-size-sm)", color: summary.failed ? "error.main" : "text.secondary" }}>
            {summary.ok} {t("uploaded", "已上传")}
            {summary.failed ? ` · ${summary.failed} ${t("failed", "失败")}` : ""}
          </Typography>
        )}
      </Box>

      {busy && <LinearProgress sx={{ mt: 2, height: 2 }} />}
    </Box>
  );
}

