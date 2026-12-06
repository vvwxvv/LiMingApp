// src/app/api/_lib/adminAuth.js
//
// One credential for every privileged API: the pattern session cookie
// (lm_session, see src/lib/patternSession.js).
//
// The Phase-0 stopgaps are gone on purpose:
//   - x-admin-token / ADMIN_API_TOKEN: no such secret is configured for this
//     app any more; keeping it would be a second, unlogged way in.
//   - Authorization: Bearer <JWT> from /api/auth/login: that route is retired
//     (see /api/auth/login returning 410), so its tokens would be orphans.
// Add another credential only together with an audit of every write route.

import { isSessionValid } from "@/lib/patternSession";
import { isSameOrigin } from "@/app/api/_lib/requestGuard";

/** True when the request carries a valid pattern session. */
export function isAuthorizedAdmin(request) {
  return isSameOrigin(request) && isSessionValid(request);
}
