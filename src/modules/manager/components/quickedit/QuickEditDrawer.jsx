"use client";

/**
 * QuickEditDrawer — ported 1:1 from the reference "Li Ming — Quick Edit" HTML.
 *
 * Layout is the reference's: fixed scrim + right drawer, header (QUICK EDIT — <order>),
 * record block, one black-bordered frame holding the essentials grid, the "More fields"
 * toggle, and the FULL FORM block with the black "Open full form" button inside the box.
 * Review is the same drawer in its second state (diff list + Back / Confirm save).
 *
 * Save path is unchanged: stage → diff → confirm → PUT per field → receipt.
 */

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button } from "@mui/material";
import useManagerSave, { SAVE_TEXT } from "@/modules/manager/utils/useManagerSave";
import { loadAllFormSettings } from "@/modules/manager/components/forms/settings/FormSettingsContext";
import { FORMUI_CSS } from "@/modules/manager/components/forms/layout/ManagerCreateEditFormLayout";
import ImageUploadSection from "@/modules/manager/components/forms/images/ImageUploadSection";
// Styles live with the component on purpose: one file to edit when the UI changes.
const QUICKEDIT_CSS = "/* Quick Edit drawer — ported from the reference HTML, scoped under .qed */\n.qed{--ink:#0a0a0a;--paper:#fff;--mute:#8c8c8c;--soft:#bdbdbd;--line:#e8e8e8;--wash:#f7f7f7;--mono:\"IBM Plex Mono\",ui-monospace,Menlo,monospace;--sans:\"Inter\",\"Helvetica Neue\",Helvetica,Arial,sans-serif}\n.qed-scrim{position:fixed;inset:0;background:rgba(10,10,10,.25);opacity:0;pointer-events:none;transition:.3s;z-index:9998}\n.qed-scrim.show{opacity:1;pointer-events:auto}\n.qed-drawer{position:fixed;top:0;right:0;height:100%;width:min(60vw,100%);background:var(--paper);border-left:1px solid var(--ink);transform:translateX(100%);transition:transform .4s cubic-bezier(.2,.8,.2,1);z-index:9999;display:flex;flex-direction:column;font-family:var(--sans);color:var(--ink);box-sizing:border-box}\n.qed-drawer.show{transform:none}\n.qed-drawer *{box-sizing:border-box}\n.qed-cap{font-family:var(--mono);font-size:10px;letter-spacing:.18em;text-transform:uppercase}\n.qed-dhead{display:flex;justify-content:space-between;align-items:center;height:72px;padding:0 32px;border-bottom:1px solid var(--ink);flex:none}\n.qed-dhead .qed-cap{color:var(--mute)}\n.qed-dhead b{color:var(--ink);font-weight:500}\n.qed-dclose{width:22px;height:22px;position:relative;border:0;background:none;cursor:pointer;padding:0;transition:transform .3s cubic-bezier(.2,.8,.2,1)}\n.qed-dclose::before,.qed-dclose::after{content:\"\";position:absolute;left:0;top:50%;width:22px;height:1px;background:var(--ink);transform:rotate(45deg)}\n.qed-dclose::after{transform:rotate(-45deg)}\n.qed-dclose:hover,.qed-dclose:focus-visible{transform:rotate(45deg)}\n.qed-dclose:hover::before,.qed-dclose:hover::after,.qed-dclose:focus-visible::before,.qed-dclose:focus-visible::after{height:2px}\n.qed-dbody{flex:1;overflow:auto;padding:36px 32px}\n.qed-dfoot{display:flex;justify-content:space-between;align-items:center;padding:18px 32px;border-top:1px solid var(--line);flex:none}\n.qed-dfoot .state{color:var(--mute)}\n.qed-dfoot .state.on{color:var(--ink)}\n.qed-dfoot .btns,.qed-btns{display:flex;gap:8px}\n.qed-rec{display:grid;grid-template-columns:1fr;gap:16px;align-items:start;margin-bottom:32px}\n.qed-dhead-title{font-size:22px;font-weight:400;color:var(--ink);line-height:1.2}\n.qed-cover{border:1px solid var(--line);padding:14px}\n.qed-cover-top{display:flex;justify-content:space-between;margin-bottom:10px;color:var(--mute)}\n.qed-cover-top .n{color:var(--ink)}\n.qed-cover-prev{width:100%;max-width:320px;aspect-ratio:4/3;border:1px solid var(--line);background-color:var(--wash);background-position:center;background-size:cover;background-repeat:no-repeat;display:flex;align-items:center;justify-content:center;margin-bottom:12px}\n.qed-cover-actions{display:flex;flex-wrap:wrap;gap:10px;align-items:center}\n.qed-btn-sm{font-family:var(--mono);font-size:10px;letter-spacing:.12em;text-transform:uppercase;border:1px solid var(--ink);background:none;color:var(--ink);padding:8px 12px;cursor:pointer}\n.qed-btn-sm:hover{text-decoration:underline;text-underline-offset:3px}\n.qed-cover-url{flex:1;min-width:180px;border:0;border-bottom:1px solid var(--soft);background:none;padding:6px 0;font:inherit;font-size:13px;color:var(--ink);outline:0}\n.qed-cover-url:focus{border-bottom-color:var(--ink)}\n.qed-thumb{position:relative;aspect-ratio:4/3;border:1px solid var(--line);background-color:var(--wash);background-position:center;background-size:cover;background-repeat:no-repeat}\n.qed-thumb-act{cursor:pointer;transition:border-color .2s}\n.qed-thumb-act:hover,.qed-thumb-act:focus-visible{border-color:var(--ink);outline:none}\n.qed-thumb-act.dirty{border-color:var(--ink)}\n.qed-thumb-cap{position:absolute;left:0;right:0;bottom:0;display:block;padding:6px 6px 5px;background:rgba(255,255,255,.92);color:var(--ink);border-top:1px solid var(--line);text-align:center;font-size:9px;letter-spacing:.12em;opacity:.75;transition:opacity .2s}\n.qed-thumb-act:hover .qed-thumb-cap,.qed-thumb-act:focus-visible .qed-thumb-cap{opacity:1;background:#fff}\n.qed-rec .qed-cap{color:var(--mute);margin-bottom:10px}\n.qed-rec h2{font-weight:400;font-size:16px;line-height:1.45;letter-spacing:0;white-space:normal;overflow-wrap:anywhere;margin:0}\n.qed-qe{border:1px solid var(--ink)}\n.qed-qe-top{display:flex;justify-content:space-between;align-items:center;padding:16px 24px;border-bottom:1px solid var(--line)}\n.qed-qe-top .n{color:var(--mute)}\n.qed-qe-note{padding:16px 24px 0;font-size:13px;line-height:1.6;color:var(--mute);margin:0}\n.qed-fgrid{display:grid;grid-template-columns:1fr;gap:26px;padding:24px 24px 28px}\n.qed-f{display:flex;flex-direction:column;gap:8px;min-width:0}\n.qed-f.w2{grid-column:1/-1}\n.qed-f label{color:var(--mute);transition:color .2s}\n/* the manager shell paints a 3px black bar via label::before; the drawer has no required marker */\n.qed-f label::before{content:none !important;display:none !important;width:0 !important;background:none !important}\n.qed-f input,.qed-f select{border:0;border-bottom:1px solid var(--soft);background:transparent;padding:6px 0 8px;font-size:15px;outline:0;border-radius:0;width:100%;font-family:inherit;color:inherit}\n.qed-f input::placeholder{color:var(--soft)}\n.qed-f input:focus,.qed-f select:focus{border-bottom-color:var(--ink)}\n.qed-f.big input{font-size:16px;font-weight:400;letter-spacing:0}\n.qed-f.dirty label{color:var(--ink)}\n.qed-f.dirty label::after{content:\" · Edited\";color:var(--mute)}\n.qed-f.dirty input,.qed-f.dirty select{border-bottom-color:var(--ink)}\n.qed-more-tog{display:flex;justify-content:space-between;width:100%;padding:16px 24px;border:0;border-top:1px solid var(--line);color:var(--mute);transition:.2s;background:none;cursor:pointer;font-family:var(--mono);letter-spacing:.18em;text-transform:uppercase;font-size:10px}\n.qed-more-tog:hover{color:var(--ink);background:var(--wash)}\n.qed-more{display:none;border-top:1px solid var(--line)}\n.qed-more.open{display:grid}\n.qed-qe-full{border-top:1px solid var(--ink);padding:20px 24px 24px}\n.qed-qe-full .qed-cap{margin-bottom:8px}\n.qed-qe-full p{font-size:13px;line-height:1.6;color:var(--mute);margin:0 0 16px}\n.qed-btn{position:relative;font-family:var(--mono);font-size:10.5px;letter-spacing:.16em;text-transform:uppercase;padding:11px 18px;\n  border:1px solid var(--ink);transition:color .2s;white-space:nowrap;display:inline-flex;align-items:center;justify-content:space-between;gap:16px;\n  background:none;color:var(--ink);cursor:pointer;text-decoration:none}\n.qed-btn::after{content:\"\";position:absolute;left:18px;right:18px;bottom:9px;height:1px;background:var(--ink);\n  transform:scaleX(0);transform-origin:left;transition:transform .25s cubic-bezier(.2,.8,.2,1)}\n.qed-btn:hover,.qed-btn:focus-visible{background:none;color:var(--ink);font-weight:700;animation:mg-ul-shake .28s ease-in-out}\n.qed-btn:hover::after,.qed-btn:focus-visible::after{transform:scaleX(1)}\n.qed-btn.ghost{border-color:transparent}\n.qed-btn.ghost:hover{border-color:var(--ink);background:none;color:var(--ink)}\n.qed-btn.solid{background:none;color:var(--ink);font-weight:500}\n.qed-btn.solid:hover{background:none;color:var(--ink);font-weight:700}\n.qed-btn:disabled{opacity:.35;pointer-events:none;animation:none}\n.qed-btn:disabled::after{transform:scaleX(0)}\n.qed-btn .arr{font-family:var(--sans);font-size:14px;letter-spacing:0;transition:transform .2s}\n.qed-btn:hover .arr{transform:translateX(4px)}\n.qed-qe-full .qed-btn{width:100%;padding:14px 18px}\n.qed-review h3{font-weight:300;font-size:28px;letter-spacing:-.03em;margin:0 0 8px}\n.qed-review > p{color:var(--mute);font-size:13px;margin:0 0 24px}\n.qed-diff{list-style:none;border-top:1px solid var(--ink);padding:0;margin:0}\n.qed-diff li{display:grid;grid-template-columns:110px 1fr;gap:18px;padding:16px 0;border-bottom:1px solid var(--line);font-size:14px;line-height:1.5}\n.qed-diff .qed-cap{color:var(--mute);padding-top:3px}\n.qed-diff del{color:var(--soft);display:block}\n.qed-diff ins{text-decoration:none;display:block}\n@media (max-width:900px){.qed-drawer{width:100%;height:100dvh;border-left:0}}\n@media (max-width:720px){.qed-dbody{padding:24px 20px}.qed-dhead{padding:0 20px}.qed-dfoot{padding:14px 20px}.qed-fgrid{grid-template-columns:1fr}.qed-rec{grid-template-columns:72px 1fr}.qed-rec h2{font-size:28px}}\n";


const ESSENTIAL_COUNT = 4;

const NON_TEXT_KEYS = new Set([
  "cover_img_url", "img_url", "video_url", "web_url", "mark", "order",
  "createdAt", "updatedAt", "_id", "id",
]);

const labelOf = (field, isCn) => {
  const raw = field?.label;
  if (raw && typeof raw === "object") return isCn ? raw.cn || raw.en : raw.en || raw.cn;
  return raw || field?.key || "";
};

const filled = (v) => v !== undefined && v !== null && String(v).trim() !== "";
const show = (v) => (filled(v) ? String(v) : "");

export default function QuickEditDrawer({ open, item, config, isCn, onClose, onSaved }) {
  const { save } = useManagerSave();
  const [pending, setPending] = useState({});
  const [baseline, setBaseline] = useState({});
  const [discardOpen, setDiscardOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [, setReceipt] = useState(null);
  const [view, setView] = useState("edit");
  const [moreOpen, setMoreOpen] = useState(false);

  const id = item?.id || item?._id || "";
  const endpoint = config?.api;
  const router = useRouter();

  // "Open full form" must land on THIS collection's edit page. The href comes
  // from the collection config when it declares one; otherwise it is derived
  // from the collection key, so a new collection cannot silently fall back to
  // the manager list.
  const collectionKey = String(
    config?.key || String(config?.api || "").replace(/^\/api\//, "").split("/")[0] || ""
  );
  const editPath = useMemo(() => {
    const rid = item?.id || item?._id || item?.slug || "";
    if (!rid) return "";
    if (typeof config?.editHref === "function") return config.editHref(rid);
    if (typeof config?.editHref === "string") return config.editHref.replace(":id", rid);
    return collectionKey ? "/manager/" + collectionKey + "/" + rid + "/edit" : "";
  }, [item, config, collectionKey]);

  const [quickKeys, setQuickKeys] = useState(null);
  useEffect(() => {
    const formKey = config?.key || String(config?.api || "").replace(/^\/api\//, "").split("/")[0];
    if (!formKey) return;
    let alive = true;
    loadAllFormSettings().then((map) => {
      const keys = map?.[formKey]?.layout?.quickEdit?.fields;
      if (alive && Array.isArray(keys) && keys.length) setQuickKeys(keys);
    }).catch(() => {});
    return () => { alive = false; };
  }, [config]);

  const fields = useMemo(() => {
    const raw = config?.cardView?.fields;
    const list = typeof raw === "function" ? raw(isCn ? "CN" : "EN") : raw || [];
    const seen = new Set();
    const base = list.filter((f) => f?.key && !NON_TEXT_KEYS.has(f.key) && !seen.has(f.key) && seen.add(f.key));
    if (!quickKeys) return base.slice(0, 10);
    const byKey = new Map(base.map((f) => [f.key, f]));
    return quickKeys.map((k) => byKey.get(k) || { key: k }).slice(0, 40);
  }, [config, isCn, quickKeys]);

  const originalOf = (key) => (key in baseline ? baseline[key] : item?.[key]);
  const valueOf = (key) => (key in pending ? pending[key] : originalOf(key));

  const changes = useMemo(
    () => Object.keys(pending)
      .filter((k) => String(pending[k] ?? "") !== String(originalOf(k) ?? ""))
      .map((k) => ({ key: k, from: originalOf(k), to: pending[k], label: labelOf(fields.find((f) => f.key === k) || { key: k }, isCn) })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pending, item, baseline, fields, isCn]
  );

  const stage = (field, value) => {
    setError("");
    setReceipt(null);
    setPending((prev) => ({ ...prev, [field]: value }));
  };
  const discardAll = () => { setPending({}); setError(""); setReceipt(null); };

  const commit = async () => {
    setSaving(true);
    setError("");
    const applied = [];
    try {
      for (const change of changes) {
        const result = await save(`${endpoint}/${id}`, { [change.key]: change.to }, { quiet: true });
        if (!result.ok) {
          throw new Error(result.status === 401 || result.status === 403 ? SAVE_TEXT.auth : result.status === 429 ? SAVE_TEXT.busy : SAVE_TEXT.other);
        }
        applied.push(change);
      }
      setReceipt({ at: new Date(), changes: applied });
      try {
        const collection = String(endpoint).replace(/^\/api\//, "").split("/")[0];
        await fetch("/api/change-log", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            collection,
            recordId: id,
            fields: applied.map((c) => ({ field: c.label || c.key, from: c.from, to: c.to })),
          }),
        });
      } catch {
        /* the edit is already committed; the note is best-effort */
      }
      setBaseline((prev) => {
        const next = { ...prev };
        for (const change of applied) next[change.key] = change.to;
        return next;
      });
      setPending({});
      setView("edit");
      onSaved?.(applied);
    } catch (err) {
      setError(err.message || String(err));
    } finally {
      setSaving(false);
    }
  };

  const requestClose = () => {
    if (changes.length > 0) { setDiscardOpen(true); return; }
    setView("edit");
    onClose?.();
  };

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === "Escape") requestClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, changes.length]);

  const title = String(item?.[isCn ? "title_cn" : "title_en"] || item?.title || item?.name || item?.tag_en || "");
  // Any collection that stores a cover can swap it here: pick the key this
  // record actually uses, so artwork (cover_img_url) and image (img_url) both work.
  const COVER_KEYS = ["cover_img_url", "img_url", "image", "cover", "portrait_image_url"];
  const coverKey = COVER_KEYS.find((k) => item && k in item)
    || (fields.some((f) => f.key === "cover_img_url") ? "cover_img_url" : "img_url");

  const rawName = config?.title ?? config?.label ?? config?.key ?? "";
  const collectionName = String(typeof rawName === "object" ? labelOf(rawName, isCn) : rawName)
    .split("Manager").join("").split("Config").join("").trim() || (isCn ? "作品" : "Artwork");

  const essentials = fields.slice(0, ESSENTIAL_COUNT);
  const extra = fields.slice(ESSENTIAL_COUNT);
  const essentialFilled = essentials.filter((f) => filled(valueOf(f.key))).length;

  const control = (f) => {
    const v = valueOf(f.key);
    const opts = Array.isArray(f.options) ? f.options : null;
    if (opts && opts.length) {
      return (
        <select value={v == null ? "" : String(v)} onChange={(e) => stage(f.key, e.target.value)}>
          <option value="">—</option>
          {opts.map((o) => {
            const val = o && typeof o === "object" ? (o.value ?? o.en ?? o.cn ?? "") : o;
            const lab = o && typeof o === "object" ? (labelOf(o, isCn) || val) : o;
            return <option key={String(val)} value={String(val)}>{String(lab)}</option>;
          })}
        </select>
      );
    }
    return (
      <input
        type={f.type === "number" ? "number" : "text"}
        value={v == null ? "" : String(v)}
        placeholder={isCn ? "添加" : "Add"}
        onChange={(e) => stage(f.key, e.target.value)}
      />
    );
  };

  const fieldBox = (f) => {
    const isBig = /title|name/i.test(f.key);
    const isWide = isBig || Array.isArray(f.options);
    const dirty = String(valueOf(f.key) ?? "") !== String(originalOf(f.key) ?? "");
    return (
      <div key={f.key} className={"qed-f" + (isBig ? " big" : "") + (isWide ? " w2" : "") + (dirty ? " dirty" : "")}>
        <label className="qed-cap" htmlFor={"qed-f-" + f.key}>{labelOf(f, isCn)}</label>
        {control(f)}
      </div>
    );
  };

  const ui = (
    <div className="qed">
      <style dangerouslySetInnerHTML={{ __html: QUICKEDIT_CSS + FORMUI_CSS }} />
      <div className={"qed-scrim" + (open ? " show" : "")} onClick={requestClose} />

      <aside className={"qed-drawer" + (open ? " show" : "")} role="dialog" aria-modal="true" aria-label={isCn ? "快速编辑" : "Quick edit"}>
        <div className="qed-dhead">
          <span className="qed-dhead-title">{isCn ? "快速编辑" : "Quick edit"} | {collectionName}</span>
          <button type="button" className="qed-dclose" onClick={requestClose} aria-label={isCn ? "关闭" : "Close"} />
        </div>

        <div className="qed-dbody">
          <div className="qed-rec">
            <div className="qed-upload">
              <ImageUploadSection value={valueOf(coverKey)} onChange={(url) => stage(coverKey, url)} title="Cover image" itemLabel={collectionName} isCn={isCn} entity={collectionKey} hideHead />
            </div>
            {title ? <h2>{title}</h2> : null}
          </div>

          {view === "edit" ? (
            <section>
              <div className="qed-qe">
                <div className="qed-qe-top qed-cap">
                  <span>{isCn ? "快速编辑" : "Quick edit"}</span>
                  <span className="n">{essentialFilled} / {essentials.length} {isCn ? "已填写" : "filled"}</span>
                </div>
                <p className="qed-qe-note">
                  {isCn
                    ? "在这里修改要点。确认保存之前，不会写入任何内容。"
                    : "Change the essentials here. Nothing is saved until you review and confirm."}
                </p>

                <div className="qed-fgrid">{essentials.map(fieldBox)}</div>

                {extra.length > 0 && (
                  <>
                    <button type="button" className="qed-more-tog qed-cap" aria-expanded={moreOpen}
                      onClick={() => setMoreOpen((v) => !v)}>
                      <span>{isCn ? "更多字段" : "More fields"}</span>
                      <span>{moreOpen ? "−" : "+"}</span>
                    </button>
                    <div className={"qed-fgrid qed-more" + (moreOpen ? " open" : "")}>
                      {extra.map(fieldBox)}
                    </div>
                  </>
                )}

                <div className="qed-qe-full">
                  <div className="qed-cap">{isCn ? "完整表单" : "Full form"}</div>
                  <p>
                    {isCn
                      ? "封面图、尺寸、备注、署名与相关作品，都在完整表单中编辑。"
                      : "Cover image, dimensions, notes, credits and related works are edited in the full form."}
                  </p>
                  {editPath ? (
                    <a
                      className="qed-btn"
                      href={editPath}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onClose?.();
                        router.push(editPath);
                      }}
                    >
                      <span>{isCn ? "打开完整表单" : "Open full form"}</span>
                      <span className="arr">→</span>
                    </a>
                  ) : (
                    <span className="qed-btn" aria-disabled="true" style={{ opacity: 0.3, pointerEvents: "none" }}>
                      <span>{isCn ? "打开完整表单" : "Open full form"}</span>
                      <span className="arr">→</span>
                    </span>
                  )}
                </div>
              </div>
              {error && <p className="qed-qe-note" style={{ color: "#b00020", paddingLeft: 0 }}>{error}</p>}
            </section>
          ) : (
            <section className="qed-review">
              <h3>{isCn ? "核对修改。" : "Review changes."}</h3>
              <p>{isCn ? "确认每一处改动后，再写入档案。" : "Check each change before it is written to the archive."}</p>
              <ul className="qed-diff">
                {changes.map((c) => (
                  <li key={c.key}>
                    <span className="qed-cap">{c.label}</span>
                    <span>
                      <del>{show(c.from) || (isCn ? "（空）" : "(empty)")}</del>
                      <ins>{show(c.to) || (isCn ? "（空）" : "(empty)")}</ins>
                    </span>
                  </li>
                ))}
              </ul>
              {error && <p style={{ color: "#b00020", fontSize: 13, marginTop: 16 }}>{error}</p>}
            </section>
          )}
        </div>

        {view === "edit" ? (
          <div className="qed-dfoot">
            <span className={"qed-cap state" + (changes.length ? " on" : "")}>
              {changes.length
                ? changes.length + " " + (isCn ? "项未保存" : "unsaved change" + (changes.length > 1 ? "s" : ""))
                : (isCn ? "没有修改" : "No changes")}
            </span>
            <div className="qed-btns">
              <button type="button" className="qed-btn ghost" disabled={!changes.length || saving} onClick={discardAll}>
                {isCn ? "放弃修改" : "Discard"}
              </button>
              <button type="button" className="qed-btn solid" disabled={!changes.length || saving} onClick={() => setView("review")}>
                {isCn ? "检查并保存" : "Review & save"}
              </button>
            </div>
          </div>
        ) : (
          <div className="qed-dfoot">
            <button type="button" className="qed-btn ghost" onClick={() => setView("edit")} disabled={saving}>
              ← {isCn ? "返回" : "Back"}
            </button>
            <button type="button" className="qed-btn solid" onClick={commit} disabled={saving}>
              {saving ? (isCn ? "保存中…" : "Saving…") : (isCn ? "确认保存" : "Confirm save")}
            </button>
          </div>
        )}
      </aside>

      <Dialog open={discardOpen} onClose={() => setDiscardOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontSize: "var(--font-size-md)" }}>{isCn ? "放弃未保存的修改？" : "Discard unsaved changes?"}</DialogTitle>
        <DialogContent>
          <p style={{ fontSize: 14 }}>
            {isCn ? "这 " + changes.length + " 项修改还没有写入。" : changes.length + " change(s) have not been written yet."}
          </p>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDiscardOpen(false)}>{isCn ? "继续编辑" : "Keep editing"}</Button>
          <Button onClick={() => { setDiscardOpen(false); setPending({}); setView("edit"); onClose?.(); }}>
            {isCn ? "放弃并关闭" : "Discard & close"}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );

  // The shell wraps pages in transformed containers, which would capture a
  // position:fixed child. Portalling to body keeps the drawer on the viewport.
  return typeof document !== "undefined" ? createPortal(ui, document.body) : null;
}
