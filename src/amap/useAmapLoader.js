import { useCallback, useEffect, useState } from 'react';
import AMapLoader from '@amap/amap-jsapi-loader';
import { useOnline } from '../utils/useOnline.js';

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

class LoadTimeoutError extends Error {}

/** 연결이 느려 응답이 없으면 실패로 보고 오프라인 지도로 넘어가게 한다. */
function withTimeout(promise) {
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      setTimeout(() => reject(new LoadTimeoutError('고덕지도 응답 시간 초과')), LOAD_TIMEOUT_MS);
    }),
  ]);
}

function loadAmap(credentials) {
  if (loaderPromise) return loaderPromise;
  // Order matters: security config first, then the script injection below.
  window._AMapSecurityConfig = credentials.security;
  loaderPromise = withTimeout(
    AMapLoader.load({ key: credentials.key, version: '2.0', plugins: AMAP_PLUGINS }),
  ).catch((error) => {
    loaderPromise = null;
    // 로더는 한 번 실패하면 계속 실패로 답하므로 처음 상태로 돌린다.
    // 응답이 늦을 뿐이면 다음 시도가 그 응답을 이어서 기다리게 둔다.
    if (!(error instanceof LoadTimeoutError)) AMapLoader.reset();
    throw error;
  });
  return loaderPromise;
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
 * 인터넷이 끊겨 있으면 기다렸다가 연결되면 불러온다. 다시 시도하는 동안에는 status가 'error'로
 * 남고 retrying이 true라, 보고 있던 오프라인 지도를 치우지 않아도 된다.
 *
 * @returns {{AMap: object|null, status: 'idle'|'loading'|'ready'|'error', retrying: boolean, retry: () => void}}
 */
export function useAmapLoader(credentials) {
  const online = useOnline();
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState(() => ({
    AMap: null,
    status: credentials ? 'loading' : 'idle',
    retrying: false,
  }));

  useEffect(() => {
    if (!credentials) return undefined;
    const failed = { AMap: null, status: 'error', retrying: false };
    if (!online) {
      setState((prev) => (prev.status === 'ready' ? prev : failed));
      return undefined;
    }

    let cancelled = false;
    setState((prev) => (prev.status === 'error' ? { ...prev, retrying: true } : prev));
    loadAmap(credentials).then(
      (AMap) => {
        if (!cancelled) setState({ AMap, status: 'ready', retrying: false });
      },
      () => {
        if (!cancelled) setState(failed);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [credentials, online, attempt]);

  const retry = useCallback(() => setAttempt((count) => count + 1), []);
  return { ...state, retry };
}
