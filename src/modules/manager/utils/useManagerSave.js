"use client";

import { useCallback, useRef, useState } from "react";

/** Human wording only — server text goes to the console, never to the user. */
export const SAVE_TEXT = {
  ok: "已保存",
  auth: "登录已过期，请重新登录后再保存",
  net: "网络连接失败，内容还在，请稍后重试",
  other: "保存失败，请重试",
  dup: "该邮箱已存在",
  busy: "操作太频繁，请等几秒再试",
};

/**
 * useManagerSave — one save path for every manager editor.
 *
 * Sends ONLY the changed fields (a whole-row PUT used to be dropped server-side).
 * Reports through `toast`: success flashes once, a no-op change says nothing,
 * failures explain themselves in plain words and the user keeps their input.
 */
export default function useManagerSave() {
  const [toast, setToast] = useState("");
  const timer = useRef(null);

  const say = useCallback((m) => {
    if (!m) return;
    setToast(m);
    if (typeof window !== "undefined") {
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setToast(""), 2400);
    }
  }, []);

  const save = useCallback(async (url, patch, options = {}) => {
    if (!patch || !Object.keys(patch).length) return { ok: true, unchanged: true };
    try {
      const res = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Origin: window.location.origin },
        body: JSON.stringify(patch),
      });
      if (res.status === 401 || res.status === 403) { if (!options.quiet) say(SAVE_TEXT.auth); return { ok: false, status: res.status }; }
      // 429 is not a failure the user can fix by retrying harder: say what it is.
      if (res.status === 429) { if (!options.quiet) say(SAVE_TEXT.busy); return { ok: false, status: 429 }; }
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        console.error("[save]", res.status, body);
        if (!options.quiet) say(SAVE_TEXT.other);
        return { ok: false, status: res.status };
      }
      const json = await res.json().catch(() => ({}));
      if (json.modified === false) return { ok: true, unchanged: true };
      if (!options.quiet) say(SAVE_TEXT.ok);
      return { ok: true, modified: true };
    } catch (err) {
      console.error("[save] network", err);
      if (!options.quiet) say(SAVE_TEXT.net);
      return { ok: false, network: true };
    }
  }, [say]);

  const create = useCallback(async (url, body) => {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", Origin: window.location.origin },
        body: JSON.stringify(body),
      });
      const json = await res.json().catch(() => ({}));
      if (res.status === 401 || res.status === 403) { say(SAVE_TEXT.auth); return { ok: false, status: res.status }; }
      if (res.status === 429) { say(SAVE_TEXT.busy); return { ok: false, status: 429 }; }
      if (res.status === 409 || /duplicate|already exists|已存在/i.test(json.message || "")) {
        return { ok: false, duplicate: true };
      }
      if (!res.ok) { console.error("[create]", res.status, json); say(SAVE_TEXT.other); return { ok: false, status: res.status }; }
      return { ok: true, record: json.data || json };
    } catch (err) {
      console.error("[create] network", err);
      say(SAVE_TEXT.net);
      return { ok: false, network: true };
    }
  }, [say]);

  const remove = useCallback(async (url, text = {}) => {
    try {
      const res = await fetch(url, { method: "DELETE", headers: { Origin: window.location.origin } });
      if (res.status === 401 || res.status === 403) { say(SAVE_TEXT.auth); return { ok: false, status: res.status }; }
      if (res.status === 429) { say(SAVE_TEXT.busy); return { ok: false, status: 429 }; }
      if (!res.ok) { const b = await res.json().catch(() => ({})); console.error("[delete]", res.status, b); say(text.fail || "删除失败，请重试"); return { ok: false, status: res.status }; }
      say(text.done || "已删除");
      return { ok: true };
    } catch (err) {
      console.error("[delete] network", err);
      say(SAVE_TEXT.net);
      return { ok: false, network: true };
    }
  }, [say]);

  return { toast, say, save, create, remove };
}
