import { NextResponse } from "next/server";
import { getCollection } from "@/app/api/_lib/mongo";
import { writeGuard } from "@/app/api/_lib/requestGuard";

/**
 * /api/change-log — the audit trail behind the quick editor.
 *
 * WHY  A receipt that only lives in the browser cannot answer "who changed this
 *      year, and when". Every confirmed edit appends one note here; the drawer
 *      reads the last few back for the record it is showing.
 *
 * SHAPE  { collection, recordId, at, fields: [{ field, from, to }] }
 *        Field values are truncated to 200 chars; the collection is capped per
 *        record (oldest pruned) so a busy record cannot grow without bound.
 *
 * GUARD  Manager session only (writeGuard) for both POST and GET — the history
 *        of an edit is not public content.
 */

const MAX_FIELDS = 20;
const MAX_PER_RECORD = 50;
const MAX_VALUE = 200;

const clip = (v) => {
  const s = v === undefined || v === null ? "" : String(v);
  return s.length > MAX_VALUE ? s.slice(0, MAX_VALUE) + "…" : s;
};

export async function POST(request) {
  const denied = writeGuard(request);
  if (denied) return denied;

  let body = null;
  try { body = await request.json(); } catch { body = null; }

  const collection = String(body?.collection || "").trim();
  const recordId = String(body?.recordId || "").trim();
  const fields = Array.isArray(body?.fields) ? body.fields.slice(0, MAX_FIELDS) : [];

  if (!collection || !recordId || fields.length === 0) {
    return NextResponse.json({ message: "collection, recordId and fields are required" }, { status: 400 });
  }

  const note = {
    collection,
    recordId,
    at: new Date().toISOString(),
    fields: fields.map((f) => ({ field: String(f?.field || ""), from: clip(f?.from), to: clip(f?.to) })),
  };

  try {
    const col = await getCollection("ChangeLog");
    await col.insertOne({ ...note });

    // Keep the last MAX_PER_RECORD notes per record.
    const all = await col.find({ collection, recordId }).sort({ at: -1 }).toArray();
    if (all.length > MAX_PER_RECORD) {
      const stale = all.slice(MAX_PER_RECORD).map((row) => row._id).filter(Boolean);
      if (stale.length) await col.deleteMany({ _id: { $in: stale } });
    }

    return NextResponse.json({ data: note }, { status: 201 });
  } catch (error) {
    console.error("[change-log POST]", error?.message);
    return NextResponse.json({ message: "Could not record the change" }, { status: 500 });
  }
}

export async function GET(request) {
  const denied = writeGuard(request);
  if (denied) return denied;

  const url = new URL(request.url);
  const collection = String(url.searchParams.get("collection") || "").trim();
  const recordId = String(url.searchParams.get("recordId") || "").trim();
  if (!collection || !recordId) {
    return NextResponse.json({ message: "collection and recordId are required" }, { status: 400 });
  }

  try {
    const col = await getCollection("ChangeLog");
    const rows = await col.find({ collection, recordId }).sort({ at: -1 }).limit(5).toArray();
    return NextResponse.json({ data: rows.map(({ _id, ...rest }) => rest) });
  } catch (error) {
    console.error("[change-log GET]", error?.message);
    return NextResponse.json({ message: "Could not read the change log" }, { status: 500 });
  }
}

