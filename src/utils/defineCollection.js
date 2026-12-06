import { z } from "zod";

/**
 * One collection, one descriptor — framework and database agnostic.
 *
 * A generated app writes only descriptors; everything else is derived:
 *   zod schema      -> buildZodSchema / buildCreateSchema / buildUpdateSchema
 *   Prisma block    -> src/lib/emitModel.js
 *   API + manager   -> to be derived per adapter/UI batch
 *
 * Plain JS + JSDoc on purpose: node:test can import it without a build step.
 *
 * @typedef {"string"|"text"|"number"|"boolean"|"json"|"stringArray"|"date"|"objectId"} FieldType
 * @typedef {Object} FieldDef
 * @property {string} name
 * @property {FieldType} type
 * @property {boolean} [required]
 * @property {string} [prisma]  Adapter hint, e.g. "Json" / "DateTime @updatedAt"
 * @property {import("zod").ZodTypeAny} [zod]
 * @property {number} [maxLength]
 *
 * @typedef {Object} CollectionDef
 * @property {string} key
 * @property {string} model
 * @property {string} collection
 * @property {FieldDef[]} fields
 * @property {Object} [api]
 * @property {Object} [card]
 */

/** Identity helper: keeps descriptors declarative and greppable. */
export function defineCollection(def) {
  return def;
}

function baseZod(field) {
  if (field.zod) return field.zod;
  switch (field.type) {
    case "number":
      return z.number();
    case "boolean":
      return z.boolean();
    case "json":
      return z.record(z.string(), z.unknown());
    case "stringArray":
      return z.array(z.string());
    case "objectId":
      return z.string().regex(/^[0-9a-fA-F]{24}$/);
    case "date":
    case "text":
    case "string":
    default:
      return field.maxLength ? z.string().max(field.maxLength) : z.string();
  }
}

/** Full-document schema (id + updatedAt included). */
export function buildZodSchema(def) {
  const shape = { id: z.string().optional() };
  for (const field of def.fields) {
    const base = baseZod(field);
    shape[field.name] = field.required ? base : base.optional();
  }
  shape.updatedAt = z.string().optional();
  return z.object(shape);
}

export function buildCreateSchema(def) {
  return buildZodSchema(def).omit({ id: true, updatedAt: true });
}

export function buildUpdateSchema(def) {
  return buildZodSchema(def).partial().required({ id: true });
}

/** Field names the API layer should treat as writable. */
export function validFieldsOf(def) {
  return ["_id", ...def.fields.map((f) => f.name), "updatedAt"];
}

/** Fields of a given type, for the API/manager derivation to consume. */
export function fieldsOfType(def, type) {
  return def.fields.filter((f) => f.type === type).map((f) => f.name);
}
