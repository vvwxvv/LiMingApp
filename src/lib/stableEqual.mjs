/**
 * Compare two JSON-able values by their canonical JSON form, independent of key
 * insertion order. Used to skip a write when a form re-reports a schema that is
 * identical to what is already stored.
 */
export function stableEqual(a, b) {
  const key = (o) =>
    o && typeof o === "object" && !Array.isArray(o)
      ? Object.keys(o)
          .sort()
          .map((k) => k + ":" + key(o[k]))
          .join("|")
      : Array.isArray(o)
        ? "[" + o.map(key).join(",") + "]"
        : JSON.stringify(o);
  return key(a) === key(b);
}
