"use client";

import React, { useEffect, useRef, useState } from "react";
import "./dropdown.css";

/**
 * Dropdown — self-contained select for the editorial manager toolbar.
 * options: [{ value, label: string | { en, cn } }]
 */
export default function Dropdown({ label, value, options = [], onChange, isCn, style, dataTip }) {
  const lab = (o) => (o && typeof o.label === "object" ? (isCn ? o.label.cn : o.label.en) : o?.label || "");
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("pointerdown", onDown, true); document.removeEventListener("keydown", onKey); };
  }, [open]);

  const cur = options.find((o) => o.value === value) || options[0];

  return (
    <div className="ui-dd" ref={ref} style={style}>
      <label>{label}</label>
      <button type="button" className="ui-dd-trigger" aria-haspopup="listbox" aria-expanded={open} data-tip={dataTip} onClick={() => setOpen(!open)}>
        <span className="ui-dd-value">{lab(cur)}</span>
        <span className="ui-dd-chev" aria-hidden>▾</span>
      </button>
      {open && (
        <ul className="ui-dd-menu" role="listbox">
          {options.map((o) => (
            <li key={o.value} className={"ui-dd-opt" + (o.value === value ? " sel" : "")} data-label={lab(o)} role="option" aria-selected={o.value === value}
              onClick={() => { onChange(o.value); setOpen(false); }}>{lab(o)}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
