// One rule for every DB/user-provided image src: it must be a real path
// ("/..." local) or an absolute http(s) URL. Anything else is ignored so a bad
// value can never crash next/image or blank a page.
export function isValidImageSrc(src) {
  const s = String(src ?? "").trim();
  return s.startsWith("/") || /^https?:\/\//i.test(s);
}

/** src if valid, else "" (callers can fall back to a plate / nothing). */
export function safeImageSrc(src) {
  return isValidImageSrc(src) ? String(src).trim() : "";
}
