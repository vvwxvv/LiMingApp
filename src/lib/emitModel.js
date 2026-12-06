/**
 * Prisma adapter — the ONLY place that knows Prisma type names.
 *
 * Swapping the database means writing a sibling adapter, not touching the
 * collection descriptors or the HTTP layer.
 */
const PRISMA_TYPES = {
  string: "String",
  text: "String",
  number: "Float",
  boolean: "Boolean",
  json: "Json",
  stringArray: "String[]",
  date: "DateTime",
  objectId: "String",
};

/** Emit a Prisma model block from a collection descriptor. */
export function toPrismaModel(def) {
  const lines = [
    "model " + def.model + " {",
    '  id String @id @default(auto()) @map("_id") @db.ObjectId',
  ];
  for (const field of def.fields) {
    if (field.name === "id") continue;
    const base = field.prisma || PRISMA_TYPES[field.type];
    const optional = !field.required && !base.endsWith("[]");
    lines.push("  " + field.name + " " + base + (optional ? "?" : ""));
  }
  lines.push("}");
  return lines.join("\n");
}

/** Emit a whole schema.prisma from a set of descriptors (one app). */
export function toPrismaSchema(defs, { datasource = "mongodb", urlEnv = "MONGODB_URL" } = {}) {
  const header = [
    "generator client {",
    '  provider = "prisma-client-js"',
    "}",
    "",
    "datasource db {",
    '  provider = "' + datasource + '"',
    '  url      = env("' + urlEnv + '")',
    "}",
    "",
  ].join("\n");
  return header + defs.map(toPrismaModel).join("\n\n") + "\n";
}
