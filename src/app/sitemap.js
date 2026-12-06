/**
 * sitemap.js — /sitemap.xml
 *
 * The public surface is fixed (one artist, a handful of routes), so the list is
 * declared here instead of being crawled from the database. Dynamic detail
 * pages (/artworks/[slug], /exhibitions/[slug]) are intentionally NOT listed:
 * they are client-rendered from local data, and a sitemap full of pages that
 * 404 in a fresh install is worse than no sitemap.
 *
 * Base URL comes from NEXT_PUBLIC_APP_WEBSIT_FULL_ADDRESS so each deployment
 * publishes its own domain automatically.
 */
const ROUTES = [
  ["/", 1.0],
  ["/artworks", 0.9],
  ["/artworks/archive", 0.6],
  ["/exhibitions", 0.9],
  ["/news", 0.7],
  ["/about", 0.7],
  ["/resume", 0.6],
  ["/contact", 0.5],
  ["/archive", 0.5],
];

const base = () => {
  const raw = process.env.NEXT_PUBLIC_APP_WEBSIT_FULL_ADDRESS || "http://localhost:3000";
  return String(raw).replace(/\/+$/, "");
};

export default function sitemap() {
  const now = new Date();
  return ROUTES.map(([path, priority]) => ({
    url: base() + path,
    lastModified: now,
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority,
  }));
}
