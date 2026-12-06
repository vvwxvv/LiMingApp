"use client";
import React, { useEffect, useRef, useState } from "react";
import { useAutoSave, AUTO_SAVE_MINUTES } from "@/hooks/useAutoSave";

const MEXL_CSS = ".mexl{color:var(--ink);font-family:var(--sans);font-size:14px;background:var(--paper)}\n.mexl-head{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px 0;border-bottom:1px solid var(--ink);margin-bottom:12px;flex-wrap:wrap}\n.mexl-title{font-family:var(--mono);font-size:12px;letter-spacing:.16em;text-transform:uppercase;font-weight:700}\n.mexl-tools{display:flex;align-items:center;gap:14px}\n.mexl-int{font-family:var(--mono);font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--mute);display:inline-flex;align-items:center;gap:8px}\n.mexl-int select{border:0;border-bottom:1px solid var(--soft);background:transparent;font:inherit;color:var(--ink);outline:0;padding:2px 0}\n.mexl-status{font-family:var(--mono);font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--mute)}\n.mexl-status.saved{color:var(--success)}\n.mexl-status.saving{color:var(--ink)}\n.mexl-scroll{overflow:auto;max-height:70vh;border:1px solid var(--ink)}\n.mexl-table{border-collapse:collapse;width:100%;min-width:max-content}\n.mexl-table th,.mexl-table td{border:1px solid var(--line);padding:4px 8px;font-size:13px;white-space:nowrap;background:var(--paper)}\n.mexl-table thead th{position:sticky;top:0;z-index:2;border-bottom:1px solid var(--ink);font-family:var(--mono);font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--mute);text-align:left;padding:6px 12px}\n.mexl-id{position:sticky;left:0;z-index:1;background:var(--paper);border-right:1px solid var(--ink);width:44px;text-align:center;font-family:var(--mono);font-size:11px;color:var(--mute)}\n.mexl-frozen{position:sticky;left:44px;z-index:1;background:var(--paper);box-shadow:2px 0 0 var(--line)}\n.mexl-table thead th.mexl-frozen,.mexl-table thead th.mexl-id{z-index:3}\n.mexl-view{min-height:20px;min-width:120px;padding:4px 2px;cursor:cell;overflow:hidden;text-overflow:ellipsis;max-width:340px}\n.mexl-view:hover{outline:1px solid var(--soft)}\n.mexl-table input,.mexl-table select,.mexl-table textarea{border:0;border-bottom:1px solid var(--soft);background:transparent;width:100%;min-width:140px;padding:4px 0;font:inherit;color:var(--ink);outline:0;resize:vertical}\n.mexl-table input:focus,.mexl-table select:focus,.mexl-table textarea:focus{border-bottom-color:var(--ink);background:var(--wash)}";

function Cell({ field, value, onChange }) {
  const [editing, setEditing] = useState(false);
  const [local, setLocal] = useState(value == null ? "" : value);
  const ref = useRef(null);

  const display = value == null || value === "" ? "" : String(value);

  const start = () => {
    setLocal(value == null ? "" : value);
    setEditing(true);
  };

  const commit = () => {
    setEditing(false);
    const next = local == null ? "" : local;
    if (onChange && String(next) !== String(value == null ? "" : value)) onChange(next);
  };

  useEffect(() => {
    if (editing && ref.current) {
      ref.current.focus();
      if (typeof ref.current.select === "function" && field.type !== "textarea") ref.current.select();
    }
  }, [editing, field.type]);

  if (!editing) {
    return <div className="mexl-view" title={display} onDoubleClick={start}>{display || " "}</div>;
  }

  if (field.type === "select") {
    return (
      <select ref={ref} value={local} onChange={(e) => setLocal(e.target.value)} onBlur={commit}
        onKeyDown={(e) => { if (e.key === "Enter") commit(); if (e.key === "Escape") setEditing(false); }}>
        <option value="">—</option>
        {(field.options || []).map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    );
  }
  if (field.type === "textarea") {
    return (
      <textarea ref={ref} rows={2} value={local} onChange={(e) => setLocal(e.target.value)} onBlur={commit}
        onKeyDown={(e) => { if (e.key === "Escape") setEditing(false); }} />
    );
  }
  return (
    <input ref={ref} type={field.type === "number" ? "number" : "text"} value={local}
      onChange={(e) => setLocal(e.target.value)} onBlur={commit}
      onKeyDown={(e) => { if (e.key === "Enter") commit(); if (e.key === "Escape") setEditing(false); }} />
  );
}

export default function ManagerExcelEditLayout({
  title = "Excel Edit",
  fields = [],
  rows = [],
  onChange,
  onSave,
  dirty = false,
  minutes = 5,
  onMinutesChange,
  sortBy,
  sortOptions,
  onSortChange,
}) {
  const { status, lastSavedAt } = useAutoSave(dirty, minutes, onSave);
  const time = lastSavedAt ? lastSavedAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";

  const titleKey = fields.find((f) => f.key === "title")?.key || fields[0]?.key;

  return (
    <div className="mexl">
      <style dangerouslySetInnerHTML={{ __html: MEXL_CSS }} />
      <div className="mexl-head">
        <span className="mexl-title">{title}</span>
        <div className="mexl-tools">
          {sortOptions?.length > 1 && (
            <label className="mexl-int">
              Sort
              <select value={sortBy} onChange={(e) => onSortChange?.(e.target.value)}>
                {sortOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </label>
          )}
          <label className="mexl-int">
            Autosave
            <select value={minutes} onChange={(e) => onMinutesChange?.(Number(e.target.value))}>
              {AUTO_SAVE_MINUTES.map((m) => <option key={m} value={m}>{m} min</option>)}
            </select>
          </label>
          <span className={"mexl-status " + status}>
            {status === "saved" ? "Saved " + time : status === "saving" ? "Saving…" : "Unsaved"}
          </span>
        </div>
      </div>
      <div className="mexl-scroll">
        <table className="mexl-table">
          <thead>
            <tr>
              <th className="mexl-id">#</th>
              {fields.map((f) => (
                <th key={f.key} className={f.key === titleKey ? "mexl-frozen" : ""}>{f.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={row.id}>
                <td className="mexl-id">{i + 1}</td>
                {fields.map((f) => (
                  <td key={f.key} className={f.key === titleKey ? "mexl-frozen" : ""}>
                    <Cell field={f} value={row[f.key]} onChange={(v) => onChange?.(row.id, f.key, v)} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
