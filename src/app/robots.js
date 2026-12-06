/**
 * robots.js — /robots.txt
 *
 * Generated (not static) so the Sitemap line always points at the deployment's
 * own domain instead of a hard-coded localhost.
 */
const base = () => {
  const raw = process.env.NEXT_PUBLIC_APP_WEBSIT_FULL_ADDRESS || "http://localhost:3000";
  return String(raw).replace(/\/+$/, "");
};

export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        disallow: ["/_next/static/", "/auth/", "/_next/data/", "/manager", "/api"],
      },
    ],
    sitemap: base() + "/sitemap.xml",
  };
}
