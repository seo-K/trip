/**
 * 고덕(Amap) 외부 링크 + 클립보드 유틸.
 *
 * 택시 호출을 바로 띄우는 공개 딥링크는 고덕이 제공하지 않는다. 공식 문서
 * (lbs.amap.com/api/amap-mobile, /api/uri-api)에 打车 전용 URI가 없고, 유일한
 * 택시 관련 문서는 AIoT 하드웨어 SDK용이라 웹에서 쓸 수 없다. 그래서 목적지가
 * 설정된 길찾기 화면까지 열어주고, 「打车」 탭은 사용자가 누른다.
 */

const NAV_ENDPOINT = 'https://uri.amap.com/navigation';
const MARKER_ENDPOINT = 'https://uri.amap.com/marker';
const SRC = 'trip-app';

/** 이동 방법. web은 웹 주소의 mode, app은 앱 주소의 t 값이다. */
const MODES = { car: { web: 'car', app: 0 }, walk: { web: 'walk', app: 2 } };

/** 좌표가 있어 외부 지도로 넘길 수 있는 장소인지. */
export function canNavigate(spot) {
  return typeof spot?.lng === 'number' && typeof spot?.lat === 'number';
}

/** 외부 앱에 넘길 표시 이름 — 기사가 알아보는 중국어를 우선한다. */
function destinationLabel(spot) {
  return spot.nameLocal || spot.addressLocal || spot.address || spot.name || '';
}

/**
 * 고덕 앱/웹 길찾기 URL.
 *
 * - `to`는 **경도가 먼저** (`lng,lat,name`). 순서를 바꾸면 엉뚱한 곳으로 간다.
 * - 좌표는 JS API v2.0이 준 GCJ-02 그대로 넘긴다. `coordinate=wgs84`를 붙이면
 *   고덕이 한 번 더 변환해서 수백 미터 어긋난다.
 * - 출발지(`from`)는 생략 → 앱이 현재 위치를 쓴다.
 * - `callnative=1`은 모바일에서만 앱 실행을 시도하고, 데스크톱에서는 무시되어
 *   웹 지도가 열린다 (깨지지 않음).
 */
export function buildNavigationUrl(spot, mode = 'car') {
  if (!canNavigate(spot)) return null;
  const to = `${spot.lng},${spot.lat},${destinationLabel(spot)}`;
  const params = new URLSearchParams({
    to,
    mode: MODES[mode].web,
    policy: '1',
    src: SRC,
    callnative: '1',
  });
  return `${NAV_ENDPOINT}?${params}`;
}

/** 고덕 앱의 길찾기 주소에 붙는 값. dev=0은 이미 GCJ-02라 변환하지 말라는 뜻이다. */
function appParams(spot, mode) {
  // 앱은 +를 빈칸으로 읽지 않으므로 URLSearchParams 대신 직접 만든다.
  return Object.entries({
    sourceApplication: SRC,
    dlat: spot.lat,
    dlon: spot.lng,
    dname: destinationLabel(spot),
    dev: 0,
    t: MODES[mode].app,
    m: 0,
  })
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&');
}

/**
 * 길찾기를 여는 주소. 폰에서는 웹 페이지를 거치지 않고 앱을 바로 연다.
 * 형식: https://lbs.amap.com/api/amap-mobile/guide/ios/route , .../android/route
 *
 * @param {'ios'|'android'|null} system
 * @param {'car'|'walk'} [mode]
 * @returns {{href: string, webUrl: string, opensApp: boolean}|null}
 */
export function buildNavigation(spot, system, mode = 'car') {
  const webUrl = buildNavigationUrl(spot, mode);
  if (!webUrl) return null;
  if (system === 'ios') {
    return { href: `iosamap://path?${appParams(spot, mode)}`, webUrl, opensApp: true };
  }
  if (system === 'android') {
    // 앱이 없으면 크롬이 browser_fallback_url을 연다.
    const intent = [
      'Intent',
      'scheme=amapuri',
      'package=com.autonavi.minimap',
      `S.browser_fallback_url=${encodeURIComponent(webUrl)}`,
      'end',
    ].join(';');
    return { href: `intent://route/plan/?${appParams(spot, mode)}#${intent}`, webUrl, opensApp: true };
  }
  return { href: webUrl, webUrl, opensApp: false };
}

/** 길찾기 없이 지도에 위치만 찍어 보여주는 URL. */
export function buildMarkerUrl(spot) {
  if (!canNavigate(spot)) return null;
  const params = new URLSearchParams({
    position: `${spot.lng},${spot.lat}`,
    name: destinationLabel(spot),
    src: SRC,
    coordinate: 'gaode', // 이미 GCJ-02
    callnative: '1',
  });
  return `${MARKER_ENDPOINT}?${params}`;
}

/** 기사에게 보여주거나 붙여넣을 텍스트: 중국어 지명 + 주소. */
export function buildLocalText(spot) {
  const name = spot.nameLocal || spot.name || '';
  const address = spot.addressLocal || spot.address || '';
  return [name, address].filter(Boolean).join('\n');
}

/** 이 장소에 복사할 만한 현지 정보가 있는지. */
export function hasLocalInfo(spot) {
  return Boolean(spot?.nameLocal || spot?.addressLocal || spot?.address);
}

/**
 * 클립보드 복사. `navigator.clipboard`는 보안 컨텍스트(https·localhost)에서만
 * 동작하므로 LAN IP 접속을 위해 execCommand 폴백을 둔다.
 *
 * @returns {Promise<boolean>} 성공 여부
 */
export async function copyText(text) {
  if (!text) return false;

  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // 권한 거부 등 — 아래 폴백으로 넘어간다.
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    // 화면 밖에 두되 focus는 받을 수 있어야 execCommand가 동작한다.
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-1000px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
