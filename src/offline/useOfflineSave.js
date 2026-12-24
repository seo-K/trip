import { useCallback, useEffect, useRef, useState } from 'react';
import { isCitySaved, saveCity } from './offlineSave.js';

const NO_CITY = 'none';

/**
 * "오프라인에서 보기" 저장 상태.
 *
 * @returns {{status: 'idle'|'saving'|'saved'|'failed', percent: number, save: Function, cancel: Function}}
 */
export function useOfflineSave(cityId = NO_CITY) {
  const [state, setState] = useState({ status: 'idle', percent: 0 });
  const abortRef = useRef(null);
  const id = cityId ?? NO_CITY;

  useEffect(() => {
    let cancelled = false;
    setState({ status: 'idle', percent: 0 });
    isCitySaved(id)
      .then((saved) => {
        if (saved && !cancelled) setState({ status: 'saved', percent: 100 });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      abortRef.current?.abort();
    };
  }, [id]);

  const save = useCallback(async () => {
    const abort = new AbortController();
    abortRef.current = abort;
    setState({ status: 'saving', percent: 0 });
    try {
      await saveCity(id, {
        signal: abort.signal,
        onProgress: (ratio) => setState({ status: 'saving', percent: Math.round(ratio * 100) }),
      });
      if (!abort.signal.aborted) setState({ status: 'saved', percent: 100 });
    } catch (error) {
      if (abort.signal.aborted) return;
      console.warn('[offline] 저장 실패', error);
      setState({ status: 'failed', percent: 0 });
    }
  }, [id]);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    setState({ status: 'idle', percent: 0 });
  }, []);

  return { ...state, save, cancel };
}
