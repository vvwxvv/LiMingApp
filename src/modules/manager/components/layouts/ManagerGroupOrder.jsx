"use client";

import React from "react";
import { GROUP_TYPES, labelForType, normalizeTypeKey } from "@/modules/manager/utils/groupTypes";

/**
 * ManagerGroupOrder — reorder the groups a collection is grouped by.
 *
 * Order lives in the site Meta document (groupOrder[collectionKey]), so the
 * manager and the public site read one list. Keys are canonical ("solo",
 * "experiences"), never display text, so CN and EN share a single order.
 */
export default function ManagerGroupOrder({ isCn, presentKeys = [], order = [], onChange }) {
  const keys = [...new Set([...order.filter((k) => typeof k === "string"), ...presentKeys])];
  const label = (k) => labelForType(k, isCn) || k;
  const move = (key, to) => {
    const list = keys.filter((k) => k !== key);
    list.splice(Math.max(0, Math.min(list.length, to - 1)), 0, key);
    onChange?.(list);
  };
  if (!keys.length) return null;
  return (
    <div className="cell">
      <label className="cap">{isCn ? "组顺序" : "Group order"}</label>
      <ul className="group-order" aria-label={isCn ? "组顺序" : "Group order"}>
        {keys.map((k, i) => (
          <li key={k} className="group-order-item">
            <span className="n cap">{String(i + 1).padStart(2, "0")}</span>
            <span className="t">{label(k)}</span>
            <select
              aria-label={(isCn ? "把 " : "Move ") + label(k) + (isCn ? " 移到" : " to")}
              value={i + 1}
              onChange={(e) => move(k, Number(e.target.value))}
            >
              {keys.map((_, n) => (
                <option key={n} value={n + 1}>{n + 1}</option>
              ))}
            </select>
          </li>
        ))}
      </ul>
    </div>
  );
}

export { GROUP_TYPES, normalizeTypeKey };
