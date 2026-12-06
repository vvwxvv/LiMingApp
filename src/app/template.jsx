import PageTransition from "@/components/others/PageTransition";

/**
 * template.jsx — remounts on every navigation (unlike layout.jsx).
 *
 * That remount is exactly what a page-switch animation needs: one veil per
 * route, no listener bookkeeping across routes.
 */
export default function Template({ children }) {
  return <PageTransition>{children}</PageTransition>;
}
