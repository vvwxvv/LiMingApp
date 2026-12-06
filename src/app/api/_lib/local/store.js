// Local, file-backed replacement for MongoDB collections.
//
// DATA_SOURCE=local makes getDb() return this in-memory store (seeded from
// data/local-db/seed, persisted to data/local-db/runtime). It implements only
// the subset of the Mongo driver API this app uses; anything else throws
// LOCAL_UNSUPPORTED so a missing feature can never pass silently.
import fs from "node:fs";
import path from "node:path";
import { ObjectId } from "mongodb";
import { assertSafeDataDir } from "./dataDirGuard.mjs";

const ROOT = process.env.LOCAL_DATA_DIR || "src/data/local-db";
assertSafeDataDir(process.cwd(), process.env.LOCAL_DATA_DIR);
// Single source of truth for the resolved data dir (the data-source route reports it).
export const DATA_ROOT = path.resolve(ROOT);
/** How many timestamped snapshots to keep per collection. */
const BACKUP_KEEP = 10;
const SEED = path.join(ROOT, "seed");
const RUNTIME = path.join(ROOT, "runtime");

const isObjectId = (v) => v && typeof v.toHexString === "function";
const clone = (v) => (v === undefined ? v : JSON.parse(JSON.stringify(v)));

function getPath(obj, key) {
  return key.split(".").reduce((acc, part) => (acc == null ? undefined : acc[part]), obj);
}
function setPath(obj, key, value) {
  const parts = key.split(".");
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    if (cur[parts[i]] == null || typeof cur[parts[i]] !== "object") cur[parts[i]] = {};
    cur = cur[parts[i]];
  }
  cur[parts[parts.length - 1]] = value;
}
function unsetPath(obj, key) {
  const parts = key.split(".");
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    if (cur == null) return;
    cur = cur[parts[i]];
  }
  if (cur) delete cur[parts[parts.length - 1]];
}

function normalize(value) {
  if (isObjectId(value)) return value.toHexString();
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.map(normalize);
  if (value && typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = normalize(v);
    return out;
  }
  return value;
}

function equal(a, b) {
  if (isObjectId(a)) a = a.toHexString();
  if (isObjectId(b)) b = b.toHexString();
  if (a === b) return true;
  if (a == null || b == null) return a == null && b == null;
  if (typeof a === "object" && typeof b === "object") return JSON.stringify(a) === JSON.stringify(b);
  return false;
}

function matches(doc, filter) {
  if (!filter || Object.keys(filter).length === 0) return true;
  for (const [key, cond] of Object.entries(filter)) {
    if (key === "$or") {
      if (!Array.isArray(cond) || !cond.some((f) => matches(doc, f))) return false;
      continue;
    }
    if (key === "$and") {
      if (!Array.isArray(cond) || !cond.every((f) => matches(doc, f))) return false;
      continue;
    }
    const value = getPath(doc, key);
    if (cond && typeof cond === "object" && !Array.isArray(cond) && !isObjectId(cond)) {
      for (const [op, operand] of Object.entries(cond)) {
        if (op === "$options") continue;
        if (op === "$in") {
          if (!operand.some((v) => equal(value, v))) return false;
        } else if (op === "$nin") {
          if (operand.some((v) => equal(value, v))) return false;
        } else if (op === "$ne") {
          if (equal(value, operand)) return false;
        } else if (op === "$exists") {
          if (Boolean(operand) !== (value !== undefined)) return false;
        } else if (op === "$regex") {
          const flags = cond.$options || "";
          const re = operand instanceof RegExp ? operand : new RegExp(String(operand), flags);
          if (typeof value !== "string" || !re.test(value)) return false;
        } else if (op === "$gt") {
          if (!(value > operand)) return false;
        } else if (op === "$gte") {
          if (!(value >= operand)) return false;
        } else if (op === "$lt") {
          if (!(value < operand)) return false;
        } else if (op === "$lte") {
          if (!(value <= operand)) return false;
        } else {
          throw new Error("LOCAL_UNSUPPORTED filter operator: " + op);
        }
      }
      continue;
    }
    if (!equal(value, cond)) return false;
  }
  return true;
}

function project(doc, projection) {
  if (!projection || Object.keys(projection).length === 0) return clone(doc);
  const include = Object.entries(projection).filter(([, v]) => v === 1 || v === true);
  if (include.length === 0) {
    const out = clone(doc);
    for (const [k, v] of Object.entries(projection)) if (v === 0 || v === false) unsetPath(out, k);
    return out;
  }
  const out = {};
  for (const [k] of include) {
    const v = getPath(doc, k);
    if (v !== undefined) setPath(out, k, clone(v));
  }
  if (projection._id !== 0 && projection._id !== false && doc._id !== undefined) out._id = doc._id;
  return out;
}

class Cursor {
  constructor(docs) { this.docs = docs; this._sort = null; this._skip = 0; this._limit = Infinity; }
  sort(spec) { this._sort = spec; return this; }
  skip(n) { this._skip = n; return this; }
  limit(n) { this._limit = n; return this; }
  async toArray() {
    let docs = this.docs.slice();
    if (this._sort) {
      const [[field, dir]] = Object.entries(this._sort);
      docs.sort((a, b) => {
        const av = getPath(a, field);
        const bv = getPath(b, field);
        if (av === bv) return 0;
        if (av == null) return 1;
        if (bv == null) return -1;
        return (av > bv ? 1 : -1) * (dir < 0 ? -1 : 1);
      });
    }
    return docs.slice(this._skip, this._skip + this._limit);
  }
}

class LocalCollection {
  constructor(name) {
    this.name = name;
    this.file = path.join(RUNTIME, name + ".json");
    this.seedFile = path.join(SEED, name + ".json");
    this.docs = null;
  }
  _load() {
    if (this.docs) return this.docs;
    fs.mkdirSync(RUNTIME, { recursive: true });
    let raw = [];
    const source = fs.existsSync(this.file) ? this.file : this.seedFile;
    if (fs.existsSync(source)) {
      try { raw = JSON.parse(fs.readFileSync(source, "utf8")); } catch { raw = []; }
      if (source === this.seedFile) fs.writeFileSync(this.file, JSON.stringify(raw, null, 2));
    }
    this.docs = raw.map((d) => normalize(d));
    return this.docs;
  }
  _save() {
    const tmp = this.file + ".tmp";
    fs.writeFileSync(tmp, JSON.stringify(this.docs, null, 2));
    // Keep the state we are about to replace, as a timestamped snapshot. One
    // rolling .bak is not enough: a delete followed by any later write would
    // overwrite the only copy of what was deleted.
    if (fs.existsSync(this.file)) {
      try {
        const stamp = new Date().toISOString().replace(/[:.]/g, "-");
        let target = this.file + ".bak-" + stamp;
        let n = 1;
        while (fs.existsSync(target)) target = this.file + ".bak-" + stamp + "-" + n++;
        fs.copyFileSync(this.file, target);
        const mine = fs.readdirSync(path.dirname(this.file))
          .filter((f) => f.startsWith(this.name + ".json.bak-"))
          .sort()
          .reverse();
        for (const old of mine.slice(BACKUP_KEEP)) fs.rmSync(path.join(path.dirname(this.file), old), { force: true });
      } catch { /* never block a save */ }
    }
    fs.renameSync(tmp, this.file);
  }
  find(filter = {}, options = {}) {
    const docs = this._load().filter((d) => matches(d, normalize(filter))).map((d) => project(d, options.projection));
    return new Cursor(docs);
  }
  async findOne(filter = {}, options = {}) {
    const docs = this._load().filter((d) => matches(d, normalize(filter)));
    if (!docs.length) return null;
    return project(docs[0], options.projection);
  }
  async insertOne(doc) {
    const _id = isObjectId(doc._id) ? doc._id.toHexString() : (doc._id || new ObjectId().toHexString());
    this._load().push(normalize({ ...doc, _id }));
    this._save();
    return { insertedId: new ObjectId(_id) };
  }
  async insertMany(docs) {
    const out = [];
    for (const doc of docs) out.push((await this.insertOne(doc)).insertedId);
    return { insertedIds: out, insertedCount: out.length };
  }
  _applyUpdate(doc, update, isInsert = false) {
    for (const [op, fields] of Object.entries(update)) {
      if (op === "$set") {
        for (const [k, v] of Object.entries(fields)) setPath(doc, k, clone(normalize(v)));
      } else if (op === "$setOnInsert") {
        if (!isInsert) continue;
        for (const [k, v] of Object.entries(fields)) setPath(doc, k, clone(normalize(v)));
      } else if (op === "$unset") {
        for (const k of Object.keys(fields)) unsetPath(doc, k);
      } else {
        throw new Error("LOCAL_UNSUPPORTED update operator: " + op);
      }
    }
    return doc;
  }
  async updateOne(filter, update, options = {}) {
    const f = normalize(filter);
    const idx = this._load().findIndex((d) => matches(d, f));
    if (idx === -1) {
      if (!options.upsert) return { matchedCount: 0, modifiedCount: 0 };
      const base = {};
      for (const [k, v] of Object.entries(f)) if (!k.startsWith("$") && typeof v !== "object") setPath(base, k, v);
      const doc = this._applyUpdate({ ...base, _id: new ObjectId().toHexString() }, update, true);
      this.docs.push(doc); this._save();
      return { matchedCount: 0, modifiedCount: 0, upsertedId: new ObjectId(doc._id) };
    }
    const before = JSON.stringify(this.docs[idx]);
    this._applyUpdate(this.docs[idx], update);
    this._save();
    return { matchedCount: 1, modifiedCount: before === JSON.stringify(this.docs[idx]) ? 0 : 1 };
  }
  async updateMany(filter, update) {
    const f = normalize(filter);
    let n = 0;
    for (const doc of this._load()) {
      if (matches(doc, f)) { this._applyUpdate(doc, update); n++; }
    }
    if (n) this._save();
    return { matchedCount: n, modifiedCount: n };
  }
  async deleteOne(filter) {
    const f = normalize(filter);
    const idx = this._load().findIndex((d) => matches(d, f));
    if (idx === -1) return { deletedCount: 0 };
    this.docs.splice(idx, 1); this._save();
    return { deletedCount: 1 };
  }
  async deleteMany(filter) {
    const f = normalize(filter);
    const before = this._load().length;
    this.docs = this.docs.filter((d) => !matches(d, f));
    if (this.docs.length !== before) this._save();
    return { deletedCount: before - this.docs.length };
  }
  async countDocuments(filter = {}) {
    const f = normalize(filter);
    return this._load().filter((d) => matches(d, f)).length;
  }
  async estimatedDocumentCount() { return this._load().length; }
  async createIndex() { return "local"; }
  aggregate(pipeline = []) {
    let docs = this._load().map(clone);
    for (const stage of pipeline) {
      const [op] = Object.keys(stage);
      if (op === "$match") {
        docs = docs.filter((d) => matches(d, normalize(stage.$match)));
      } else if (op === "$project") {
        docs = docs.map((d) => project(d, stage.$project));
      } else if (op === "$group") {
        const spec = stage.$group || {};
        const keyExpr = spec._id;
        const groups = new Map();
        for (const d of docs) {
          const raw = typeof keyExpr === "string" && keyExpr.startsWith("$") ? getPath(d, keyExpr.slice(1)) : keyExpr;
          const key = JSON.stringify(raw === undefined ? null : raw);
          if (!groups.has(key)) groups.set(key, { _id: raw === undefined ? null : raw });
        }
        docs = [...groups.values()];
      } else if (op === "$sort") {
        const [[field, dir]] = Object.entries(stage.$sort);
        docs.sort((a, b) => {
          const av = getPath(a, field);
          const bv = getPath(b, field);
          if (av === bv) return 0;
          if (av == null) return 1;
          if (bv == null) return -1;
          return (av > bv ? 1 : -1) * (dir < 0 ? -1 : 1);
        });
      } else {
        throw new Error("LOCAL_UNSUPPORTED aggregation stage: " + op);
      }
    }
    return { toArray: async () => docs };
  }
  async bulkWrite(ops = []) {
    let modified = 0;
    for (const op of ops) {
      if (op.updateOne) {
        const r = await this.updateOne(op.updateOne.filter, op.updateOne.update, op.updateOne);
        modified += r.modifiedCount || 0;
      } else if (op.deleteOne) {
        await this.deleteOne(op.deleteOne.filter);
      } else if (op.insertOne) {
        await this.insertOne(op.insertOne.document);
      } else {
        throw new Error("LOCAL_UNSUPPORTED bulkWrite op: " + Object.keys(op).join(","));
      }
    }
    return { modifiedCount: modified };
  }
}

function createDb() {
  const collections = new Map();
  return {
    databaseName: "local",
    collection(name) {
      if (!collections.has(name)) collections.set(name, new LocalCollection(name));
      return collections.get(name);
    },
    async listCollections() {
      const files = fs.existsSync(SEED) ? fs.readdirSync(SEED).filter((f) => f.endsWith(".json") && f !== "_meta.json") : [];
      return files.map((f) => ({ name: f.replace(/\.json$/, "") }));
    },
  };
}

export function getLocalDb() {
  if (!globalThis.__LM_LOCAL_DB__) {
    globalThis.__LM_LOCAL_DB__ = createDb();
    console.debug("[data] source=local dir=" + ROOT);
  }
  return globalThis.__LM_LOCAL_DB__;
}
