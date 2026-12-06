/**
 * imageUploadRequirements — reads src/data/image_upload_requirements.json and
 * turns one schema's entry into (a) the requirement text shown under the
 * dropzone and (b) the filename check. Adding a schema = adding one JSON entry,
 * no component change.
 */
import REQ from "@/data/image_upload_requirements.json";

export function getImageRequirements(entity) {
  const base = REQ.defaults || {};
  const own = REQ[entity] || {};
  return {
    maxSizeKB: 800, formats: ["webp"], requireLowercase: true, onePerRecord: true,
    ...base, ...own
  };
}

export function formatFormats(req) {
  return (req.formats || ["webp"]).map((f) => String(f).toLowerCase()).join(" / ");
}

const TOKEN = { artist: "[a-z0-9_]+", year: "\\d{4}", title: "[a-z0-9_-]+", no: "\\d{2}" };

export function nameRegex(req) {
  const src = String(req.namePattern || "{year}_{title}_{no}").split(/(\{\w+\})/);
  let out = "^";
  for (const part of src) {
    const m = part.match(/^\{(\w+)\}$/);
    if (m) out += TOKEN[m[1]] || ".+";
    else out += part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }
  out += "\\.(" + (req.formats || ["webp"]).join("|") + ")$";
  return new RegExp(out, req.requireLowercase ? "" : "i");
}

export function buildExampleName(req, naming = {}) {
  const ext = (req.formats && req.formats[0]) || "webp";
  const slug = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const artistSlug = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
  const map = {
    year: naming.year || "2024",
    title: slug(naming.title || "red-forest"),
    no: String(naming.no || "01").padStart(2, "0"),
    artist: artistSlug(naming.artist || "li-ming"),
  };
  const name = String(req.namePattern || "{year}_{title}_{no}").replace(/\{(\w+)\}/g, (_, k) => map[k] ?? "");
  return name + "." + ext;
}
