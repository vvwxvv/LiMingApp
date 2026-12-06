/**
 * Artist / brand identity helpers (client-safe).
 *
 * Identity is CONTENT: it lives in the database (About.artist,
 * ArtistContact.artist_name), never in NEXT_PUBLIC_APP_PERSON_* env vars. The
 * database lookups live in `artistFill.server.js` so that importing this file
 * from a client component cannot pull `node:fs` into the browser bundle.
 */

/** Normalize the app type so "Artist Website", "artist web", etc. all work. */
const getAppType = () =>
  String(process.env.NEXT_PUBLIC_APP_TYPE || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

/**
 * True when this build is the artist's own website (as opposed to a gallery).
 * Exported because other UI (e.g. batch-edit grouping) needs the same check:
 * on an artist website every record belongs to one artist, so grouping by
 * artist is meaningless — group by year / series instead.
 */
export const isArtistWebsite = () => {
  const appType = getAppType();
  return appType === "artist web" || appType === "artist website";
};

const isGalleryWebsite = () => {
  const appType = getAppType();
  return appType === "gallery web" || appType === "gallery website";
};

/**
 * Check if the artist field should be hidden in forms.
 * @returns {boolean} True for artist websites (the value is derived, not typed)
 */
export function shouldHideArtistField() {
  if (isGalleryWebsite()) return false;
  if (isArtistWebsite()) return true;
  return false;
}

/**
 * Default value for the artist form field.
 *
 * @param {string} fallbackValue - value used on gallery sites (manual entry)
 * @param {string} identityName - artist name from the database (useArtistIdentity)
 * @returns {string}
 */
/**
 * Artist name from environment, for artist websites.
 *
 * Source: NEXT_PUBLIC_ARTIST_NAME_CN / NEXT_PUBLIC_ARTIST_NAME_EN. Set once in
 * .env; every record and form auto-fills from here, so the artist never types
 * their own name. Language-aware: CN -> 李明, EN -> Li Ming.
 */
export function getArtistNameFromEnv(language = "EN") {
  const lang = String(language).toUpperCase() === "CN" ? "CN" : "EN";
  return String(process.env["NEXT_PUBLIC_ARTIST_NAME_" + lang] || "").trim();
}
export function getFormArtistValue(fallbackValue = "", identityName = "", language = "EN") {
  if (shouldHideArtistField()) return getArtistNameFromEnv(language) || identityName || "";
  return fallbackValue;
}

/**
 * Which kind of site this build is, from NEXT_PUBLIC_APP_TYPE.
 *
 * @returns {"artist"|"gallery"|"project"|"unknown"}
 */
export function getAppTypeKind() {
  const appType = getAppType();
  if (appType === "artist web" || appType === "artist website") return "artist";
  if (appType === "gallery web" || appType === "gallery website") return "gallery";
  if (appType === "project web" || appType === "project website") return "project";
  return "unknown";
}

