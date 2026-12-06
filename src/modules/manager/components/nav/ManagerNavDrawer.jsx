"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getManagerSections } from "@/lib/managerMenu";
import useSiteMeta from "@/hooks/useSiteMeta";


const pad = (n) => String(n).padStart(2, "0");

const NAV_CSS = "/* ===== managerNav.css ===== */\r\n/* Manager side drawer 鈥?matching the reference. Scoped under .mn. */\r\n.mn{--w:380px;--pad:28px;--ease:cubic-bezier(.2,.8,.2,1)}\r\n.mn .cap{font-family:var(--font-mono,monospace);font-size:10px;letter-spacing:.18em;text-transform:uppercase}\r\n.mn .scrim{position:fixed;inset:0;background:rgba(10,10,10,.18);backdrop-filter:blur(3px);opacity:0;pointer-events:none;transition:.4s var(--ease);z-index:90}\r\n.mn.open .scrim{opacity:1;pointer-events:auto}\r\n.mn .nav{position:fixed;top:0;left:0;height:100%;width:var(--w);max-width:100vw;background:var(--paper);border-right:1px solid var(--ink);display:flex;flex-direction:column;z-index:100;transform:translateX(-101%);transition:transform .45s var(--ease)}\r\n.mn.open .nav{transform:none}\r\n.mn .nhead{height:72px;flex:none;display:flex;align-items:center;gap:18px;padding:0 var(--pad);border-bottom:1px solid var(--ink)}\r\n.mn .mark{width:28px;height:28px;flex:none;display:block}\r\n.mn .mark rect{fill:var(--paper);stroke:var(--ink);stroke-width:1.2;transition:fill .3s}\r\n.mn .mark rect:first-child{fill:var(--ink)}\r\n.mn .mark:hover rect:first-child{fill:var(--paper)}\r\n.mn .mark:hover rect:nth-child(4){fill:var(--ink)}\r\n.mn .ntitle{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px}\r\n.mn .ntitle b{font-family:var(--font-mono,monospace);font-weight:500;font-size:16px;letter-spacing:.32em;text-transform:uppercase}\r\n.mn .ntitle span{color:var(--mute)}\r\n.mn .hbtn{width:34px;height:34px;display:grid;place-items:center;border:1px solid transparent;transition:.2s;flex:none;background:none;color:var(--ink);cursor:pointer}\r\n.mn .hbtn:hover{border-color:var(--ink)}\r\n.mn .x{position:relative}\r\n.mn .x::before,.mn .x::after{content:\"\";position:absolute;left:8px;top:50%;width:18px;height:1px;background:var(--ink);transform:rotate(45deg)}\r\n.mn .x::after{transform:rotate(-45deg)}\r\n.mn .status{display:flex;align-items:center;gap:14px;padding:11px var(--pad);border-bottom:1px solid var(--line);color:var(--mute);flex:none;white-space:nowrap}\r\n.mn .live{display:flex;align-items:center;gap:7px;color:var(--ink)}\r\n.mn .live::before{content:\"\";width:6px;height:6px;border-radius:50%;background:var(--ink)}\r\n.mn .status .sp{flex:1}\r\n.mn .lang{display:flex;gap:6px}\r\n.mn .lang button{color:var(--soft);font-family:var(--font-mono,monospace);font-size:10px;letter-spacing:.12em;background:none;border:0;cursor:pointer;padding:0}\r\n.mn .lang button.on{color:var(--ink);text-decoration:underline;text-underline-offset:4px}\r\n.mn .search{margin:20px var(--pad) 6px;height:46px;border:1px solid var(--line);display:flex;align-items:center;gap:12px;padding:0 6px 0 14px;transition:border-color .2s;flex:none}\r\n.mn .search:focus-within{border-color:var(--ink)}\r\n.mn .search svg{width:15px;height:15px;stroke:var(--mute);fill:none;stroke-width:1.3;flex:none}\r\n.mn .search input{flex:1;min-width:0;border:0;outline:0;background:none;font-size:15px;font-weight:300;color:var(--ink)}\r\n.mn .search input::placeholder{color:var(--soft)}\r\n.mn .kbd{font-family:var(--font-mono,monospace);font-size:10px;border:1px solid var(--line);padding:3px 8px;color:var(--mute)}\r\n.mn .secs{flex:1;overflow-y:auto;overflow-x:hidden;padding-bottom:24px;scrollbar-width:thin}\r\n.mn .sec{border-bottom:1px solid var(--line);margin:0 var(--pad)}\r\n.mn .shead{width:100%;display:grid;grid-template-columns:22px auto 1fr auto 12px;align-items:center;gap:14px;padding:28px 0 12px;text-align:left;background:none;border:0;cursor:pointer;color:var(--ink)}\r\n.mn .sno{font-family:var(--font-mono,monospace);font-size:10px;color:var(--soft);transition:color .3s}\r\n.mn .sname{font-weight:300;font-size:24px;letter-spacing:-.03em;line-height:1;white-space:nowrap}\r\n.mn .sname small{margin-left:10px;color:var(--mute);vertical-align:middle;font-size:9.5px}\r\n.mn .gline{height:1px;background:var(--line);transition:background .3s}\r\n.mn .shead:hover .gline{background:var(--ink)}\r\n.mn .scount{font-family:var(--font-mono,monospace);font-size:10px;color:var(--mute)}\r\n.mn .gplus{width:12px;height:12px;position:relative}\r\n.mn .gplus::before,.mn .gplus::after{content:\"\";position:absolute;left:0;top:50%;width:12px;height:1px;background:var(--ink);transition:transform .35s var(--ease)}\r\n.mn .sec.closed .gplus::after{transform:rotate(90deg)}\r\n.mn .sbody{display:grid;grid-template-rows:1fr;transition:grid-template-rows .4s var(--ease)}\r\n.mn .sec.closed .sbody{grid-template-rows:0fr}\r\n.mn .sin{overflow:hidden;min-height:0;margin:0 calc(var(--pad) * -1)}\r\n.mn .spacer{height:14px}\r\n.mn .item{position:relative;display:grid;grid-template-columns:28px 1fr auto 14px;align-items:center;gap:12px;height:44px;padding:0 var(--pad);transition:background .2s,color .2s;text-decoration:none;color:var(--ink)}\r\n.mn .tick{height:1px;width:16px;background:var(--soft);transition:width .3s var(--ease),background .3s}\r\n.mn .item:hover .tick,.mn .item.on .tick{width:28px;background:var(--ink)}\r\n.mn .label{display:flex;align-items:baseline;gap:10px;min-width:0;white-space:nowrap;overflow:hidden}\r\n.mn .label .pri{font-size:14px;letter-spacing:.01em}\r\n.mn .label .sec2{font-family:var(--font-mono,monospace);font-size:9.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--mute);overflow:hidden;text-overflow:ellipsis}\r\n.mn .cnt{font-family:var(--font-mono,monospace);font-size:11px;color:var(--mute);font-variant-numeric:tabular-nums}\r\n.mn .arr{font-family:var(--font-mono,monospace);font-size:13px;opacity:0;transform:translateX(-8px);transition:.3s var(--ease)}\r\n.mn .item:hover .arr{opacity:1;transform:none}\r\n.mn .item.on{background:var(--wash);color:var(--ink)}.mn .item:hover{background:var(--wash);animation:mn-shake .28s ease-in-out}.mn .item:hover .label .pri{text-decoration:underline;text-underline-offset:4px}@keyframes mn-shake{0%,100%{transform:translateX(0)}35%{transform:translateX(-1px)}70%{transform:translateX(1px)}\r\n.mn .item.on .tick{background:var(--ink)}\r\n.mn .item.on .sec2,.mn .item.on .cnt{color:var(--mute)}\r\n.mn .item.on .arr{opacity:1;transform:none}\r\n.mn .none{padding:60px var(--pad);color:var(--mute)}\r\n.mn .none b{display:block;font-weight:300;font-size:30px;color:var(--ink);letter-spacing:-.03em;margin-bottom:10px}\r\n.mn .nfoot{flex:none;border-top:1px solid var(--ink)}\r\n.mn .user{display:grid;grid-template-columns:40px 1fr auto;align-items:center;gap:14px;padding:14px var(--pad)}\r\n.mn .ava{width:40px;height:40px;background:var(--ink);color:var(--paper);display:grid;place-items:center;font-size:15px}\r\n.mn .who{min-width:0}\r\n.mn .who b{display:block;font-weight:500;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\r\n.mn .who span{color:var(--mute);display:block;margin-top:5px}\r\n.mn .btn{font-family:var(--font-mono,monospace);font-size:10px;letter-spacing:.16em;text-transform:uppercase;padding:10px 14px;border:1px solid transparent;transition:.2s;white-space:nowrap;background:none;color:var(--ink);cursor:pointer}\r\n.mn .btn:hover{background:var(--wash);color:var(--ink);text-decoration:underline;text-underline-offset:3px;border-color:transparent;font-weight:700;animation:mgr-shake .28s ease-in-out;}\r\n@media (prefers-reduced-motion:reduce){.mn *{transition:none!important;animation:none!important}}";

/**
 * ManagerNavDrawer — the grouped manager side drawer (header mark, status band,
 * search, numbered sections, tick/label/count items, user footer).
 */
/**
 * ManagerNavDrawer — the manager menu.
 *
 * The section list is resolved HERE, from the stored manager menu, so every
 * layout gets identical navigation by construction. A caller may still pass its
 * own sections, but an empty array is treated as "use the shared menu": that is
 * what silently blanked the bibliography and resume drawers ("No results").
 */
export default function ManagerNavDrawer({ sections, open, onClose, isCn, pathname = "", brandName = "Manager" }) {
  const { meta } = useSiteMeta();
  const sharedSections = useMemo(
    () => getManagerSections(Boolean(isCn), meta?.menu),
    [isCn, meta]
  );
  const sectionList =
    Array.isArray(sections) && sections.length ? sections : sharedSections;
  const [q, setQ] = useState("");
  const [closed, setClosed] = useState(new Set());
  const query = q.trim().toLowerCase();

  // eslint-disable-next-line react-hooks/set-state-in-effect -- clear query on close
  useEffect(() => { if (!open) setQ(""); }, [open]);

  const visible = useMemo(() => {
    if (!query) return sectionList;
    return sectionList
      .map((s) => ({ ...s, items: s.items.filter((it) => (it.label || "").toLowerCase().includes(query) || (it.key || "").toLowerCase().includes(query) || (it.href || "").toLowerCase().includes(query)) }))
      .filter((s) => s.items.length);
  }, [sectionList, query]);

  const isActive = (href) => pathname === href || (href && pathname.startsWith(href + "/"));

  const signOut = () => {
    fetch("/api/auth/logout", { method: "POST" }).catch(() => {}).finally(() => { window.location.href = window.location.origin + "/manager"; });
  };

  return (
    <div className={"mn" + (open ? " open" : "")}>
      <style dangerouslySetInnerHTML={{ __html: NAV_CSS }} />
      <div className="scrim" onClick={onClose} />
      <aside className="nav" aria-label={isCn ? "主导航" : "Manager navigation"} aria-hidden={!open}>
        <header className="nhead">
          <svg className="mark" viewBox="0 0 28 28" aria-hidden><rect x="1" y="1" width="11" height="11" /><rect x="16" y="1" width="11" height="11" /><rect x="1" y="16" width="11" height="11" /><rect x="16" y="16" width="11" height="11" /></svg>
          <div className="ntitle"><b>Manager</b><span className="cap">{isCn ? "工作室 CMS · v2.4" : "Studio CMS · v2.4"}</span></div>
          <button className="hbtn x" onClick={onClose} aria-label={isCn ? "关闭菜单" : "Close menu"} />
        </header>

        <label className="search">
          <svg viewBox="0 0 16 16"><circle cx="7" cy="7" r="5" /><path d="M11 11l3.5 3.5" /></svg>
          <input type="text" placeholder={isCn ? "跳转到…" : "Jump to…"} autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} />
          <span className="kbd">/</span>
        </label>

        <nav className="secs">
          {visible.length === 0 && <div className="none"><b>{isCn ? "无结果" : "No results"}</b><span className="cap">{isCn ? "没有匹配" : "No match"}</span></div>}
          {visible.map((s, i) => {
            const isClosed = closed.has(s.key) && !query;
            return (
              <section className={"sec" + (isClosed ? " closed" : "")} key={s.key || i}>
                <button className="shead" onClick={() => setClosed((c) => { const n = new Set(c); if (n.has(s.key)) n.delete(s.key); else n.add(s.key);; return n; })} aria-expanded={!isClosed}>
                  <span className="sno">{pad(i + 1)}</span>
                  <span className="sname">{s.label}</span>
                  <span className="gline" />
                  <span className="scount">{pad(s.items.length)}</span>
                  <span className="gplus" />
                </button>
                <div className="sbody"><div className="sin">
                  {s.items.map((it) => (
                    <Link key={(it.href || "") + (it.label || "")} href={it.href} className={"item" + (isActive(it.href) ? " on" : "")} onClick={onClose} aria-current={isActive(it.href) ? "page" : undefined}>
                      <span className="tick" />
                      <span className="label"><span className="pri">{it.label}</span>{it.key && <span className="sec2">{it.key}</span>}</span>
                      <span className="cnt">{it.count != null ? it.count : "—"}</span>
                      <span className="arr">→</span>
                    </Link>
                  ))}
                  <div className="spacer" />
                </div></div>
              </section>
            );
          })}
        </nav>

        <footer className="nfoot">
          <div className="user">
            <div className="ava">{String(brandName || "N").slice(0, 1).toUpperCase()}</div>
            <div className="who"><b>{isCn ? "工作室管理员" : "Studio Admin"}</b><span className="cap">{isCn ? "编辑 · Editor" : "Editor"}</span></div>
            <button className="btn" onClick={signOut}>{isCn ? "退出登录" : "Sign out"}</button>
          </div>
        </footer>
      </aside>
    </div>
  );
}
