"use client";

/**
 * ManagerCreateEditFormLayout — the one form layout for every collection.
 * Ported 1:1 from the reference "Li Ming — Information Form" screen.
 * The reference CSS lives here (co-located with the component) so a single
 * edit restyles every manager form at once.
 */

import { useContext } from "react";
import { LanguageContext } from "@/components/contexts/LanguageContext";
import ArrowBackButton from "@/components/buttons/ArrowBackButton";
import { appConfig } from "@/config/appConfig";

export const FORMUI_CSS = ".mfl{color:var(--ink);font-family:var(--sans);font-size:14px;background:var(--paper);-webkit-font-smoothing:antialiased}\n.mfl *{box-sizing:border-box}\n.mfl button,.mfl input,.mfl select,.mfl textarea{font:inherit;color:inherit}\n.mfl button{background:none;border:0;cursor:pointer}\n.mfl a{color:inherit}\n.mfl label::before{content:none !important;display:none !important;width:0 !important;background:none !important}\n.mfl .cap{font-family:var(--mono);font-size:10px;letter-spacing:.18em;text-transform:uppercase}\n.mfl .mute{color:var(--mute)}\n\n.mfl-btn{position:relative;font-family:var(--mono);font-size:10.5px;letter-spacing:.16em;text-transform:uppercase;padding:0 24px;height:48px;min-width:156px;justify-content:center;border:1px solid var(--ink);background:none;color:var(--ink);cursor:pointer;transition:color .2s,border-color .2s,font-weight .2s;white-space:nowrap;text-decoration:none;display:inline-flex;align-items:center;gap:10px}\n.mfl-btn::after{content:\"\";position:absolute;left:16px;right:16px;bottom:10px;height:1px;background:var(--ink);transform:scaleX(0);transform-origin:left;transition:transform .25s cubic-bezier(.2,.8,.2,1)}\n.mfl-btn:hover,.mfl-btn:focus-visible{background:none;color:var(--ink);border-color:var(--ink);font-weight:700;animation:mg-ul-shake .28s ease-in-out}\n.mfl-btn:hover::after,.mfl-btn:focus-visible::after{transform:scaleX(1)}\n.mfl-btn.ghost{border-color:var(--ink)}\n.mfl-btn.ghost:hover{border-color:var(--ink);background:none;color:var(--ink)}\n.mfl-btn.solid{border:1px solid var(--ink);background:none;color:var(--ink);font-weight:600}\n.mfl-btn.solid:hover{background:none;color:var(--ink);border-color:var(--ink);font-weight:700;animation:mg-ul-shake .28s ease-in-out}\n.mfl-btn:disabled{opacity:.3;pointer-events:none;animation:none}\n.mfl-btn:disabled::after{transform:scaleX(0)}\n@keyframes mg-ul-shake{0%,100%{transform:translateX(0)}35%{transform:translateX(-1px)}70%{transform:translateX(1px)}}\n@media (prefers-reduced-motion: reduce){.mfl-btn:hover,.mfl-tab:hover,.mfl-mode button:hover{animation:none}}\n\n.mfl-topbar{position:relative;height:72px;display:flex;align-items:center;justify-content:space-between;padding:0 var(--pad);border-bottom:1px solid var(--ink)}\n.mfl-back{display:flex;align-items:center;gap:12px;text-decoration:none;color:var(--mute);transition:.2s}\n.mfl-back:hover{color:var(--ink)}\n.mfl-back span:first-child{font-family:var(--sans);font-size:16px;letter-spacing:0;transition:transform .2s}\n.mfl-back:hover span:first-child{transform:translateX(-4px)}\n.mfl-brand{position:absolute;left:50%;transform:translateX(-50%);font-family:var(--mono);font-weight:500;font-size:20px;letter-spacing:.55em;padding-left:.55em}\n.mfl-topright{display:inline-flex;align-items:center;gap:20px}\n.mfl-lang{display:inline-flex;align-items:center;gap:8px;font-family:var(--mono);font-size:10px;letter-spacing:.16em;text-transform:uppercase}\n.mfl-lang button{font:inherit;letter-spacing:inherit;text-transform:inherit;color:var(--mute);background:none;border:0;cursor:pointer;padding:0;transition:color .2s}\n.mfl-lang button:hover{color:var(--ink)}\n.mfl-lang button.on{color:var(--ink);font-weight:700;box-shadow:inset 0 -2px 0 var(--ink)}\n.mfl-lang-sep{color:var(--line)}\n\n.mfl-page{max-width:1280px;margin:0 auto;padding:0 var(--pad) 160px}\n.mfl-head{display:grid;grid-template-columns:1fr auto;align-items:end;gap:48px;padding:80px 0 36px;border-bottom:1px solid var(--ink)}\n.mfl-eyebrow{color:var(--mute);margin-bottom:22px;display:flex;gap:18px;flex-wrap:wrap}\n.mfl h1{font-weight:300;font-size:clamp(44px,5.6vw,84px);line-height:.92;letter-spacing:-.045em;margin:0}\n.mfl h1 em{font-style:normal;color:var(--soft)}\n.mfl-stats{display:flex;gap:48px}\n.mfl-stat b{display:block;font-family:var(--mono);font-weight:400;font-size:34px;letter-spacing:-.02em;line-height:1}\n.mfl-stat span{display:block;margin-top:10px;color:var(--mute)}\n.mfl-head-right{display:flex;flex-direction:column;align-items:flex-end;gap:18px}\n\n.mfl-sech{display:grid;grid-template-columns:auto auto 1fr auto;align-items:baseline;gap:20px;padding:56px 0 22px}\n.mfl-sech .n{color:var(--mute)}\n.mfl-sech h2{font-weight:300;font-size:36px;letter-spacing:-.04em;line-height:1;margin:0}\n.mfl-sech .gl{height:1px;background:var(--line);align-self:center}\n\n.mfl-frame{border:1px solid var(--ink)}\n.mfl-frame-top{display:flex;justify-content:space-between;align-items:center;gap:24px;padding:16px var(--box);border-bottom:1px solid var(--line)}\n\n.mfl-mode{display:flex;border:1px solid var(--ink)}\n.mfl-mode button{position:relative;font-family:var(--mono);font-size:10px;letter-spacing:.16em;text-transform:uppercase;padding:8px 14px 9px;color:var(--mute);background:none;border:0;cursor:pointer;transition:color .2s,font-weight .2s}\n.mfl-mode button::after{content:\"\";position:absolute;left:10px;right:10px;bottom:5px;height:1px;background:var(--ink);transform:scaleX(0);transform-origin:left;transition:transform .25s cubic-bezier(.2,.8,.2,1)}\n.mfl-mode button:hover{color:var(--ink);font-weight:700;animation:mg-ul-shake .28s ease-in-out}\n.mfl-mode button:hover::after{transform:scaleX(1)}\n.mfl-mode button.on{background:none;color:var(--ink);font-weight:700}\n.mfl-mode button.on::after{transform:scaleX(1)}\n\n.mfl-cover{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr)}\n.mfl-cover-l{padding:var(--box);border-right:1px solid var(--line)}\n.mfl-cover-r{padding:var(--box);display:flex;flex-direction:column;gap:24px}\n.mfl-drop{position:relative;aspect-ratio:16/9;border:1px dashed var(--soft);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;cursor:pointer;transition:.2s;background:repeating-linear-gradient(135deg,transparent 0 9px,rgba(0,0,0,.025) 9px 10px),var(--paper)}\n.mfl-drop:hover,.mfl-drop.over{border-color:var(--ink);border-style:solid}\n.mfl-drop.over{background:var(--wash)}\n.mfl-drop svg{width:28px;height:28px;stroke:var(--ink);fill:none;stroke-width:1.1}\n.mfl-drop b{font-weight:300;font-size:22px;letter-spacing:-.02em}\n.mfl-drop .mk{position:absolute;width:10px;height:10px;border-color:var(--ink);border-style:solid}\n.mfl-drop .mk.tl{top:8px;left:8px;border-width:1px 0 0 1px}\n.mfl-drop .mk.tr{top:8px;right:8px;border-width:1px 1px 0 0}\n.mfl-drop .mk.bl{bottom:8px;left:8px;border-width:0 0 1px 1px}\n.mfl-drop .mk.br{bottom:8px;right:8px;border-width:0 1px 1px 0}\n.mfl-drop img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:grayscale(1) contrast(1.06);transition:filter .6s}\n.mfl-drop.has{border-style:solid;border-color:var(--line);cursor:default}\n.mfl-drop.has:hover img{filter:none}\n.mfl-drop.has > :not(img){display:none}\n.mfl-file{display:none;justify-content:space-between;align-items:center;gap:16px;margin-top:16px;padding-top:16px;border-top:1px solid var(--line)}\n.mfl-file.show{display:flex}\n.mfl-file .nm{font-family:var(--mono);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.mfl-file .nm small{display:block;color:var(--mute);font-size:10px;letter-spacing:.12em;margin-top:4px;text-transform:uppercase}\n.mfl-file .act{display:flex;gap:4px;flex:none}\n.mfl-urlbox{display:none;margin-top:20px}\n.mfl-urlbox.show{display:block}\n.mfl-req{list-style:none;border-top:1px solid var(--ink);padding:0;margin:0}\n.mfl-req li{display:grid;grid-template-columns:22px 1fr auto;gap:10px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line);font-size:13px}\n.mfl-req li::before{content:\"\";width:8px;height:8px;border:1px solid var(--soft)}\n.mfl-req li.ok::before{background:var(--ink);border-color:var(--ink)}\n.mfl-req li.bad{color:var(--ink)}\n.mfl-req li.bad::before{border-color:var(--ink);background:repeating-linear-gradient(45deg,var(--ink) 0 1px,transparent 1px 3px)}\n.mfl-req li span:last-child{font-family:var(--mono);font-size:10px;letter-spacing:.14em;text-transform:none;color:var(--ink);font-weight:700}\n.mfl-rule{font-family:var(--mono);font-size:11px;line-height:1.7;color:var(--mute);border-left:1px solid var(--ink);padding-left:14px}\n.mfl-rule b{color:var(--ink);font-weight:400}\n\n.mfl-tabs-wrap{position:sticky;top:0;z-index:20;background:var(--paper);border-bottom:1px solid #000}\n.mfl-tabs-top{display:flex;justify-content:space-between;align-items:center;gap:24px;padding:16px var(--box);border-bottom:1px solid #000;flex-wrap:wrap}\n.mfl-tabs-top .r{display:flex;align-items:center;gap:20px}\n.mfl-tabs{display:flex;overflow:visible}\n.mfl-tab{flex:1 1 0;min-width:0;min-height:56px;position:relative;text-align:left;padding:12px 10px;border:0;border-right:1px solid var(--line);display:flex;flex-direction:column;justify-content:center;gap:5px;transition:.2s;cursor:pointer;font-family:inherit;background:none;color:var(--ink);box-sizing:border-box}\n.mfl-tab:last-child{border-right:0}\n.mfl-tab::after{content:\"\";position:absolute;left:0;right:0;bottom:-1px;height:1px;background:var(--ink);transform:scaleX(0);transform-origin:left;transition:transform .25s cubic-bezier(.2,.8,.2,1)}\n.mfl-tab .t{font-size:13px;color:var(--ink);white-space:normal;line-height:1.25;word-break:break-word}\n.mfl-tab .c{font-family:var(--mono);font-size:10px;letter-spacing:.12em;color:var(--mute);white-space:nowrap}\n.mfl-tab:hover{animation:mg-ul-shake .28s ease-in-out}\n.mfl-tab:hover .t{font-weight:700;text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1.5px}\n.mfl-tab:hover::after{transform:scaleX(1)}\n.mfl-tab.on{background:none}\n.mfl-tab.on .t{color:var(--ink);font-weight:700}\n.mfl-tab.on .c{color:var(--mute)}\n.mfl-tab.on::after{transform:scaleX(1)}\n.mfl-tab.err .c::after{content:\" · Required\";color:var(--ink)}\n\n.mfl-panel{display:block}\n.mfl-tabbody{display:block}\n.mfl-tabbody-pad{padding:28px var(--box) 36px}\n.mfl-pnote{padding:20px var(--box) 0;font-size:13px;line-height:1.6;color:var(--mute)}\n.mfl-fgrid{display:grid;grid-template-columns:1fr 1fr;gap:32px 32px;padding:28px var(--box) 36px}\n.mfl-f{display:flex;flex-direction:column;gap:8px;min-width:0}\n.mfl-f.w2{grid-column:1/-1}\n.mfl .mfl-fgrid .MuiFormControl-root{width:100%;margin:0;min-width:0}\n.mfl .mfl-fgrid .MuiInputBase-root{background:transparent;border-radius:0;padding:6px 0 8px;font-family:var(--sans);font-size:15px}\n.mfl .mfl-fgrid .MuiInputBase-root:hover fieldset{border:0}\n.mfl .mfl-fgrid fieldset{border:0 !important;border-bottom:1px solid var(--soft) !important;border-radius:0 !important;top:0;bottom:0;padding:0}\n.mfl .mfl-fgrid .MuiInputBase-root.Mui-focused fieldset{border-bottom:1px solid var(--ink) !important;border-top:0 !important;border-left:0 !important;border-right:0 !important}\n.mfl .mfl-fgrid .MuiInputLabel-root,.mfl .mfl-fgrid .MuiFormLabel-root{color:var(--mute);font-family:var(--mono);font-size:10px;letter-spacing:.18em;text-transform:uppercase;position:static;transform:none;margin-bottom:6px}\n.mfl .mfl-fgrid .MuiInputLabel-root.MuiInputLabel-shrink,.mfl .mfl-fgrid .MuiFormLabel-root.MuiInputLabel-shrink{transform:none}\n.mfl .mfl-fgrid .MuiInputLabel-root.Mui-focused{color:var(--ink)}\n.mfl .mfl-fgrid .MuiFormHelperText-root{font-family:var(--sans);font-size:12px;color:var(--mute);margin:6px 0 0}\n.mfl .mfl-fgrid .Mui-error fieldset{border-bottom-color:var(--ink) !important}\n.mfl .mfl-fgrid .MuiFormControlLabel-root{color:var(--ink)}\n.mfl .mfl-fgrid .MuiDivider-root{border-color:var(--line)}\n.mfl-panel-nav{display:flex;justify-content:space-between;border-top:1px solid var(--line);padding:14px var(--box);gap:12px}\n\n.mfl-state{color:var(--mute);display:flex;align-items:center;gap:10px}\n.mfl-state::before{content:\"\";width:6px;height:6px;border-radius:50%;border:1px solid var(--mute)}\n.mfl-state.on{color:var(--ink)}\n.mfl-state.on::before{background:var(--ink);border-color:var(--ink)}\n.mfl-dock .btns{display:flex;gap:8px;align-items:center}\n\n.mfl-actions{display:flex;flex-direction:column;gap:12px;padding:32px 0 56px}\n.mfl-actions .mfl-state{margin-bottom:2px}\n.mfl-btn-block{width:100%;justify-content:center}\n.mfl-cover.is-url{grid-template-columns:1fr}\n.mfl-cover.is-url .mfl-cover-l{border-right:0;border-bottom:1px solid var(--line)}\n.mfl-cover.is-url .mfl-drop{display:none}\n.mfl-cover.is-url .mfl-file{display:none !important}\n.mfl-cover.is-url .mfl-cover-r .mfl-btn{display:none}\n@media (max-width:1000px){\n  .mfl-cover{grid-template-columns:1fr}\n  .mfl-cover-l{border-right:0;border-bottom:1px solid var(--line)}\n}\n@media (max-width:720px){\n  .mfl{--pad:18px;--box:18px}\n  .mfl-head{grid-template-columns:1fr;gap:24px}\n  .mfl-stats{gap:28px}\n  .mfl-fgrid{grid-template-columns:1fr}\n  .mfl-brand{display:none}\n  .mfl-dock kbd,  }";

const STAT_SKIP = new Set(["_id", "id", "createdAt", "updatedAt", "__v", "order", "language"]);

// Header stats: count the leaf values an editor actually filled.
export function countFilled(values) {
  let filled = 0;
  let total = 0;
  Object.entries(values || {}).forEach(([key, value]) => {
    if (STAT_SKIP.has(key)) return;
    if (value && typeof value === "object" && !Array.isArray(value)) return;
    total += 1;
    const isFilled = Array.isArray(value) ? value.length > 0 : value !== "" && value !== null && value !== undefined;
    if (isFilled) filled += 1;
  });
  return { filled, total };
}

// LM-001 from the record's order object (or a plain number), else nothing.
export function formatRecordNo(item) {
  if (!item) return "";
  const order = item.order;
  let value = "";
  if (order && typeof order === "object") {
    const first = Object.values(order).find((v) => v !== null && v !== undefined && v !== "");
    value = first !== undefined ? String(first) : "";
  } else if (order !== null && order !== undefined && order !== "") {
    value = String(order);
  }
  if (!value) return "";
  return "LM-" + value.padStart(3, "0");
}

export function FormStat({ value, label }) {
  return (
    <div className="mfl-stat">
      <b>{value}</b>
      <span className="cap">{label}</span>
    </div>
  );
}

export function FormSectionHead({ n, title, meta }) {
  return (
    <div className="mfl-sech">
      <span className="n cap">{n}</span>
      <h2>{title}</h2>
      <span className="gl" />
      {meta ? <span className="cap mute">{meta}</span> : <span />}
    </div>
  );
}

export default function ManagerCreateEditFormLayout({
  title,
  eyebrow = [],
  backHref,
  recordNo,
  stats = [],
  state,
  dirty = false,
  saving = false,
  isCn = false,
  onDiscard,
  onSaveDraft,
  onSubmit,
  submitLabel,
  draftLabel,
  children,
}) {
  const { isCn: ctxIsCn, toggleLanguage } = useContext(LanguageContext);
  return (
    <div className="mfl">
      <style dangerouslySetInnerHTML={{ __html: FORMUI_CSS }} />

      <header className="mfl-topbar">
        {backHref ? (
          <ArrowBackButton to={backHref} />
        ) : (
          <span />
        )}
        <span className="mfl-brand">{appConfig.brand}</span>
        <div className="mfl-topright">
          {recordNo ? <span className="cap mute">{recordNo}</span> : null}
          <nav className="mfl-lang" aria-label="Language">
            <button type="button" className={!ctxIsCn ? "on" : ""} onClick={() => { if (ctxIsCn) toggleLanguage(); }}>EN</button>
            <span className="mfl-lang-sep">/</span>
            <button type="button" className={ctxIsCn ? "on" : ""} onClick={() => { if (!ctxIsCn) toggleLanguage(); }}>中文</button>
          </nav>
        </div>
      </header>

      <main className="mfl-page">
        <section className="mfl-head">
          <div>
            {eyebrow.length > 0 && (
              <div className="mfl-eyebrow cap">
                {eyebrow.filter(Boolean).map((part, i) => <span key={i}>{part}</span>)}
              </div>
            )}
            <h1>
              {title}
              <em>.</em>
            </h1>
          </div>
          {stats.length > 0 && (
            <div className="mfl-stats">
              {stats.map((s) => <FormStat key={s.label} value={s.value} label={s.label} />)}
            </div>
          )}
        </section>

        {children}

        <div className="mfl-actions">
          <span className={"cap mfl-state" + (dirty ? " on" : "")}>
            {state || (isCn ? "没有修改" : "No changes")}
          </span>
          <button type="submit" className="mfl-btn solid mfl-btn-block" onClick={onSubmit} disabled={saving}>
            {saving
              ? (isCn ? "保存中…" : "Saving…")
              : submitLabel || (isCn ? "保存并发布" : "Save & publish")}
          </button>
          {onSaveDraft && (
            <button type="button" className="mfl-btn mfl-btn-block" onClick={onSaveDraft} disabled={saving}>
              {draftLabel || (isCn ? "保存草稿" : "Save draft")}
            </button>
          )}
          {onDiscard && (
            <button type="button" className="mfl-btn mfl-btn-block" onClick={onDiscard} disabled={!dirty || saving}>
              {isCn ? "放弃修改" : "Discard"}
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
