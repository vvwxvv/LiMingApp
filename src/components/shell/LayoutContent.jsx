"use client";

/* ═══════════════════════════════════════════════════════════════════════════
   LayoutContent — the whole site shell in ONE file.

   Everything the root layout needs lives here on purpose: the auth gate, the
   nav / back-button / writing-dock shell, and the page-loading gate — one
   file, one import from `app/layout.jsx`.
   ═══════════════════════════════════════════════════════════════════════════ */

import { useEffect, useState, useContext } from "react";
import { AtomicState } from "atomic-utils";
import { Box, CircularProgress } from "@mui/material";
import { usePathname, useRouter } from "next/navigation";

import { DeviceContext } from "@/components/contexts/DeviceContext";
import { ManagerContext } from "@/components/contexts/ManagerContext";

import ConstructionBWPageComponent from "@/modules/site/pages/constructions/ConstructionBWPageComponent";
import LoadingAnimation from "@/components/animations/LoadingAnimation";
import ManagerSideNav from "@/modules/manager/components/nav/ManagerSideNav";
import MainNav from "@/modules/site/components/nav/SiteMainNav";
import Footer from "@/modules/site/components/nav/SiteFooter";
import ManagerFooter from "@/modules/manager/components/nav/ManagerFooter";

import BackButton from "@/components/buttons/BackButton";
import PatternLock from "@/components/lockers/PatternLock";
import useFont from "@/hooks/useFont";
import useBackgroundColor from "@/hooks/useBackgroundColor";
import useSiteMeta from "@/hooks/useSiteMeta";

import { isHomepage } from "@/utils/routeUtils";
import { releaseStuckScrollLock } from "@/utils/scrollLock";
import { subscribeLoad } from "@/utils/pageLoadState";
import { apiFetch } from "@/utils/apiClient";

// How long the shell waits before revealing (ms). Kept here on purpose:
// this file is the only consumer, so the value lives with the code that uses it.
const LAYOUT_LOADING_TIME = 1000;

/* ───────────────────────────────────────────────────────────────────────────
   Auth gate (manager only) — blocks children behind the pattern lock.
   ─────────────────────────────────────────────────────────────────────────── */
function ManagerAuthGate({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    let alive = true;
    apiFetch("/api/auth/session", { cache: "no-store" })
      .then((json) => { if (alive) setIsAuthenticated(Boolean(json?.authenticated)); })
      .catch(() => {})
      .finally(() => { if (alive) setIsChecking(false); });
    return () => { alive = false; };
  }, []);

  // PatternLock renders its own message; the gate must not duplicate it.
  const authenticate = async (pattern) => {
    try {
      await apiFetch("/api/auth/pattern", { method: "POST", body: { pattern } });
      // Let PatternLock show its success state before the gate swaps away.
      setTimeout(() => setIsAuthenticated(true), 1100);
      return { success: true };
    } catch (error) {
      return { success: false, status: error?.status ?? 0 };
    }
  };

  if (isChecking) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "var(--color-bg)",
        }}
      >
        <CircularProgress sx={{ color: "var(--color-fg)" }} />
      </Box>
    );
  }

  if (!isAuthenticated) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "var(--color-bg)",
          gap: 2,
        }}
      >
        <PatternLock onSuccess={authenticate} />
      </Box>
    );
  }

  return <>{children}</>;
}

/* ───────────────────────────────────────────────────────────────────────────
   Main content shell — nav, back button, writing dock, page body.
   Manager pages use the bar + drawer; public pages keep MainNav.
   ─────────────────────────────────────────────────────────────────────────── */
function LayoutMainContent({ children, showBackButton, isMobile, backgroundColor }) {
  const { isManager } = useContext(ManagerContext);
  // MainNav uses the drawer (and hides the desktop nav row) on mobile + tablet.

  const pathname = usePathname() || "";
  const router = useRouter();

  // Manager pages use a bar + drawer (no fixed rail); public pages keep the
  // horizontal MainNav.
  // New-skin manager pages render their own topbar, so the shell bar must not
  // duplicate it. These routes are identified here until the skin fully owns the shell.
  // Every manager page now renders its own ManagerTopBar (the artwork skin), so
  // the shell must not paint a second nav. Sub-pages (create / edit /
  // batch_edit / reorder / order / hover / index) sit deeper than
  // /manager/<collection> and keep the shell side nav.
  const managerSegments = pathname.split("/").filter(Boolean);
  const isSkinManagerPage = isManager && managerSegments.length <= 3;
  const pt = isManager && !isSkinManagerPage ? "52px" : 0;

  // Public nav: MainNav paints everything from components/navs/navConfig.js
  // (bar, drawer, brand, action cluster). Managers get their own side nav.
  // The landing page IS the construction screen (home/HomePage.jsx): no nav there.
  const isConstructionLanding = !isManager && pathname === "/";
  const navSlot = isManager ? (isSkinManagerPage ? null : <ManagerSideNav />) : isConstructionLanding ? null : <MainNav />;

  const segments = pathname.split("/").filter(Boolean);
  // Every public non-home page gets the layout back button. Archive pages
  // already render their own inline » control, so skip the duplicate there.
  const isArchivePage = pathname === "/archive" || pathname === "/artworks/archive";
  const showLayoutBack =
    showBackButton && pathname !== "/" && !isManager && !isArchivePage;

  const goToParent = () => {
    const parent = "/" + segments.slice(0, -1).join("/");
    router.push(parent === "/" ? "/" : parent);
  };

  const backRow = showLayoutBack ? (
    <div
      style={{
        display: "flex",
        justifyContent: "flex-start",
        padding: isMobile ? "0 16px" : "0 40px",
        marginTop: 8,
        marginBottom: 20,
      }}
    >
      <BackButton onClick={goToParent} />
    </div>
  ) : null;

  const content = (
    <>
      {navSlot}

      {/* The writing dock lives in the shared layout so every public page
          gets the same button + drawer — except the archive, which already
          has its own Writing tab and should not show a second rail. */}

      {backRow}

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: "100%",
          // overflowY removed so position:sticky toolbars stick to the
          // viewport instead of a nested scroll container (matches the
          // editorial reference where the body is the scroll container).
          // The footer sits in normal flow at the end of the page (it reveals
          // on scroll), so no bottom reserve is needed here.
          pb: 0,
          pt,
          minWidth: 0,
          position: "relative",
        }}
        style={{ backgroundColor, background: backgroundColor }} id="main"
      >
        {children}
      </Box>
    </>
  );

  if (isManager) {
    return <ManagerAuthGate>{content}</ManagerAuthGate>;
  }

  return content;
}

/* ───────────────────────────────────────────────────────────────────────────
   Small layout hooks
   ─────────────────────────────────────────────────────────────────────────── */
// Construction mode is a site setting (Meta doc, /manager/meta), not an env
// flag: the owner can flip it without a redeploy. Default = live site.
function useUnderConstruction() {
  const { meta } = useSiteMeta({ pageLoad: false });
  return Boolean(meta?.under_construction);
}

function useLayoutReady(delay = LAYOUT_LOADING_TIME) {
  const [isReady, setIsReady] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setIsReady(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);
  return isReady;
}

/** Forces html/body background transparent while construction page is active. */
function useTransparentBody(active) {
  useEffect(() => {
    if (!active) return;
    const html = document.documentElement;
    const body = document.body;
    const prevHtml = html.style.backgroundColor;
    const prevBody = body.style.backgroundColor;
    html.style.backgroundColor = "transparent";
    body.style.backgroundColor = "transparent";
    return () => {
      html.style.backgroundColor = prevHtml;
      body.style.backgroundColor = prevBody;
    };
  }, [active]);
}

/* ───────────────────────────────────────────────────────────────────────────
   LayoutContent — client-ready gate, construction mode, page-loading gate,
   then the normal shell (main content + footer).
   ─────────────────────────────────────────────────────────────────────────── */
export default function LayoutContent({ children }) {
  const [isClientReady, setIsClientReady] = useState(false);
  // Manager routes get their own slim footer — never the public menu footer.
  const { isManager } = useContext(ManagerContext);
  const isLayoutReady = useLayoutReady();
  const isUnderConstruction = useUnderConstruction();

  const pathname = usePathname();
  const showBackButton = !isHomepage(pathname);

  const { style } = useFont();
  const { isMobile } = useContext(DeviceContext);
  const { backgroundColor } = useBackgroundColor("transparent", { useCustomColor: true });

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration flag (client-only)
    setIsClientReady(true);
  }, []);

  // Safety net: a page transition must never leave the document scroll-locked
  // (e.g. a loader that mounted while the mobile menu was open). Anything that
  // legitimately locks scroll keeps a modal mounted, so this only fires when
  // nothing needs the lock.
  useEffect(() => {
    const t = setTimeout(releaseStuckScrollLock, 250);
    return () => clearTimeout(t);
  }, [pathname]);

  // ── page loading gate ────────────────────────────────────────────────────
  // `activeLoads` comes from useData(); `routeSettled` covers pages that fetch
  // nothing (they reveal right away). `maxWait` is a release valve so a hung
  // request can never trap the user on the loader forever.
  const [activeLoads, setActiveLoads] = useState(0);
  const [routeSettled, setRouteSettled] = useState(false);
  const [maxWait, setMaxWait] = useState(false);

  useEffect(() => subscribeLoad(setActiveLoads), []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset flag on route change
    setRouteSettled(false);
    setMaxWait(false);
    const settle = setTimeout(() => setRouteSettled(true), 300);
    // Safety valve only: data hooks time out on their own (45s × retries).
    const cap = setTimeout(() => setMaxWait(true), 180000);
    return () => {
      clearTimeout(settle);
      clearTimeout(cap);
    };
  }, [pathname]);

  // Reveal only after the requests have been quiet for a moment. A page can
  // start a second fetch right after the first one lands (e.g. it waits for the
  // Meta doc, then loads its own list), and revealing on the first dip showed
  // the page's internal "LOADING…" inside a finished-looking shell.
  const [pageReady, setPageReady] = useState(false);

  useEffect(() => {
    if (maxWait) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- ready flag (set after data settles)
      setPageReady(true);
      return undefined;
    }
    if (!routeSettled) {
      setPageReady(false);
      return undefined;
    }
    if (activeLoads > 0) {
      setPageReady(false);
      return undefined;
    }
    // Long enough for the page to commit its first real render (a 42-row list
    // can take a few hundred ms after its data lands).
    const settle = setTimeout(() => setPageReady(true), 1200);
    return () => clearTimeout(settle);
  }, [routeSettled, activeLoads, maxWait]);

  // ── window "load" ────────────────────────────────────────────────────────
  // Data hooks tell us when the page's requests are done; the window `load`
  // event adds fonts / images on top, so the nav (and every label in it) only
  // appears once the page is genuinely finished. Capped so one stuck asset can
  // never hold the shell hostage.
  const [windowLoaded, setWindowLoaded] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset flag on route change
    setWindowLoaded(false);
    if (typeof window === "undefined") return undefined;
    if (document.readyState === "complete") {
      setWindowLoaded(true);
      return undefined;
    }
    const onLoad = () => setWindowLoaded(true);
    window.addEventListener("load", onLoad);
    const cap = setTimeout(() => setWindowLoaded(true), 12000);
    return () => {
      window.removeEventListener("load", onLoad);
      clearTimeout(cap);
    };
  }, [pathname]);

  // The shell (nav labels included) stays invisible until: layout delay done,
  // route settled, every tracked data request finished, and the window loaded.
  const pageLoading = !pageReady || (activeLoads > 0 && !maxWait) || !windowLoaded;

  useTransparentBody(isClientReady && isUnderConstruction);

  // 1. Pre-hydration — empty
  if (!isClientReady) {
    return null;
  }

  // 2. Construction mode — public routes only. The manager must stay reachable
  //    while the site is sealed, otherwise nobody can edit the content that is
  //    supposedly being built.
  if (isUnderConstruction && !isManager) {
    return (
      <>
        {isLayoutReady && (
          <div style={{ position: "fixed", inset: 0, width: "100%", height: "100%" }}>
            <ConstructionBWPageComponent />
          </div>
        )}
      </>
    );
  }

  // 3. Normal layout
  const containerStyle = { backgroundColor, background: backgroundColor };

  return (
    <>
      {(!isLayoutReady || pageLoading) && <LoadingAnimation isLoading holdsGate={false} />}

      {(
        <Box
          sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}
          style={{
            ...style,
            ...containerStyle,
            visibility: isLayoutReady && !pageLoading ? "visible" : "hidden",
          }}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              flexGrow: 1,
              width: "100%",
              position: "relative",
            }}
            style={containerStyle}
          >
            {/* Language switcher is rendered by the main-content shell (it
                owns the fixed top-right position) — rendering it here too
                stacked two copies on top of each other. */}

            <AtomicState>
              <LayoutMainContent
                showBackButton={showBackButton}
                isMobile={isMobile}
                backgroundColor={backgroundColor}
              >
                {children}
              </LayoutMainContent>
            </AtomicState>

            {/* Footer sits in normal flow at the end of the page. Public pages
                get the full menu footer, manager pages the slim one; both read
                their visuals from ./footers/*Config.js. */}
            {isManager ? <ManagerFooter /> : pathname === "/" ? null : <Footer />}
          </Box>

        </Box>
      )}
    </>
  );
}
