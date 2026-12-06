import { isArtistWebsite, getArtistNameFromEnv } from "@/utils/artistUtils";

/**
 * Server-side artist auto-fill (artist websites only).
 *
 * Reads the name from NEXT_PUBLIC_ARTIST_NAME_CN / _EN (via artistUtils), so the
 * artist never types their own name. No-op when the app is not an artist website.
 */
export async function autoFillArtist(data, language = "EN") {
  const artistName = isArtistWebsite() ? getArtistNameFromEnv(language) : null;
  if (artistName && !data?.artist) {
    return { ...data, artist: artistName };
  }
  return data;
}
