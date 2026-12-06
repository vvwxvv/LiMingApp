/** Hostnames allowed for next/image, derived from the configured addresses.
 *  The env values are full URLs (https://pub-xxx.r2.dev); next/image wants a
 *  hostname, so a verbatim value matched nothing and every remote image failed. */
function imageHosts() {
  const raw = [
    process.env.NEXT_PUBLIC_APP_WEBSIT_FULL_ADDRESS,
    process.env.NEXT_PUBLIC_APP_WEBSIT_SIMPLE_ADDRESS,
    process.env.NEXT_PUBLIC_R2_PUBLIC_URL,
    // Cloudflare R2 public buckets are per client (pub-<hash>.r2.dev). Pinning
    // only the bucket from .env meant every image from another deployment's
    // bucket returned 400 from the optimizer — exactly what happened when a
    // second project's media was loaded locally.
    "**.r2.dev",
  ];
  const hosts = raw
    .filter(Boolean)
    .map((value) => {
      const v = String(value).trim();
      try { return new URL(v).hostname; } catch { return v.replace(/^https?:\/\//, "").replace(/\/.*$/, ""); }
    })
    .filter(Boolean);
  const unique = [...new Set(hosts)];
  return unique.length ? unique : ["**"];
}

/**
 * Report-only CSP: it blocks nothing, so it cannot white-screen the site. It
 * records what the app would violate today, so the enforcing policy can be
 * written from evidence (posted to /api/csp-report). Inline styles and
 * inline/eval script are knowingly allowed: MUI + emotion and framer-motion
 * depend on them; tightening that needs a nonce build, not a flag.
 */
const CSP_REPORT_ONLY = [
  "default-src 'self'",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob: https:",
  "font-src 'self' data:",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "connect-src 'self' https:",
  // VideoPlayer embeds these two players in an iframe; without a frame-src
  // they fall back to default-src and are reported as violations.
  "frame-src 'self' https://www.youtube.com https://player.vimeo.com",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "report-uri /api/csp-report",
].join("; ");

// Enforcing, limited to directives that cannot break rendering.
const CSP_ENFORCING = ["frame-ancestors 'self'", "base-uri 'self'", "form-action 'self'"].join("; ");

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // React Compiler auto-memoizes components (replaces hand-written useMemo/useCallback).
  reactCompiler: true,
  compiler: {
    styledComponents: true,
  },
  // antd is gone; the rc-* transpile list was dead weight that could break a
  // Next.js upgrade by forcing extra compilation of packages the app no longer
  // imports.
  transpilePackages: [],
  images: {
    // next/image needs HOSTNAMES; the env values are full URLs.
    remotePatterns: imageHosts().map((hostname) => ({
      protocol: "https",
      hostname,
      pathname: "/**",
    })),
    formats: ["image/avif", "image/webp"],
    deviceSizes: [360, 480, 640, 828, 1080, 1200, 1600, 1920],
    imageSizes: [96, 128, 256, 384],
    minimumCacheTTL: 3600,
  },
  async headers() {
    return [
      // Baseline hardening for pages. Without this the site ships with no
      // X-Frame-Options / nosniff / Referrer-Policy at all (pre-launch audit
      // 2026-11-24): a manager session could be framed by any site.
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Content-Security-Policy-Report-Only', value: CSP_REPORT_ONLY },
          { key: 'Content-Security-Policy', value: CSP_ENFORCING },
          ...(process.env.NODE_ENV === 'production'
            ? [{ key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' }]
            : []),
        ],
      },
    ];
  },
  // No redirects: `/` renders the sectioned home page (src/app/page.jsx).
  // (A 307 `/` → `/artworks` redirect used to live here.)
  // /manager MUST answer with a real HTTP 307 instead of a client-side redirect
  // baked into a prerendered page. With the redirect only in the RSC payload, a
  // browser whose service worker answered the navigation (or that never
  // hydrated) sat on a blank page and never reached /manager/artwork.
  async redirects() {
    return [
      { source: '/manager', destination: '/manager/artwork', permanent: false },
    ];
  },

  serverExternalPackages: ['@aws-sdk/client-s3'],

  // Traced, self-contained server output: `.next/standalone` runs with
  // `node server.js` and contains only the files this build touched, so a
  // deployment does not need `node_modules` installed.
  // https://nextjs.org/docs/app/api-reference/config/next-config-js/output
  output: 'standalone',

  // Do not advertise the framework in every response.
  poweredByHeader: false,

  // The local file store writes under src/data/local-db. Those are DATA, not
  // code: watching them made every settings save trigger an HMR full reload,
  // which re-ran the save — an endless page-reload loop in dev.
  webpack: (config) => {
    config.watchOptions = {
      ...(config.watchOptions || {}),
      ignored: ['**/node_modules/**', '**/.next/**', '**/src/data/local-db/**'],
    };
    return config;
  },
};

// `ANALYZE=1 npm run build` writes an interactive tree of every client chunk.
// Off by default: the plugin wraps the config and adds no runtime code.
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === '1',
});

module.exports = withBundleAnalyzer(nextConfig);
