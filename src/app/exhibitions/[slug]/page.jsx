import ExhibitionDetailPageComponent from "@/modules/site/pages/exhibition/ExhibitionDetailPageComponent";
import { getCollection } from "@/app/api/_lib/mongo";
import { slugify } from "@/utils/stringUtils";

/**
 * /exhibitions/[slug] - a Server Component so the exhibition's own text is in
 * the HTML a crawler receives. An unknown slug falls back to the client path.
 */
export const dynamic = "force-dynamic";

const loose = (text) =>
  String(text ?? "").trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

const plain = (doc) => {
  const { _id, ...rest } = doc || {};
  return { ...rest, id: _id ? String(_id) : undefined };
};

const FIELDS = {
  title: 1, subtitle: 1, type: 1, year: 1, date_start: 1, date_end: 1, venue: 1,
  location: 1, caption: 1, description: 1, introduction: 1, press_release: 1,
  cover_img_url: 1, web_url: 1, video_url: 1, language: 1,
};

export default async function ExhibitionSlugPage({ params }) {
  const { slug: rawSlug } = await params;
  const slug = rawSlug ? decodeURIComponent(rawSlug) : "";

  let initialExhibition = null;
  try {
    const collection = await getCollection("Exhibition");
    const rows = await collection.find({}, { projection: FIELDS }).toArray();
    const target = loose(slug);
    const found = rows.map(plain).find((row) => loose(slugify(row.title || "")) === target);
    initialExhibition = found || null;
  } catch {
    initialExhibition = null;
  }

  return <ExhibitionDetailPageComponent slug={slug} initialExhibition={initialExhibition} />;
}
