import { slugify } from "@/utils/stringUtils";
import { getCollection } from "@/app/api/_lib/mongo";

/**
 * Detail-page metadata, resolved on the server from the data store directly.
 *
 * History: this used to call `fetch("http://localhost:3000/api/artwork")`, i.e. the
 * server asked itself for its own public data over HTTP. That works only while
 * the process happens to listen on the exact port baked into the env var - on
 * `next start -p 3100` (and on any deployment where the var is unset) the fetch
 * is refused, `generateMetadata` returns {}, and every artwork page ships the
 * generic "Artworks · Li Ming" title. Reading the collection has no such coupling.
 *
 * Rules kept from before:
 *   - a slug that matches nothing returns {} - the site-level defaults from the
 *     root layout then apply, and the page still renders its own "not found".
 *   - a failing read must never fail the page: every path is wrapped.
 */
const loose = (text) =>
  String(text ?? "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "");

async function findArtwork(rawSlug) {
  const collection = await getCollection("Artwork");
  const list = await collection.find({}).toArray();
  const target = String(rawSlug).toLowerCase();
  return (
    list.find((item) => slugify(item.title) === target) ||
    list.find((item) => loose(item.title) === loose(target)) ||
    null
  );
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const raw = Array.isArray(slug) ? slug[0] : slug;
  if (!raw) return {};
  try {
    const art = await findArtwork(decodeURIComponent(raw));
    if (!art?.title) return {};
    const bits = [art.artist, art.type, art.year].filter(Boolean).join(", ");
    const description = bits ? art.title + " - " + bits + "." : art.title + ".";
    const image = art.image_url || art.image || undefined;
    return {
      title: art.title,
      description,
      alternates: { canonical: "/artworks/" + raw },
      openGraph: {
        type: "article",
        title: art.title,
        description,
        images: image ? [image] : undefined,
      },
      twitter: {
        card: image ? "summary_large_image" : "summary",
        title: art.title,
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
