/**
 * The single client-side entry point for API calls.
 *
 * Rules (see docs/REFACTOR_GUIDE.md):
 *  - components never call fetch directly; they use hooks built on this.
 *  - every non-2xx becomes an ApiError, so a failed write can never be
 *    reported as success.
 *  - 401 emits an auth:expired event (the manager gate listens for it).
 */

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'unknown', body = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.body = body;
  }

  get isUnauthorized() {
    return this.status === 401;
  }
}

const AUTH_EXPIRED_EVENT = 'auth:expired';

function emitAuthExpired() {
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    window.dispatchEvent(new CustomEvent(AUTH_EXPIRED_EVENT));
  }
}

export async function apiFetch(path, options = {}) {
  const { method = 'GET', body, headers, signal, cache, fetchImpl } = options;
  const doFetch = fetchImpl || fetch;

  const init = { method, signal, ...(cache ? { cache } : {}) };
  if (body !== undefined) {
    init.headers = { 'Content-Type': 'application/json', ...(headers || {}) };
    init.body = typeof body === 'string' ? body : JSON.stringify(body);
  } else if (headers) {
    init.headers = headers;
  }

  let res;
  try {
    res = await doFetch(path, init);
  } catch (cause) {
    throw new ApiError('Network error', { status: 0, code: 'network', body: { cause: String(cause) } });
  }

  const raw = await res.text();
  let json = null;
  if (raw) {
    try { json = JSON.parse(raw); } catch { json = null; }
  }

  if (!res.ok) {
    const message =
      (json && (json.message || (json.error && json.error.message))) ||
      'Request failed (' + res.status + ')';
    const code = (json && json.error && json.error.code) || 'http_' + res.status;
    if (res.status === 401) emitAuthExpired();
    throw new ApiError(message, { status: res.status, code, body: json });
  }

  return json;
}

/** Unwrap the app convention: list endpoints answer { data: [...] }. */
export function unwrapList(json) {
  if (Array.isArray(json)) return json;
  if (json && Array.isArray(json.data)) return json.data;
  return [];
}
