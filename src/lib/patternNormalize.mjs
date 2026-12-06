// Shared normalization for the 3x3 pattern lock.
// UI point ids are 1..9 (row-major), duplicates are removed preserving order,
// and no intermediate points are inserted when a drag skips over one.
export const PATTERN_MIN_POINTS = 6;
export const PATTERN_GRID = 3;
export const PATTERN_MAX_POINT = PATTERN_GRID * PATTERN_GRID;

function parsePatternInput(input) {
  const raw = Array.isArray(input)
    ? input
    : String(input ?? "").split(/[^0-9]+/).filter(Boolean).map(Number);
  return raw.map((value) => {
    const n = Number(value);
    if (!Number.isInteger(n) || n < 1 || n > PATTERN_MAX_POINT) {
      throw new Error("Invalid pattern point: " + String(value));
    }
    return n;
  });
}

/** UI-side normalisation: keep first occurrence of each point. */
export function normalizePattern(input) {
  const out = [];
  for (const n of parsePatternInput(input)) {
    if (!out.includes(n)) out.push(n);
  }
  return out;
}

/** Server-side strict validation: duplicates mean a broken client. */
export function assertPatternInput(input) {
  const raw = parsePatternInput(input);
  if (new Set(raw).size !== raw.length) {
    throw new Error("Duplicate pattern points are not allowed");
  }
  if (raw.length < PATTERN_MIN_POINTS) {
    throw new Error("Pattern must contain at least " + PATTERN_MIN_POINTS + " points");
  }
  return raw;
}

export function isValidPattern(input) {
  return normalizePattern(input).length >= PATTERN_MIN_POINTS;
}

export function patternKey(input) {
  return normalizePattern(input).join("-");
}

/**
 * Android-style canonicalisation: when a segment passes over an untouched
 * grid point, that point is part of the gesture even if the pointer jumped it.
 * 1 -> 9 becomes 1,5,9; 1 -> 3 becomes 1,2,3. This makes the recorded pattern
 * independent of drag speed and mouse step count.
 */
export function expandPattern(input) {
  const base = normalizePattern(input);
  if (base.length < 2) return base;
  const out = [base[0]];
  for (let i = 1; i < base.length; i += 1) {
    const from = base[i - 1];
    const to = base[i];
    const fr = Math.floor((from - 1) / PATTERN_GRID);
    const fc = (from - 1) % PATTERN_GRID;
    const tr = Math.floor((to - 1) / PATTERN_GRID);
    const tc = (to - 1) % PATTERN_GRID;
    const dr = tr - fr;
    const dc = tc - fc;
    if (dr !== 0 || dc !== 0) {
      if (Math.abs(dr) % 2 === 0 && Math.abs(dc) % 2 === 0) {
        const mid = (fr + dr / 2) * PATTERN_GRID + (fc + dc / 2) + 1;
        if (!out.includes(mid)) out.push(mid);
      }
    }
    if (!out.includes(to)) out.push(to);
  }
  return out;
}
