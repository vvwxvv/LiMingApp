import ExhibitionPage from "@/modules/site/pages/exhibition/ExhibitionPageComponent";
import RevealList from "@/modules/site/components/animations/SiteRevealList";
import { getCollection } from "@/app/api/_lib/mongo";

/**
 * /exhibitions - a Server Component on purpose.
 *
 * The CV is the page a crawler most wants to index, and it used to render only
 * in the browser: the raw HTML held the section headings and nothing else. The
 * rows are read here and handed down as initial data; the client component keeps
 * the year filter and the tab behaviour.
 */
export const dynamic = "force-dynamic";

const plain = (doc) => {
  const { _id, ...rest } = doc || {};
  return { ...rest, id: _id ? String(_id) : undefined };
};

const FIELDS = {
  title: 1, subtitle: 1, type: 1, year: 1, date_start: 1, date_end: 1,
  venue: 1, location: 1, caption: 1, language: 1, order: 1, cover_img_url: 1,
};

async function readExhibitions() {
  try {
    const collection = await getCollection("Exhibition");
    const rows = await collection.find({}, { projection: FIELDS }).toArray();
    return rows.map(plain);
  } catch {
    return null;
  }
}

export default async function ExhibitionsRoute() {
  const initialExhibitions = await readExhibitions();
  return (
    <RevealList selector='a[href^="/exhibitions/"]' lift={2}>
      <ExhibitionPage initialExhibitions={initialExhibitions} />
    </RevealList>
  );
}
