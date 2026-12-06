"use client";

import React, { useState } from "react";
import useManagerSave from "@/modules/manager/utils/useManagerSave";

/**
 * ManagerCreatePanel — one inline "new entry" form for list pages.
 *
 * fields: [{ name, label, labelCn, required, type, defaultValue, placeholder }]
 * The POST result is used as-is, so the new row carries the server's id/createdAt.
 */
export default function ManagerCreatePanel({ fields, endpoint, isCn, onCreated, onCancel, duplicateText, preset = {} }) {
  const { create } = useManagerSave();
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((f) => [f.name, f.defaultValue || ""])));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const set = (name, v) => setValues((p) => ({ ...p, [name]: v }));

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    for (const f of fields) {
      if (f.required && !String(values[f.name] || "").trim()) {
        setError((isCn ? "请填写" : "Required: ") + (isCn ? f.labelCn || f.label : f.label));
        return;
      }
    }
    setError("");
    setBusy(true);
    const r = await create(endpoint, { ...preset, ...values });
    setBusy(false);
    if (r.ok) { onCreated(r.record); return; }
    if (r.duplicate) { setError(duplicateText || (isCn ? "该邮箱已存在" : "That email already exists")); return; }
    setError(isCn ? "创建失败，请重试" : "Could not create the entry");
  };

  return (
    <form className="create-panel" onSubmit={submit} style={{ borderTop: "1px solid var(--line)", padding: "18px 0", marginTop: 12 }}>
      <div className="cap" style={{ marginBottom: 10 }}>{isCn ? "新建条目" : "New entry"}</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
        {fields.map((f) => (
          <label key={f.name} style={{ display: "block", minWidth: f.wide ? 260 : 160, flex: f.wide ? "1 1 260px" : "0 0 auto" }}>
            <span className="cap" style={{ display: "block", marginBottom: 4 }}>{(isCn ? f.labelCn || f.label : f.label) + (f.required ? " *" : "")}</span>
            <input
              type={f.type || "text"}
              value={values[f.name]}
              onChange={(ev) => set(f.name, ev.target.value)}
              placeholder={f.placeholder || ""}
              autoComplete="off"
              style={{ width: "100%" }}
            />
          </label>
        ))}
      </div>
      {error ? <div className="cap" style={{ color: "#b00", marginTop: 10 }}>{error}</div> : null}
      <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
        <button className="btn" type="submit" disabled={busy}>{busy ? (isCn ? "创建中…" : "Creating…") : (isCn ? "创建" : "Create")}</button>
        <button className="btn ghost" type="button" onClick={onCancel} disabled={busy}>{isCn ? "取消" : "Cancel"}</button>
      </div>
    </form>
  );
}
