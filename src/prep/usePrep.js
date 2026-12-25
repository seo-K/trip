import { useState } from 'react';
import { splitPrep } from './prepItems.js';
import { DEVICE, loadPrep, savePrep, togglePrep } from './prepStore.js';

/**
 * 출발 준비 상태.
 *
 * @param {string} tripId
 * @param {{booking: boolean, offline: boolean}} auto 앱이 아는 상태
 */
export function usePrep(tripId, auto) {
  const [prep, setPrep] = useState(loadPrep);

  const toggle = (item) => {
    const next = togglePrep(prep, item.scope === 'device' ? DEVICE : tripId, item.id);
    savePrep(next);
    setPrep(next);
  };

  return { ...splitPrep({ prep, tripId, auto }), toggle };
}
