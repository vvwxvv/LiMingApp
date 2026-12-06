import AboutPageComponent from "@/modules/site/pages/about/AboutPageComponent";
import { getCollection } from "@/app/api/_lib/mongo";

/**
 * /about - a Server Component on purpose.
 *
 * The bio text is read here, on the server, and handed to the client component as
 * initial data. That means the first HTML a crawler (or a slow phone) receives
 * already contains the words; the client component only takes over for the
 * interactions (zoom, PDF viewer, language switch).
 *
 * If the read fails the page still renders - the client component then behaves
 * exactly as before and fetches the data itself.
 */
async function readAbout() {
  try {
    const collection = await getCollection("About");
    const doc = await collection.findOne({});
    if (!doc) return null;
    const { _id, ...rest } = doc;
    return { ...rest, id: _id ? String(_id) : undefined };
  } catch {
    return null;
  }
}

export default async function AboutPage() {
  const initialAbout = await readAbout();
  return (
    <div>
      <AboutPageComponent initialAbout={initialAbout} />
    </div>
  );
}
