import { useEffect, useState } from 'react';
import AMapLoader from '@amap/amap-jsapi-loader';

export const AMAP_PLUGINS = [
  'AMap.PlaceSearch',
  'AMap.AutoComplete',
  'AMap.Geocoder',
  'AMap.ToolBar',
  'AMap.Scale',
  'AMap.Geolocation',
];

/**
 * Module-level singleton. The loader injects the `webapi.amap.com/maps` script,
 * which may only happen once per document — this also survives React StrictMode's
 * double-mount in development.
 */
let loaderPromise = null;

const LOAD_TIMEOUT_MS = 12_000;

/** 연결이 느려 응답이 없으면 실패로 보고 오프라인 지도로 넘어가게 한다. */
function withTimeout(promise) {
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      setTimeout(() => reject(new Error('고덕지도 응답 시간 초과')), LOAD_TIMEOUT_MS);
    }),
  ]);
}

/**
 * Loads the Amap JS API v2.0.
 *
 * `window._AMapSecurityConfig` MUST be assigned before the SDK script is injected;
 * Amap ignores it if set afterwards. Because the SDK cannot be re-initialised with
 * different credentials in the same document, changing keys triggers a full page
 * reload (see SettingsContext.saveKeys) — so this hook never handles a key change
 * mid-life.
 *
 * @returns {{AMap: object|null, status: 'idle'|'loading'|'ready'|'error', error: Error|null}}
 */
export function useAmapLoader(credentials) {
  const [state, setState] = useState(() => ({
    AMap: null,
    status: credentials ? 'loading' : 'idle',
    error: null,
  }));

  useEffect(() => {
    if (!credentials) {
      setState({ AMap: null, status: 'idle', error: null });
      return;
    }

    if (!loaderPromise) {
      // Order matters: security config first, then the script injection below.
      window._AMapSecurityConfig = credentials.security;
      loaderPromise = withTimeout(
        AMapLoader.load({
          key: credentials.key,
          version: '2.0',
          plugins: AMAP_PLUGINS,
        }),
      );
    }

    let cancelled = false;
    setState((prev) => (prev.status === 'ready' ? prev : { ...prev, status: 'loading' }));

    loaderPromise
      .then((AMap) => {
        if (!cancelled) setState({ AMap, status: 'ready', error: null });
      })
      .catch((error) => {
        // Let a later mount retry rather than caching the failure forever.
        loaderPromise = null;
        if (!cancelled) setState({ AMap: null, status: 'error', error });
      });

    return () => {
      cancelled = true;
    };
  }, [credentials]);

  return state;
}
