"use client";

import React from "react";

const TEXT = {
  auth: { cn: "登录已过期，请重新登录后再查看", en: "Session expired — sign in again to see this list" },
  busy: { cn: "请求太频繁，服务器暂时拒绝了访问，请等几秒再试", en: "Too many requests — wait a few seconds, then try again" },
  net: { cn: "网络连接失败，没有取到数据", en: "Network error — nothing was loaded" },
  other: { cn: "加载失败，请重试", en: "Could not load this list" },
};

/** Shown in place of the table when a list request failed. Never render an empty table instead. */
export default function ManagerLoadState({ isCn, error, onRetry }) {
  const t = TEXT[error] || TEXT.other;
  return (
    <div style={{ padding: "48px 0", maxWidth: 460 }}>
      <div className="cap" style={{ marginBottom: 10 }}>{isCn ? "未加载" : "Not loaded"}</div>
      <p style={{ fontSize: 16, lineHeight: 1.5, marginBottom: 18 }}>{isCn ? t.cn : t.en}</p>
      <button className="btn" onClick={onRetry}>{isCn ? "重试" : "Try again"}</button>
    </div>
  );
}
