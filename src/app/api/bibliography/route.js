/**
 * /api/bibliography - collection CRUD.
 *
 * The handler body lives in api/_lib/api_shell.js; this file declares which
 * config it reads and that responses must never be cached. The no-cache
 * wrapper used to be copied into every route (12 copies).
 */
import { bibliographyApiConfig } from "@/app/api/_config/bibliography_api_config";
import { createNoCacheApiHandler } from "@/app/api/_lib/no_cache";

export const { GET, POST, PUT, DELETE } = createNoCacheApiHandler(bibliographyApiConfig);
