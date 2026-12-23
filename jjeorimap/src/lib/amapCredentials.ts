/** 쩌리바 설정 화면이 고덕 키를 저장하는 항목입니다. src/data/storage.js의 SETTINGS_KEY와 같아야 합니다. */
const ZHELIBA_SETTINGS_KEY = 'trip-app:v1:settings';

export interface AmapCredentials {
  key: string;
  security: AmapSecurityConfig;
}

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

function readZhelibaCredentials(storage: Pick<Storage, 'getItem'>): AmapCredentials | null {
  try {
    const saved = JSON.parse(storage.getItem(ZHELIBA_SETTINGS_KEY) ?? 'null') as Record<string, unknown> | null;
    const key = text(saved?.key);
    const securityJsCode = text(saved?.securityCode);
    return key && securityJsCode ? { key, security: { securityJsCode } } : null;
  } catch {
    return null;
  }
}

/**
 * 쩌리바에서 이 브라우저에 저장한 키를 먼저 쓰고, 없으면 배포할 때 넣은 키를 씁니다.
 * 배포용 보안 키는 netlify/functions/amap-service.mts가 서버에서 붙입니다.
 */
export function resolveAmapCredentials(
  storage: Pick<Storage, 'getItem'>,
  deployedKey: string,
  origin: string,
): AmapCredentials | null {
  const saved = readZhelibaCredentials(storage);
  if (saved) return saved;
  return deployedKey ? { key: deployedKey, security: { serviceHost: `${origin}/_AMapService` } } : null;
}
