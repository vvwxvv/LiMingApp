import ManagerUserGuide from "@/modules/manager/components/guide/ManagerUserGuide";
import ManagerTooltipLayer from "@/modules/manager/components/guide/ManagerTooltipLayer";
import ManagerCommandPalette from "@/modules/manager/components/nav/ManagerCommandPalette";

/**
 * Manager segment - never indexable.
 *
 * Crawlers must not walk into the CMS: every route under /manager requires the
 * pattern session, and the sign-in screen itself has nothing to offer search.
 */
export const metadata = {
  robots: { index: false, follow: false, nocache: true },
};

export default function ManagerLayout({ children }) {
  return (
    <>
      {children}
      {/* In-app Guide: a fixed right-edge tab opens the manager user guide
          document. Rendered here once so every manager page gets it, behind
          the pattern-lock gate in LayoutContent. */}
      <ManagerUserGuide />
      {/* One hover-hint layer for every [data-tip] control, below the control
          and clamped to the viewport. */}
      <ManagerTooltipLayer />
      {/* Cmd/Ctrl+K: global search over actions + manager pages. */}
      <ManagerCommandPalette />
    </>
  );
}
