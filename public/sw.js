/*
 * Service worker — installable shell for the archive.
 *
 * Scope is deliberately small: static assets are cache-first, navigations are
 * network-first with an offline fallback page. API responses are never cached
 * (content changes from the manager must not be served stale from a phone), and
 * non-GET requests pass straight through.
 */

const CACHE = "liming-shell-v2";
const OFFLINE = "/offline.html";
const PRECACHE = [OFFLINE, "/favicon.ico", "/icon-192x192.png", "/manifest.json"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  // The manager is authenticated and server-rendered: never answer a manager
  // navigation from the offline shell. Serving /offline.html there looked like
  // "the redirect is broken" while the real cause was an unreachable dev server.
  if (url.pathname === "/manager" || url.pathname.startsWith("/manager/")) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(() =>
        caches.match(OFFLINE).then((hit) => hit || new Response("Offline", { status: 503 }))
      )
    );
    return;
  }

  if (url.pathname.startsWith("/_next/static/") || /\.(png|jpg|jpeg|webp|avif|svg|ico|woff2?)$/i.test(url.pathname)) {
    event.respondWith(
      caches.match(request).then((hit) => {
        if (hit) return hit;
        return fetch(request).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return res;
        });
      })
    );
  }
});

