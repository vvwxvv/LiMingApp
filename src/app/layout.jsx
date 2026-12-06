import "./globals.css";
import { SITE } from "@/lib/site.config";
import { FONT_FACE_CSS } from "@/lib/typography";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import AppProviders from "@/app/providers";
import { readSiteMetaSafe } from "@/lib/siteMetaServer";

/**
 * Root layout - a Server Component, on purpose.
 *
 * Only a server component can export generateMetadata(), and only server
 * metadata exists in the HTML a crawler reads. The provider tree and the motion
 * layer moved to AppProviders (client); this file stays declarative.
 */

// ── SITE_DEFAULTS ───────────────────────────────────────────────────────────
// Fallbacks for a fresh install whose Meta document is still empty, plus the
// three assets that ship with the app. A generated app only needs to touch
// this block.
const SITE_DEFAULTS = {
  fallbackSite: SITE.name,
  fallbackDescription: SITE.fallbackDescription,
  themeColor: "var(--color-bg)",
  icon: "/favicon.ico",
  appleIcon: "/icon-192x192.png",
  manifest: "/manifest.json",
  languages: { "zh-CN": "/", en: "/", "x-default": "/" },
};

export async function generateMetadata() {
  const meta = await readSiteMetaSafe();
  const seo = meta?.seo || {};
  const site = seo.title || meta?.app_name || SITE_DEFAULTS.fallbackSite;
  // The Meta document ships with an empty description on a fresh install, and
  // an empty one is worse than a generic one: search engines pick their own.
  const description =
    seo.description || `${site} - ${SITE_DEFAULTS.fallbackDescription}`;
  const image = seo.og_image ? [seo.og_image] : undefined;
  const base = process.env.NEXT_PUBLIC_APP_WEBSIT_FULL_ADDRESS || "http://localhost:3000";

  return {
    metadataBase: new URL(base),
    title: { default: site, template: `%s · ${site}` },
    description,
    keywords: seo.keywords || undefined,
    authors: seo.author ? [{ name: seo.author }] : undefined,
    applicationName: site,
    alternates: {
      canonical: seo.canonical || "/",
      languages: SITE_DEFAULTS.languages,
    },
    openGraph: {
      type: "website",
      siteName: site,
      title: site,
      description,
      url: "/",
      images: image,
    },
    twitter: {
      card: "summary_large_image",
      title: site,
      description,
      images: image,
    },
    icons: {
      icon: seo.icon || SITE_DEFAULTS.icon,
      shortcut: seo.icon || SITE_DEFAULTS.icon,
      apple: SITE_DEFAULTS.appleIcon,
    },
    manifest: seo.manifest || SITE_DEFAULTS.manifest,
    robots: { index: true, follow: true },
    // The four tags the iOS home-screen install depends on. They used to be
    // rendered by the client <Meta />; a crawler and the "add to home screen"
    // sheet both read them before any JavaScript runs.
    appleWebApp: { statusBarStyle: "black-translucent", title: site },
    // Next 16 emits the apple-* title/status tags but no longer the "capable"
    // pair, and iOS still reads it before adding to the home screen.
    other: {
      "mobile-web-app-capable": "yes",
      "apple-mobile-web-app-capable": "yes",
    },
  };
}

/** Viewport is its own export in the App Router; theme-color belongs here. */
export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "var(--color-bg)",
};

export default function Layout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: FONT_FACE_CSS }} />
      </head>
      <body suppressHydrationWarning>
        {/* First focusable element on every page: a keyboard user can jump the
            118-link gallery instead of tabbing through it. */}
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        {/* MUI's App Router cache: emotion styles are injected once per request
            instead of being re-created on the client (the documented setup for
            @mui/material v5 on the App Router). */}
        <AppRouterCacheProvider options={{ key: "mui" }}>
          <AppProviders>{children}</AppProviders>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
