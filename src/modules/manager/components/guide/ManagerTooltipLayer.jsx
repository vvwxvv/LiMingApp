"use client";

import { useEffect } from "react";
import TIPS from "@/data/manager_guide_tooltips.json";

/**
 * ManagerTooltipLayer
 *
 * One global hover-hint layer for the manager.
 *
 * Every hint text lives in src/data/manager_guide_tooltips.json so it can be
 * edited without touching a component:
 *   tooltips -> explicit keys used by controls that pass data-tip={tip("key", isCn)}
 *   labels   -> matched automatically against a control aria-label or visible
 *               text, so ordinary buttons get a hint for free
 *
 * Why a layer instead of a CSS ::after: a pseudo-element is painted inside its
 * ancestor stacking context, so a later section drew over the hint and cut off
 * its first line. This layer is fixed-position, always below the control and
 * clamped to the viewport, so it can never cover the control it describes.
 */

const DELAY_MS = 260;
const GAP = 8;
const EDGE = 10;

const CSS = [
  ".mgr-tip{position:fixed;left:0;top:0;z-index:9000;box-sizing:border-box;",
  "  max-width:300px;padding:7px 10px;border-radius:7px;",
  "  background:#fff;color:#111;border:1px solid rgba(0,0,0,.15);",
  "  box-shadow:0 8px 24px rgba(0,0,0,.13),0 1px 2px rgba(0,0,0,.06);",
  "  font:400 11.5px/1.45 var(--font-sans, ui-sans-serif, system-ui, sans-serif);",
  "  letter-spacing:.01em;text-transform:none;text-align:left;",
  "  opacity:0;transform:translateY(-3px);pointer-events:none;",
  "  transition:opacity .12s ease,transform .12s ease;",
  "  -webkit-font-smoothing:antialiased;white-space:normal;overflow-wrap:break-word}",
  ".mgr-tip[data-open=\"1\"]{opacity:1;transform:translateY(0)}",
  ".mgr-tip::after{content:\"\";position:absolute;width:9px;height:9px;background:#fff;",
  "  border-left:1px solid rgba(0,0,0,.15);border-top:1px solid rgba(0,0,0,.15);",
  "  transform:rotate(45deg);left:var(--caret,50%);margin-left:-5px;top:-5.5px}",
  ".mgr-tip[data-caret=\"0\"]::after{display:none}",
  "[data-theme=\"dark\"] .mgr-tip,.dark .mgr-tip{background:#161616;color:#f4f4f4;",
  "  border-color:rgba(255,255,255,.24);box-shadow:0 8px 24px rgba(0,0,0,.5),0 1px 2px rgba(0,0,0,.4)}",
  "[data-theme=\"dark\"] .mgr-tip::after,.dark .mgr-tip::after{background:#161616;",
  "  border-left-color:rgba(255,255,255,.24);border-top-color:rgba(255,255,255,.24)}",
  "@media (prefers-reduced-motion: reduce){.mgr-tip{transition:none;transform:none}}",
].join("\n");

// ---------- text matching ----------

const STRIP = /[\u2190-\u2193\u25be\u25bc\u21bb\u2026+\u00b7\u2022\u2014\u2013]/g;

const norm = (value) =>
  String(value || "")
    .replace(STRIP, " ")
    .replace(/\s+/g, " ")
    .replace(/^[\s\-\u2014:|]+|[\s\-\u2014:|]+$/g, "")
    .toLowerCase();

// "About ABOUT — →" reads as "about about" once the arrows are stripped; a
// repeated single word is the same label twice, so collapse it.
const dedupe = (text) => {
  const parts = text.split(" ").filter(Boolean);
  if (parts.length === 2 && parts[0] === parts[1]) return parts[0];
  // The nav rows render as "Aboutabout" once the arrows are gone.
  if (text.length % 2 === 0) {
    const half = text.slice(0, text.length / 2);
    if (half === text.slice(text.length / 2)) return half;
  }
  return text;
};

const pick = (entry, isCn) =>
  entry ? (isCn ? entry.cn || entry.en : entry.en || entry.cn) : null;

// One lookup table built from labels: the key itself, plus any extra wording a
// control might use (Chinese UI text, older English copy) from its "match" list.
// Value-shaped controls (a year, a count) cannot be listed one by one, so the
// JSON also carries patterns: the first regex that matches fills the template.
const PATTERNS = TIPS.patterns || [];

const fromPattern = (raw, isCn) => {
  const value = String(raw || "").trim();
  if (!value) return null;
  for (let i = 0; i < PATTERNS.length; i += 1) {
    let re;
    try {
      re = new RegExp(PATTERNS[i].match);
    } catch (err) {
      continue;
    }
    const hit = value.match(re);
    if (!hit) continue;
    const tpl = isCn ? PATTERNS[i].cn || PATTERNS[i].en : PATTERNS[i].en || PATTERNS[i].cn;
    if (tpl) return tpl.replace("{0}", hit[0]);
  }
  return null;
};

const LABEL_INDEX = (() => {
  const index = {};
  const labels = TIPS.labels || {};
  for (const key of Object.keys(labels)) {
    const entry = labels[key];
    index[norm(key)] = entry;
    (entry.match || []).forEach((alias) => {
      index[norm(alias)] = entry;
    });
  }
  return index;
})();

const readIsCn = () => {
  try {
    return window.localStorage.getItem("isCn") === "true";
  } catch (err) {
    return false;
  }
};

let installed = false;

export default function ManagerTooltipLayer() {
  useEffect(() => {
    if (installed) return undefined;
    installed = true;

    const root = document.createElement("div");
    root.className = "mgr-tip";
    root.id = "mgr-tip";
    root.setAttribute("role", "tooltip");
    root.setAttribute("aria-hidden", "true");
    document.body.appendChild(root);

    const style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);

    let timer = 0;
    let anchor = null;
    let current = null;
    let described = null;
    let titled = null;

    // A native title bubble would pop up next to ours after a second; move the
    // attribute aside while our card is showing, then put it back.
    const stashTitle = (el) => {
      const value = el.getAttribute("title");
      if (!value) return;
      el.setAttribute("data-mgr-title", value);
      el.removeAttribute("title");
      titled = el;
    };

    const restoreTitle = () => {
      if (!titled) return;
      const value = titled.getAttribute("data-mgr-title");
      if (value !== null) {
        titled.setAttribute("title", value);
        titled.removeAttribute("data-mgr-title");
      }
      titled = null;
    };

    const close = () => {
      root.removeAttribute("data-open");
      root.setAttribute("aria-hidden", "true");
      if (described) {
        described.removeAttribute("aria-describedby");
        described = null;
      }
      restoreTitle();
    };

    // Explicit dismissal: drop the pending timer and the visible hint.
    const hide = () => {
      window.clearTimeout(timer);
      timer = 0;
      anchor = null;
      current = null;
      close();
    };

    // Resolve a hint for a control: explicit data-tip, an explicit key, a
    // matching aria-label, or a matching visible label. Unknown controls get
    // nothing rather than a guessed sentence.
    const tipFor = (el) => {
      const isCn = readIsCn();
      const explicit = el.getAttribute("data-tip");
      if (explicit) return explicit.trim() || null;

      const key = el.getAttribute("data-tip-key");
      if (key) {
        const hit = pick(TIPS.tooltips && TIPS.tooltips[key], isCn);
        if (hit) return hit;
      }

      const aria = el.getAttribute("aria-label");
      if (aria) {
        const hit = pick(LABEL_INDEX[norm(aria)], isCn);
        if (hit) return hit;
        const shaped = fromPattern(aria, isCn);
        if (shaped) return shaped;
      }

      // Legacy controls carry their wording in title="..."; use the dictionary
      // for that value before showing the raw attribute text.
      const titleText = el.getAttribute("title");
      if (titleText) {
        const hit = pick(LABEL_INDEX[norm(titleText)], isCn);
        if (hit) return hit;
      }

      const full = String(el.innerText || el.textContent || "").trim();
      const firstLine = full.split("\n")[0].trim();
      const candidates = [firstLine, full]
        .map((value) => dedupe(norm(value)))
        .filter((value, i, arr) => value && value.length <= 34 && arr.indexOf(value) === i);

      for (let i = 0; i < candidates.length; i += 1) {
        const hit = pick(LABEL_INDEX[candidates[i]], isCn);
        if (hit) return hit;
      }
      return fromPattern(firstLine || full, isCn);
    };

    const place = (el, text) => {
      current = { el, text };
      root.textContent = text;
      root.removeAttribute("data-open");
      root.style.visibility = "hidden";
      root.style.left = "-9999px";
      root.style.top = "0px";
      const box = root.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      let left = r.left + r.width / 2 - box.width / 2;
      let top = r.bottom + GAP;
      let caret = 1;

      left = Math.min(Math.max(EDGE, left), Math.max(EDGE, vw - box.width - EDGE));

      // No room below: sit beside the control. Never above it.
      if (top + box.height > vh - EDGE) {
        const rightRoom = vw - r.right - GAP - EDGE;
        const leftRoom = r.left - GAP - EDGE;
        if (rightRoom >= box.width) {
          left = r.right + GAP;
          top = r.top;
        } else if (leftRoom >= box.width) {
          left = r.left - GAP - box.width;
          top = r.top;
        } else {
          top = Math.max(EDGE, vh - EDGE - box.height);
        }
        caret = 0;
      }

      const centre = r.left + r.width / 2 - left;
      root.style.setProperty(
        "--caret",
        Math.min(Math.max(15, centre), Math.max(15, box.width - 15)) + "px"
      );
      root.setAttribute("data-caret", String(caret));
      root.style.left = Math.round(left) + "px";
      root.style.top = Math.round(top) + "px";
      if (described && described !== el) described.removeAttribute("aria-describedby");
      if (titled && titled !== el) restoreTitle();
      stashTitle(el);
      if (el.getAttribute("aria-describedby") !== "mgr-tip") el.setAttribute("aria-describedby", "mgr-tip");
      described = el;
      root.style.visibility = "visible";
      root.setAttribute("data-open", "1");
      root.setAttribute("aria-hidden", "false");
    };

    const targetOf = (node) =>
      node && node.closest
        ? node.closest("[data-tip],button,a,[role=\"button\"]")
        : null;

    const onOver = (event) => {
      const el = targetOf(event.target);
      if (!el || el === anchor || el.classList.contains("mgr-tip")) return;
      const r = el.getBoundingClientRect();
      if (!r.width || r.height > 96 || r.width > 460) {
        if (anchor && anchor !== el) hide();
        return;
      }
      const text = tipFor(el) || el.getAttribute("title");
      if (!text) {
        // A control with no hint must also clear the previous one, otherwise a
        // stale sentence floats under the wrong element.
        if (anchor && anchor !== el) hide();
        return;
      }
      window.clearTimeout(timer);
      anchor = el;
      timer = window.setTimeout(() => {
        if (anchor === el && el.isConnected) place(el, text);
      }, DELAY_MS);
    };

    const onOut = (event) => {
      const el = targetOf(event.target);
      if (!el) return;
      const to = event.relatedTarget;
      if (to && el.contains(to)) return;
      if (anchor === el) hide();
    };

    const onKey = (event) => {
      if (event.key === "Escape") hide();
    };

    document.addEventListener("mouseover", onOver, true);
    document.addEventListener("mouseout", onOut, true);
    document.addEventListener("focusin", onOver, true);
    document.addEventListener("focusout", hide, true);
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("pointerdown", hide, true);
    const reflow = () => {
      if (!current || !current.el || !current.el.isConnected) {
        hide();
        return;
      }
      const rect = current.el.getBoundingClientRect();
      if (!rect.width || rect.bottom < 0 || rect.top > window.innerHeight) {
        hide();
        return;
      }
      place(current.el, current.text);
    };

    window.addEventListener("scroll", reflow, true);
    window.addEventListener("resize", hide);

    return () => {
      document.removeEventListener("mouseover", onOver, true);
      document.removeEventListener("mouseout", onOut, true);
      document.removeEventListener("focusin", onOver, true);
      document.removeEventListener("focusout", hide, true);
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("pointerdown", hide, true);
      window.removeEventListener("scroll", reflow, true);
      window.removeEventListener("resize", hide);
      style.remove();
      root.remove();
      installed = false;
    };
  }, []);

  return null;
}
