import NewsPageComponent from "@/modules/site/pages/news/NewsPageComponent";
import { getCollection } from "@/app/api/_lib/mongo";

/**
 * /news - a Server Component on purpose (same reason as /about and /artworks).
 *
 * The page lists bibliography entries. It used to render only after a client
 * fetch, so the HTML a crawler received was a loading shell.
 */
export const dynamic = "force-dynamic";

const plain = (doc) => {
  const { _id, ...rest } = doc || {};
  return { ...rest, id: _id ? String(_id) : undefined };
};

const FIELDS = {
  title: 1, subtitle: 1, author: 1, type: 1, year: 1, date: 1, published_at: 1,
  web_url: 1, pdf_url: 1, video_url: 1, cover_img_url: 1, language: 1, order: 1,
};

async function readBibliography() {
  try {
    const collection = await getCollection("Bibliography");
    const rows = await collection.find({}, { projection: FIELDS }).toArray();
    return rows.map(plain);
  } catch {
    return null;
  }
}

export default async function NewsRoute() {
  const initialItems = await readBibliography();
  return <NewsPageComponent initialItems={initialItems} />;
}
