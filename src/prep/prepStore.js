/** 직접 표시한 출발 준비. 기기에 한 번만 하는 것과 여행마다 하는 것을 나눠 저장한다. */
const PREP_KEY = 'trip-app:v1:prep';
const OLD_AMAP_KEY = 'trip-app:v1:amapInstalled';
export const DEVICE = 'device';

/** @returns {Record<string, string[]>} 'device' 또는 여행 id마다 끝낸 항목 id */
export function loadPrep() {
  try {
    const saved = JSON.parse(localStorage.getItem(PREP_KEY));
    if (saved) return saved;
  } catch {
    return {};
  }
  // 예전 버전에서 고덕지도 앱 받는 곳을 열었으면 이어받는다.
  return localStorage.getItem(OLD_AMAP_KEY) === '1' ? { [DEVICE]: ['amap'] } : {};
}

export function savePrep(prep) {
  try {
    localStorage.setItem(PREP_KEY, JSON.stringify(prep));
  } catch (error) {
    console.warn('[prep] 저장 실패', error);
  }
}

/** 항목의 끝냄 표시를 바꾼다. */
export function togglePrep(prep, scope, id) {
  const done = prep[scope] ?? [];
  return { ...prep, [scope]: done.includes(id) ? done.filter((item) => item !== id) : [...done, id] };
}
