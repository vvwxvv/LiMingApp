/**
 * siteMetaServer.js — server-side helpers for the singleton `Meta` document.
 *
 * Used by `/api/meta` (GET/PUT) and by anything server-side that needs the
 * site meta before render. Falls back to the JSON defaults when the DB is
 * unavailable, so the app never hard-fails on a Meta problem.
 */

import { getDb } from "@/app/api/_lib/mongo";
import { getDefaultSiteMeta } from "@/utils/siteMetaDefaults";

const META_COLLECTION = "Meta";

async function connectDB() {
  return getDb();
}

/** Read the doc, creating it from the defaults when it does not exist yet. */
export async function readMetaDoc() {
  const db = await connectDB();
  const collection = db.collection(META_COLLECTION);
  let doc = await collection.findOne({});
  if (!doc) {
    const defaults = getDefaultSiteMeta();
    const res = await collection.insertOne({ ...defaults, updatedAt: new Date() });
    doc = { ...defaults, _id: res.insertedId, updatedAt: new Date() };
  }
  return { collection, doc };
}

/** Doc merged over the defaults (complete, safe shape). */
/** $set a sanitized patch and return the stored doc. */
export async function updateMetaDoc(patch) {
  const { collection } = await readMetaDoc();
  await collection.updateOne({}, { $set: { ...patch, updatedAt: new Date() } }, { upsert: true });
  return collection.findOne({});
}

/** Never throws: metadata generation must not fail the page render. */
export async function readSiteMetaSafe() {
  try {
    const { doc } = await readMetaDoc();
    return doc;
  } catch {
    return getDefaultSiteMeta();
  }
}
