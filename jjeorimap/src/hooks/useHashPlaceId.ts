import { useSyncExternalStore } from 'react';
import { parsePlaceId } from '../lib/route';

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

export function useHashPlaceId(): string | null {
  return useSyncExternalStore(subscribe, () => parsePlaceId(window.location.hash));
}
