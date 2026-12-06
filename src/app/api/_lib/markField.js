// mark normalisation (needs mediaMarks, which is alias-based).
import { cleanMarkForStore } from '@/utils/mediaMarks';

/**
 * mark is a JSON object now ({ value, hide }). Normalise whatever was
 * submitted (scalar form string or full JSON) before sanitising, keeping the
 * existing page hides when a plain string was sent.
 */
export function normalizeMarkField(config, data, existingMark) {
  if (!data || typeof data !== 'object') return data;
  if (!config?.jsonFields?.includes('mark')) return data;
  if (!('mark' in data)) return data;
  return { ...data, mark: cleanMarkForStore(data.mark, existingMark) };
}
