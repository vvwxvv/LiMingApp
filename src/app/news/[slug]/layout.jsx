/**
 * Segment metadata for /news/<slug>.
 *
 * Resolved server-side from the data store directly, so a shared link carries the
 * real title instead of the site name. Every failure path returns {} and the
 * site-level defaults win.
 *
 * History: this used to fetch its own public API over HTTP
 * (`NEXT_PUBLIC_APP_WEBSIT_FULL_ADDRESS + "/api/bibliography"`). That couples the
 * page's metadata to the port the process happens to listen on: off that port the
 * fetch is refused, generateMetadata returns {}, and every news page falls back to
 * the generic title - the same bug /artworks had (docs/stages/043, 044).
 */
import { slugify } from "@/utils/stringUtils";
import { getCollection } from "@/app/api/_lib/mongo";

const loose = (text) =>
  String(text ?? "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "");

async function findItem(rawSlug) {
  const collection = await getCollection("Bibliography");
  const list = await collection.find({}).toArray();
  const target = String(rawSlug).toLowerCase();
  return (
    list.find((entry) => slugify(entry.title) === target) ||
    list.find((entry) => loose(entry.title) === loose(target)) ||
    null
  );
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const raw = Array.isArray(slug) ? slug[0] : slug;
  if (!raw) return {};
  try {
    const item = await findItem(decodeURIComponent(raw));
    if (!item?.title) return {};
    const bits = [item.author, item.type, item.year].filter(Boolean).join(", ");
    const description = bits ? item.title + " - " + bits + "." : item.title + ".";
    const image = item.cover_img_url || undefined;
    return {
      title: item.title,
      description,
      alternates: { canonical: "/news/" + raw },
      openGraph: {
        type: "article",
        title: item.title,
        description,
        images: image ? [image] : undefined,
      },
      twitter: {
        card: image ? "summary_large_image" : "summary",
        title: item.title,
        description,
        images: image ? [image] : undefined,
      },
    };
  } catch {
    return {};
  }
}

export default function Layout({ children }) {
  return children;
}
