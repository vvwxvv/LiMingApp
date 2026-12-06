"use client";

/**
 * ImageUploadSection — the one image uploader for the manager.
 * Works for any entity: the label says what the image is; the block only knows
 * how to upload (mode switch, dashed dropzone, file row, requirements list).
 * Accepts both the new API (value/onChange) and the legacy one
 * (imgUrl/onUploadSuccess/onUploadError), so a form switches with one import.
 */

import React, { useRef, useState } from "react";
import { FormSectionHead } from "@/modules/manager/components/forms/layout/ManagerCreateEditFormLayout";
import { getImageRequirements, buildExampleName, nameRegex, formatFormats } from "./imageUploadRequirements";
import { getArtistNameFromEnv } from "@/utils/artistUtils";


const fmtKB = (bytes) => Math.round(bytes / 1024) + " KB";

export default function ImageUploadSection({
  value,
  imgUrl,
  onChange,
  onUploadSuccess,
  onError,
  onUploadError,
  title = "Image",
  itemLabel = "",
  isCn = false,
  disabled = false,
  naming,
  entity,
  hideHead = false,
}) {
  const current = value ?? imgUrl ?? "";
  const reqCfg = getImageRequirements(entity);
  const exampleName = buildExampleName(reqCfg, { year: naming?.year, title: naming?.title, artist: getArtistNameFromEnv("EN") });
  const emit = onChange || onUploadSuccess;
  const fail = onError || onUploadError;
  const fileRef = useRef(null);
  const [mode, setMode] = useState("upload");
  const [uploading, setUploading] = useState(false);
  const [over, setOver] = useState(false);
  const [file, setFile] = useState(null);
  const [req, setReq] = useState({ fmt: "", size: "", name: "", one: "" });
  const [urlDraft, setUrlDraft] = useState("");

  const applyReq = (key, state, text) => setReq((prev) => ({ ...prev, [key]: { state, text } }));

  const accept = async (picked) => {
    if (!picked || disabled) return;
    const ext = (picked.name.split(".").pop() || "").toLowerCase();
    const okFmt = (reqCfg.formats || ["webp"]).map((f) => f.toLowerCase()).includes(ext);
    const okSize = picked.size <= (reqCfg.maxSizeKB || 800) * 1024;
    const okName = nameRegex(reqCfg).test(picked.name);
    applyReq("fmt", okFmt ? "ok" : "bad", okFmt ? ext.toUpperCase() : (ext || "?").toUpperCase());
    applyReq("size", okSize ? "ok" : "bad", fmtKB(picked.size));
    applyReq("name", okName ? "ok" : "bad", okName ? "OK" : (isCn ? "检查命名" : "Check name"));
    applyReq("one", "ok", "OK");

    if (!picked.type.startsWith("image/")) {
      fail?.(isCn ? "只支持图片文件" : "Only image files are allowed");
      return;
    }

    setFile(picked);
    setUploading(true);
    try {
      const body = new FormData();
      body.append("image", picked, picked.name);
      const res = await fetch("/api/upload", { method: "POST", body });
      const json = await res.json().catch(() => ({}));
      const url = json?.url || json?.data?.url || "";
      if (!res.ok || !url) throw new Error(json?.error || (isCn ? "上传失败" : "Upload failed"));
      emit?.(url);
    } catch (err) {
      fail?.(err.message || String(err));
      setFile(null);
      emit?.("");
    } finally {
      setUploading(false);
    }
  };

  const shown = uploading && file ? URL.createObjectURL(file) : current;

  return (
    <>
      {!hideHead && (
        <FormSectionHead n="01" title={isCn ? "封面图片" : title} />
      )}
      <p style={{ fontSize: "var(--font-size-xs)", color: "var(--color-muted)", lineHeight: 1.55, margin: "0 0 10px" }}>
        {isCn
          ? "这里是这条记录自己的封面。相册里的其余图片：在图库新建图片时，把「标签」选成这条记录的标题——前端按标题名称（tag_en / tag_cn）自动匹配，图片就会出现在这条记录的相册里。先保存这条记录，再到图库给图片选上相同标题的标签。"
          : "This is this record's own cover. The rest of its gallery comes from the Image library: give an image the same Tag as this record's TITLE, and the site matches them by name (tag_en / tag_cn), so those images appear in this record's gallery automatically. Save this record first, then tag its images with the same title."}
      </p>
      <section className="mfl-frame">
        <div className="mfl-frame-top">
          <span className="cap">{isCn ? (itemLabel || "记录") + " 封面" : (itemLabel || "Record") + " cover"}</span>
          <div className="mfl-mode" role="tablist">
            <button type="button" className={mode === "upload" ? "on" : ""} onClick={() => setMode("upload")}>
              {isCn ? "上传" : "Upload"}
            </button>
            <button type="button" className={mode === "url" ? "on" : ""} onClick={() => setMode("url")}>
              {isCn ? "图片链接" : "Image URL"}
            </button>
          </div>
        </div>

        <div className={"mfl-cover" + (mode === "url" ? " is-url" : "")}>
          <div className="mfl-cover-l">
            <div
              className={"mfl-drop" + (shown ? " has" : "") + (over ? " over" : "")}
              role="button"
              tabIndex={0}
              onClick={() => { if (!disabled && mode === "upload") fileRef.current?.click(); }}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fileRef.current?.click(); } }}
              onDragEnter={(e) => { e.preventDefault(); setOver(true); }}
              onDragOver={(e) => { e.preventDefault(); setOver(true); }}
              onDragLeave={(e) => { e.preventDefault(); setOver(false); }}
              onDrop={(e) => {
                e.preventDefault();
                setOver(false);
                if (mode !== "upload") return;
                const dropped = e.dataTransfer.files;
                if (dropped.length > 1) {
                  applyReq("one", "bad", dropped.length + " files");
                  return;
                }
                accept(dropped[0]);
              }}
            >
              {shown ? (
                <img src={shown} alt={isCn ? "封面" : "Cover"} />
              ) : (
                <>
                  <span className="mk tl" /><span className="mk tr" /><span className="mk bl" /><span className="mk br" />
                  <svg viewBox="0 0 24 24"><path d="M12 15V3M7 8l5-5 5 5M3 15v5h18v-5" /></svg>
                  <b>{uploading ? (isCn ? "上传中…" : "Uploading…") : (isCn ? "拖放文件到这里" : "Drop file here")}</b>
                  <span className="cap mute">{isCn ? "或点击选择" : "or click to choose"}</span>
                </>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/webp,image/jpeg,image/png"
              hidden
              onChange={(e) => { const picked = e.target.files?.[0]; e.target.value = ""; accept(picked); }}
            />

            {shown ? (
              <div className="mfl-file">
                <div className="nm">
                  {(file?.name) || current.split("/").pop() || (isCn ? "封面图" : "Cover image")}
                  <small>{file ? fmtKB(file.size) + " · " : ""}{mode === "url" ? (isCn ? "链接" : "Linked") : (isCn ? "已上传" : "Uploaded")}</small>
                </div>
                <div style={{ display: "flex", gap: 4 }}>
                  <button type="button" className="mfl-btn ghost" onClick={() => { setMode("upload"); fileRef.current?.click(); }}>
                    {isCn ? "替换" : "Replace"}
                  </button>
                  <button type="button" className="mfl-btn ghost" onClick={() => { emit?.(""); setFile(null); setUrlDraft(""); setReq({ fmt: "", size: "", name: "", one: "" }); }}>
                    {isCn ? "移除" : "Remove"}
                  </button>
                </div>
              </div>
            ) : null}

            {mode === "url" ? (
              <div className="mfl-urlbox show">
                <label className="cap mute" style={{ display: "block", marginBottom: 8 }}>{isCn ? "图片链接" : "Image URL"}</label>
                <input
                  value={urlDraft}
                  placeholder="https://…/2021_Red_Forest_01.webp"
                  onChange={(e) => setUrlDraft(e.target.value)}
                  onBlur={() => { const v = urlDraft.trim(); if (v) emit?.(v); }}
                  style={{ width: "100%", border: 0, borderBottom: "1px solid var(--soft)", padding: "6px 0 8px", fontSize: 15, outline: 0, background: "transparent" }}
                />
              </div>
            ) : null}
          </div>

          <div className="mfl-cover-r">
            <div>
              <div className="cap mute" style={{ marginBottom: 10 }}>{isCn ? "文件要求" : "File requirements"}</div>
              <ul className="mfl-req">
                <li className={req.fmt.state}><span>{isCn ? "格式" : "Format"}</span><span>{req.fmt.text || formatFormats(reqCfg)}</span></li>
                <li className={req.size.state}><span>{isCn ? "最大体积" : "Max size"}</span><span>{req.size.text || (reqCfg.maxSizeKB + " kb")}</span></li>
                <li className={req.name.state}><span>{isCn ? "命名格式" : "Naming"}</span><span>{req.name.text || (reqCfg.hint ? reqCfg.hint[isCn ? "cn" : "en"] : reqCfg.namePattern)}</span></li>
                <li className={req.one.state}><span>{isCn ? "每记录一个文件" : "One file per record"}</span><span>{req.one.text || "ok"}</span></li>
              </ul>
            </div>
            <p className="mfl-rule">
              {isCn ? "示例：" : "Example: "}<b>{exampleName}</b><br />
              {isCn ? "上传安全，支持拖放。" : "Upload is secure. Drag and drop is supported."}
            </p>
            <button
              type="button"
              className="mfl-btn"
              style={{ width: "100%", justifyContent: "space-between" }}
              disabled={disabled || uploading}
              onClick={() => fileRef.current?.click()}
            >
              <span>{isCn ? "选择文件" : "Choose file"}</span>
              <span style={{ fontFamily: "var(--sans)", letterSpacing: 0 }}>↑</span>
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
