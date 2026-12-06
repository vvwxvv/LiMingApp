/**
 * Segment metadata for /resume.
 *
 * The page itself is a client component (it needs state), so its title, its
 * description and its canonical URL live here: a server layout can export
 * metadata, a client page cannot. The root layout supplies the "%s · <site>"
 * template, so `title` stays a bare label.
 */
import { SITE } from "@/lib/site.config";

export const metadata = {
  title: "Resume",
  description:
    SITE.descriptions.resume,
  alternates: { canonical: "/resume" },
};

export default function Layout({ children }) {
  return children;
}
