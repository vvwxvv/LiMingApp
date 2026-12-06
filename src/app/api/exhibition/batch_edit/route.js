/**
 * /api/exhibition/batch_edit - update many by id.
 *
 * Shell body: api/_lib/batch_api_shell.js. This file only declares the config
 * and the no-store wrapper (which used to be copied into every route).
 */
import { exhibitionApiConfig } from "@/app/api/_config/exhibition_api_config";
import { createBatchApiHandler } from "@/app/api/_lib/batch_api_shell";
import { noCacheJson } from "@/app/api/_lib/no_cache";

const handlers = createBatchApiHandler(exhibitionApiConfig);

export async function PUT(request) {
  const response = await handlers.PUT(request);
  return noCacheJson(await response.json(), response.status);
}

export async function GET() {
  const response = await handlers.GET();
  return noCacheJson(await response.json(), response.status);
}
