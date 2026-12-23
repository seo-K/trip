import { resolveAmapCredentials, type AmapCredentials } from './amapCredentials';

const credentials = resolveAmapCredentials(window.localStorage, __AMAP_KEY__, window.location.origin);

export const hasAmapKey = credentials !== null;

let loading: Promise<typeof AMap> | null = null;

function appendScript({ key, security }: AmapCredentials): Promise<typeof AMap> {
  // 고덕 스크립트보다 먼저 지정해야 적용됩니다.
  window._AMapSecurityConfig = security;

  return new Promise((resolve, reject) => {
    const params = new URLSearchParams({
      v: '2.0',
      key,
      plugin: 'AMap.ToolBar,AMap.Geolocation',
    });
    const script = document.createElement('script');
    const fail = () => {
      script.remove();
      reject(new Error('고덕지도 스크립트를 불러오지 못했습니다.'));
    };
    script.src = `https://webapi.amap.com/maps?${params}`;
    script.onload = () => (window.AMap ? resolve(window.AMap) : fail());
    script.onerror = fail;
    document.head.append(script);
  });
}

/** 고덕 스크립트를 한 번만 불러옵니다. 실패하면 다음 호출에서 다시 시도합니다. */
export function loadAmap(): Promise<typeof AMap> {
  if (!credentials) return Promise.reject(new Error('고덕 키가 없습니다.'));
  loading ??= appendScript(credentials).catch((error: unknown) => {
    loading = null;
    throw error;
  });
  return loading;
}
