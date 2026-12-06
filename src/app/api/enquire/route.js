// app/api/enquire/route.js - Enquire API

import { createApiHandler } from "@/app/api/_lib/api_shell";
import { writeGuard } from "@/app/api/_lib/requestGuard";
import { rateLimit } from "@/app/api/_lib/rateLimit";
import { enquireApiConfig } from "@/app/api/_config/enquire_api_config";

const config = {
  ...enquireApiConfig,
  afterCreate: async (data, result) => {
    console.debug("Enquire - Created:", result.insertedId);
  },
};

const handlers = createApiHandler(config);
// GET lists submissions (email/phone): manager only.
export async function GET(request) {
  const denied = writeGuard(request);
  if (denied) return denied;
  return handlers.GET(request);
}
// Anonymous enquiries: 5 per IP per 10 minutes.
export async function POST(request) {
  const limited = rateLimit(request, { name: "enquire", limit: 5, windowMs: 10 * 60 * 1000 });
  if (limited) return limited;
  return handlers.POST(request);
}
export const PUT = handlers.PUT;
export const DELETE = handlers.DELETE;
