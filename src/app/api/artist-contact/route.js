/**
 * /api/artist-contact - collection CRUD.
 *
 * The handler body lives in api/_lib/api_shell.js; this file declares which
 * config it reads and that responses must never be cached. The no-cache
 * wrapper used to be copied into every route (12 copies).
 */
import { ArtistContactApiConfig } from "@/app/api/_config/artist_contact_api_config";
import { createNoCacheApiHandler } from "@/app/api/_lib/no_cache";

// Public contact endpoint: the only one of these that a stranger can POST to.
export const { GET, POST, PUT, DELETE } = createNoCacheApiHandler(ArtistContactApiConfig, {
  rateLimit: { name: "artist-contact", limit: 5, windowMs: 10 * 60 * 1000, methods: ["POST"] },
});
