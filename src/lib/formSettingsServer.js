/**
 * formSettingsServer.js — per-form field settings, stored in MongoDB.
 *
 * One document per form ("artwork", "event", "exhibition" …):
 *
 *   {
 *     formKey: "artwork",
 *     layout:   { progressive: true, stickySave: true },
 *     sections: { details: { visible: false }, pricing: { order: 3 } },
 *     fields:   { credits: { visible: false }, title: { required: true } },
 *     discovered: { sections: [ … ] }   ← code-declared snapshot, for the UI
 *   }
 *
 * `sections` / `fields` are OBJECTS keyed by name (not arrays) so a single
 * toggle is a `$set` of one key and never rewrites the whole list.
 *
 * Prisma model: `FormSetting` in prisma/schema.prisma. The app talks to Mongo
 * through the driver (like every other route), so no `prisma generate` is
 * needed at runtime — but the model stays the schema source of truth.
 */

import { getDb } from '@/app/api/_lib/mongo';
import { cleanLabel, isPlainObject, saveDiscoveredSchemaWith } from './discoveredSchema.mjs';

const FORM_SETTING_COLLECTION = 'FormSetting';

function cleanBool(v) {
  if (v === true || v === 'true') return true;
  if (v === false || v === 'false') return false;
  return undefined;
}

function cleanOrder(v) {
  const n = Number(v);
  return Number.isFinite(n) ? Math.max(0, Math.min(999, n)) : undefined;
}

/** Whitelist the keys a client may write for a field. */
function cleanFieldSetting(input) {
  if (!isPlainObject(input)) return null;
  const out = {};
  const visible = cleanBool(input.visible);
  const required = cleanBool(input.required);
  const essential = cleanBool(input.essential);
  const quickEdit = cleanBool(input.quickEdit);
  const order = cleanOrder(input.order);
  const label = cleanLabel(input.label);
  const section = typeof input.section === 'string' && input.section.trim()
    ? input.section.trim().slice(0, 80)
    : undefined;

  if (visible !== undefined) out.visible = visible;
  if (required !== undefined) out.required = required;
  if (essential !== undefined) out.essential = essential;
  if (quickEdit !== undefined) out.quickEdit = quickEdit;
  if (order !== undefined) out.order = order;
  if (label) out.label = label;
  if (section) out.section = section;
  return Object.keys(out).length ? out : null;
}

function cleanSectionSetting(input) {
  if (!isPlainObject(input)) return null;
  const out = {};
  const visible = cleanBool(input.visible);
  const collapsed = cleanBool(input.collapsed);
  const order = cleanOrder(input.order);
  const label = cleanLabel(input.label);

  if (visible !== undefined) out.visible = visible;
  if (collapsed !== undefined) out.collapsed = collapsed;
  if (order !== undefined) out.order = order;
  if (label) out.label = label;
  return Object.keys(out).length ? out : null;
}

function cleanMap(input, cleaner) {
  if (!isPlainObject(input)) return undefined;
  const out = {};
  for (const [key, value] of Object.entries(input)) {
    if (!key || key.length > 80) continue;
    const clean = cleaner(value);
    if (clean) out[key] = clean;
  }
  return out;
}

function cleanLayout(input) {
  if (!isPlainObject(input)) return undefined;
  const out = {};
  for (const key of ['progressive', 'stickySave', 'showCompleteness']) {
    const v = cleanBool(input[key]);
    if (v !== undefined) out[key] = v;
  }
  // quickEdit: { fields: [key] } — which fields the Quick Edit drawer shows.
  if (isPlainObject(input.quickEdit)) {
    const fields = Array.isArray(input.quickEdit.fields)
      ? input.quickEdit.fields.map((f) => String(f)).filter(Boolean).slice(0, 40)
      : [];
    out.quickEdit = { fields };
  }
  return Object.keys(out).length ? out : undefined;
}

async function collection() {
  const db = await getDb();
  return db.collection(FORM_SETTING_COLLECTION);
}

const stripId = (doc) => {
  if (!doc) return null;
  const { _id, ...rest } = doc;
  return rest;
};

/** All forms, keyed by formKey. Never throws: the UI falls back to defaults. */
export async function listFormSettings() {
  try {
    const col = await collection();
    const docs = await col.find({}).limit(100).toArray();
    const map = {};
    for (const doc of docs) {
      if (doc?.formKey) map[doc.formKey] = stripId(doc);
    }
    return map;
  } catch (error) {
    console.error('[formSettingsServer] list failed:', error?.message || error);
    return {};
  }
}

/** Upsert `patch` for one form and return the stored document. */
export async function saveFormSetting(formKey, patch = {}) {
  const key = String(formKey || '').trim().slice(0, 80);
  if (!key) throw new Error('formKey is required');

  const set = { updatedAt: new Date() };
  const layout = cleanLayout(patch.layout);
  const sections = cleanMap(patch.sections, cleanSectionSetting);
  const fields = cleanMap(patch.fields, cleanFieldSetting);

  if (layout) set.layout = layout;
  if (sections) set.sections = sections;
  if (fields) set.fields = fields;

  const col = await collection();
  await col.updateOne({ formKey: key }, { $set: set, $setOnInsert: { formKey: key } }, { upsert: true });
  return stripId(await col.findOne({ formKey: key }));
}

/**
 * Store the schema snapshot the form reported about itself. This is how the
 * settings page knows every form's sections/fields without a hard-coded
 * registry — a form "registers" itself the first time it is opened.
 */
export async function saveDiscoveredSchema(formKey, discovered) {
  const col = await collection();
  return stripId(await saveDiscoveredSchemaWith(col, formKey, discovered));
}

/** Forget every setting for one form (back to code defaults). */
export async function resetFormSetting(formKey) {
  const key = String(formKey || '').trim().slice(0, 80);
  if (!key) throw new Error('formKey is required');
  const col = await collection();
  await col.deleteOne({ formKey: key });
  return { formKey: key, deleted: true };
}
