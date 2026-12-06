"use client";

/**
 * InstallPrompt — one quiet line offering the archive as an app.
 *
 * Only appears when the browser actually offers installation
 * (beforeinstallprompt fires: Chrome / Edge / Samsung). iOS Safari has no such
 * event, so nothing is shown there rather than a hint nobody can act on.
 *
 * Dismissal is remembered for 30 days; the banner is a suggestion, not a nag.
 */

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const DISMISS_KEY = "app-install-dismissed-at";
const DISMISS_DAYS = 30;

function recentlyDismissed() {
  try {
    const at = Number(localStorage.getItem(DISMISS_KEY) || 0);
    if (!at) return false;
    return Date.now() - at < DISMISS_DAYS * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
}

export default function InstallPrompt({ isCn = false }) {
  const [event, setEvent] = useState(null);
  const [visible, setVisible] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    if (recentlyDismissed()) return undefined;
    const onPrompt = (e) => {
      e.preventDefault();
      setEvent(e);
      setVisible(true);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  // Never cover the manager screens — those are work, not browsing.
  if (pathname && pathname.startsWith("/manager")) return null;
  if (!visible || !event) return null;

  const dismiss = () => {
    try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch { /* private mode */ }
    setVisible(false);
  };

  const install = async () => {
    try {
      event.prompt();
      await event.userChoice;
    } catch {
      /* user cancelled or the browser withdrew the prompt */
    }
    dismiss();
  };

  return (
    <div
      className="install-prompt"
      role="dialog"
      aria-label={isCn ? "安装应用" : "Install app"}
      style={{
        position: "fixed",
        left: "var(--space-3, 16px)",
        bottom: "var(--space-3, 16px)",
        zIndex: 1400,
        display: "flex",
        alignItems: "center",
        gap: "var(--space-2, 8px)",
        padding: "10px 14px",
        background: "var(--color-bg)",
        color: "var(--color-fg)",
        border: "1px solid var(--color-border)",
        maxWidth: "min(92vw, 360px)",
      }}
    >
      <span style={{ fontSize: "var(--font-size-xs)", lineHeight: 1.5 }}>
        {isCn ? "把作品档案装到桌面？" : "Keep the archive on your home screen?"}
      </span>
      <button
        type="button"
        onClick={install}
        style={{ fontSize: "var(--font-size-2xs)", letterSpacing: "0.14em", textTransform: "uppercase", background: "none", border: "none", padding: "4px 6px", cursor: "pointer", color: "inherit", fontWeight: 700 }}
      >
        {isCn ? "安装" : "Install"}
      </button>
      <button
        type="button"
        onClick={dismiss}
        aria-label={isCn ? "暂不安装" : "Not now"}
        style={{ fontSize: "var(--font-size-2xs)", letterSpacing: "0.14em", textTransform: "uppercase", background: "none", border: "none", padding: "4px 6px", cursor: "pointer", color: "inherit", opacity: 0.5 }}
      >
        {isCn ? "暂不" : "Not now"}
      </button>
    </div>
  );
}

