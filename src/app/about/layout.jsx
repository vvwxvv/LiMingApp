/**
 * Segment metadata for /about.
 *
 * The page itself is a client component (it needs state), so its title, its
 * description and its canonical URL live here: a server layout can export
 * metadata, a client page cannot. The root layout supplies the "%s · <site>"
 * template, so `title` stays a bare label.
 */
import { SITE } from "@/lib/site.config";

export const metadata = {
  title: "About",
  description:
    SITE.descriptions.about,
  alternates: { canonical: "/about" },
};

export default function Layout({ children }) {
  return children;
}
