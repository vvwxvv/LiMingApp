import NewsDetailPageComponent from "@/modules/site/pages/news/NewsDetailPageComponent";
import { getCollection } from "@/app/api/_lib/mongo";
import { slugify } from "@/utils/stringUtils";

/**
 * /news/[slug] - a Server Component so the entry's text is in the HTML.
 *
 * /news is a bibliography list, so the detail page reads the same collection and
 * matches with the same loose slug rule the client hook uses.
 */
export const dynamic = "force-dynamic";

const loose = (text) =>
  String(text ?? "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

const plain = (doc) => {
  const { _id, ...rest } = doc || {};
  return { ...rest, id: _id ? String(_id) : undefined };
};

const FIELDS = {
  title: 1, subtitle: 1, author: 1, type: 1, year: 1, date: 1, published_at: 1,
  web_url: 1, pdf_url: 1, video_url: 1, cover_img_url: 1, language: 1,
};

export default async function NewsSlugPage({ params }) {
  const { slug: rawSlug } = await params;
  const slug = rawSlug ? decodeURIComponent(rawSlug) : "";

  let initialItem = null;
  try {
    const collection = await getCollection("Bibliography");
    const rows = await collection.find({}, { projection: FIELDS }).toArray();
    const target = loose(slug);
    initialItem = rows.map(plain).find((row) => loose(slugify(row.title || "")) === target) || null;
  } catch {
    initialItem = null;
  }

  return <NewsDetailPageComponent slug={slug} initialItem={initialItem} />;
}
