/**
 * no_cache.js - the response wrapper every manager collection route shares.
 *
 * Manager routes must never let a proxy or the browser replay a collection
 * list: an edit not yet saved in the UI would look lost. Twelve routes used to
 * copy this 25-line wrapper; one function owns it now.
 *
 * `rateLimit` is opt-in per route because only public write endpoints need it
 * (artist-contact: 5 posts / 10 min).
 */
import { createApiHandler } from "@/app/api/_lib/api_shell";
import { rateLimit } from "@/app/api/_lib/rateLimit";

const NO_CACHE_HEADERS = {
  "Content-Type": "application/json",
  "Cache-Control": "no-store, no-cache, must-revalidate",
  Pragma: "no-cache",
  Expires: "0",
};

export function noCacheJson(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: NO_CACHE_HEADERS });
}

export function createNoCacheApiHandler(config, { rateLimit: limitOptions } = {}) {
  const handlers = createApiHandler(config);
  const wrapped = {};
  for (const [method, handler] of Object.entries(handlers)) {
    if (typeof handler !== "function") continue;
    wrapped[method] = async (request) => {
      if (limitOptions) {
        const { methods, ...policy } = limitOptions;
        if (!methods || methods.includes(method)) {
          const limited = rateLimit(request, policy);
          if (limited) return limited;
        }
      }
      const response = await handler(request);
      return noCacheJson(await response.json(), response.status);
    };
  }
  return wrapped;
}
