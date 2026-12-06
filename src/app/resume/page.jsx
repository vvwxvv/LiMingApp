import ResumePageComponent from "@/modules/site/pages/resume/ResumePageComponent";
import { getCollection } from "@/app/api/_lib/mongo";

/**
 * /resume - a Server Component: the CV is text, and text belongs in the HTML.
 * The client component keeps the grouping and the language switch.
 */
export const dynamic = "force-dynamic";

const plain = (doc) => {
  const { _id, ...rest } = doc || {};
  return { ...rest, id: _id ? String(_id) : undefined };
};

const FIELDS = { artist: 1, year: 1, start_date: 1, end_date: 1, type: 1, description: 1, language: 1, order: 1 };

export default async function ResumeRoute() {
  let initialItems = null;
  try {
    const collection = await getCollection("Resume");
    const rows = await collection.find({}, { projection: FIELDS }).toArray();
    initialItems = rows.map(plain);
  } catch {
    initialItems = null;
  }
  return <ResumePageComponent initialItems={initialItems} />;
}
