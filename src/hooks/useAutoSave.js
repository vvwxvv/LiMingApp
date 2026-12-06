// useAutoSave.js — reusable interval auto-save with user-selectable minutes.
//
//   const { status, lastSavedAt } = useAutoSave(dirty, minutes, saveFn);
//
// dirty   : boolean — true when there are unsaved changes.
// minutes : number  — save interval in minutes (2 / 5 / 10).
// saveFn  : async () => void — the batch PATCH/commit.
//
// status: 'idle' | 'saving' | 'saved'. Fires an interval and returns lastSavedAt
// so the UI can show "saved 14:32". Reads the latest saveFn via a ref so the
// interval never closes over a stale closure.

import { useEffect, useRef, useState } from 'react';

export const AUTO_SAVE_MINUTES = [2, 5, 10];

export function useAutoSave(dirty, minutes, saveFn) {
  const [status, setStatus] = useState('idle');
  const [lastSavedAt, setLastSavedAt] = useState(null);
  const saveRef = useRef(saveFn);
  useEffect(() => { saveRef.current = saveFn; }, [saveFn]);

  useEffect(() => {
    if (!dirty) return undefined;
    const ms = Math.max(1, Number(minutes) || 5) * 60000;
    const tick = async () => {
      setStatus('saving');
      try {
        await saveRef.current();
        setStatus('saved');
        setLastSavedAt(new Date());
      } catch (err) {
        setStatus('idle');
        console.error('[useAutoSave] save failed', err);
      }
    };
    const timer = setInterval(tick, ms);
    return () => clearInterval(timer);
  }, [dirty, minutes]);

  return { status, lastSavedAt, saving: status === 'saving' };
}
