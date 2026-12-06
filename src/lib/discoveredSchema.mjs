import { stableEqual } from "./stableEqual.mjs";

/**
 * Pure helpers for the discovered form schema snapshot.
 *
 * Kept free of Next.js / Mongo imports so node --test can import it directly.
 * cleanDiscoveredSchema must be a pure function of its input: any per-call value
 * (a timestamp, a counter) would make the snapshot non-canonical and defeat the
 * "don't rewrite the store on every mount" check.
 */
export const MAX_LABEL = 120;

export const isPlainObject = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v);

export function cleanLabel(value) {
  if (typeof value === 'string') {
    const s = value.trim().slice(0, MAX_LABEL);
    return s ? { en: s, cn: s } : undefined;
  }
  if (!isPlainObject(value)) return undefined;
  const out = {};
  if (typeof value.en === 'string' && value.en.trim()) out.en = value.en.trim().slice(0, MAX_LABEL);
  if (typeof value.cn === 'string' && value.cn.trim()) out.cn = value.cn.trim().slice(0, MAX_LABEL);
  return Object.keys(out).length ? out : undefined;
}

/** Snapshot of the code-declared schema: only the parts the settings UI needs. */
export function cleanDiscoveredSchema(input) {
  if (!isPlainObject(input)) return null;
  const sections = Array.isArray(input.sections) ? input.sections : [];
  const out = sections.slice(0, 40).map((section, sIdx) => {
    const fields = Array.isArray(section?.fields) ? section.fields : [];
    return {
      key: String(section?.key ?? `section-${sIdx}`).slice(0, 80),
      type: section?.type ? String(section.type).slice(0, 40) : 'fields',
      label: cleanLabel(section?.label) || { en: String(section?.key ?? ''), cn: String(section?.key ?? '') },
      fields: fields.slice(0, 200).map((field, fIdx) => ({
        name: String(field?.name ?? field?.fieldName ?? `field-${fIdx}`).slice(0, 80),
        type: field?.type ? String(field.type).slice(0, 40) : 'text',
        label: cleanLabel(field?.label) || {
          en: String(field?.name ?? ''),
          cn: String(field?.name ?? ''),
        },
        required: field?.required === true,
      })),
    };
  });
  return { sections: out };
}

/**
 * Persist a discovered snapshot only when it differs from what is stored.
 * The collection is injected so a unit test can count writes without pulling in
 * the Next/Mongo import chain.
 */
export async function saveDiscoveredSchemaWith(col, formKey, discovered) {
  const key = String(formKey || '').trim().slice(0, 80);
  if (!key) throw new Error('formKey is required');
  const snapshot = cleanDiscoveredSchema(discovered);
  if (!snapshot) throw new Error('sections are required');
  // Canonical form as persisted: JSON round-trip drops undefined-valued keys the
  // same way the file store and Mongo do, so the comparison matches what a
  // previous write actually stored (and never re-writes over an undefined/null).
  const canonical = JSON.parse(JSON.stringify(snapshot));

  const existing = await col.findOne({ formKey: key });
  // A form re-registers on every mount; if the schema is unchanged, do nothing
  // so opening an edit form no longer rewrites the store (or bumps updatedAt).
  if (existing && stableEqual(existing.discovered, canonical)) {
    return existing;
  }
  await col.updateOne(
    { formKey: key },
    { $set: { discovered: canonical, updatedAt: new Date() }, $setOnInsert: { formKey: key } },
    { upsert: true }
  );
  return col.findOne({ formKey: key });
}
