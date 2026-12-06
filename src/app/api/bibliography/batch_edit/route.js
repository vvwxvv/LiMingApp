/**
 * PUT /api/bibliography/batch_edit - update many by id.
 *
 * One handler for every collection (api/_lib/batch_api_shell.js). This file only
 * declares the config, the request payload key and the artist auto-fill hook.
 */
import { bibliographyApiConfig } from "@/app/api/_config/bibliography_api_config";
import { createBatchApiHandler } from "@/app/api/_lib/batch_api_shell";
import { noCacheJson } from "@/app/api/_lib/no_cache";
import { autoFillArtist } from "@/utils/artistFill.server";

const handlers = createBatchApiHandler({
  ...bibliographyApiConfig,
  payloadKeys: ["bibliography", "items"],
  beforeItemUpdate: (item) => autoFillArtist(item, item.language),
});

export async function PUT(request) {
  const response = await handlers.PUT(request);
  return noCacheJson(await response.json(), response.status);
}

export async function GET() {
  const response = await handlers.GET();
  return noCacheJson(await response.json(), response.status);
}
