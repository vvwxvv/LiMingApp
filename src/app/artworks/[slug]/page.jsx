import ArtworkDetailPageComponent from "@/modules/site/pages/artworks/ArtworkDetailPageComponent";
import { getCollection } from "@/app/api/_lib/mongo";
import { slugify } from "@/utils/stringUtils";

/**
 * /artworks/[slug] - a Server Component on purpose.
 *
 * The detail page is the one crawlers index, and it used to ship an empty shell
 * and fetch the whole Artwork collection in the browser. The row is resolved
 * here instead, so the first HTML already carries the work's text.
 *
 * Matching mirrors the client hook: slugs are compared in a "loose" form
 * (letters + digits only) because different screens build slugs slightly
 * differently. An unknown slug falls through to the old client behaviour.
 */
export const dynamic = "force-dynamic";

const loose = (text) =>
  String(text ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "");

const plain = (doc) => {
  const { _id, ...rest } = doc || {};
  return { ...rest, id: _id ? String(_id) : undefined };
};

const LIST_FIELDS = { title: 1, year: 1, artist: 1, series: 1, language: 1, order: 1, cover_img_url: 1, cover_image_url: 1, video_url: 1, cover_video_url: 1, medium: 1, size: 1 };
const IMAGE_FIELDS = { img_url: 1, tag_en: 1, tag_cn: 1 };

async function readRows(name, projection) {
  try {
    const collection = await getCollection(name);
    const rows = await collection.find({}, { projection }).toArray();
    return rows.map(plain);
  } catch {
    return null;
  }
}

export default async function ArtworkDetailPage({ params }) {
  const { slug: rawSlug } = await params;
  const slug = rawSlug ? decodeURIComponent(rawSlug) : "";

  const [works, images] = await Promise.all([
    readRows("Artwork", LIST_FIELDS),
    readRows("Image", IMAGE_FIELDS),
  ]);

  const target = loose(slug);
  const artwork = (works || []).find((row) => loose(slugify(row.title || "")) === target) || null;

  return (
    <ArtworkDetailPageComponent
      slug={slug}
      artwork={artwork}
      initialImages={images}
      initialArtworks={works}
    />
  );
}
