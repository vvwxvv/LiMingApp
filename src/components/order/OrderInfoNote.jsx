"use client";

/**
 * OrderInfoNote — reference-style bordered 3-column info box.
 * Columns: How it works / Where it shows / Good to know, each a numbered list.
 * White, hairline borders, no black fills. Collapsible header.
 */

import React from "react";
import { Info } from "lucide-react";
import { orderInfoFor } from "@/components/order/orderInfo";

const txt = (entry, isCn) => (entry ? (isCn ? entry.cn : entry.en) : "");

function Col({ label, items, isCn }) {
  if (!items?.length) return <div className="ordinfo-col" />;
  return (
    <div className="ordinfo-col">
      <div className="ordinfo-cap">{label}</div>
      <ol className="ordinfo-ol">
        {items.map((e, i) => <li key={i}><span>{txt(e, isCn)}</span></li>)}
      </ol>
    </div>
  );
}

export default function OrderInfoNote({ orderKey, entity = "image", isCn = false }) {
  const info = orderInfoFor(orderKey, entity);
  if (!info) return null;

  return (
    <section className="ordinfo" aria-label={txt(info.title, isCn)}>
      <div className="ordinfo-head">
        <Info size={14} aria-hidden="true" />
        <span className="ordinfo-title">{txt(info.title, isCn)}</span>
      </div>
      {info.intro ? <p className="ordinfo-intro">{txt(info.intro, isCn)}</p> : null}
      <div className="ordinfo-grid">
        <Col label={isCn ? "排序逻辑" : "How it works"} items={info.how} isCn={isCn} />
        <Col label={isCn ? "影响哪些页面" : "Where it shows"} items={info.where} isCn={isCn} />
        <Col label={isCn ? "注意" : "Good to know"} items={info.notes} isCn={isCn} />
      </div>
    </section>
  );
}
