/** 아이폰과 아이패드. 아이패드는 자신을 맥으로 소개해 터치 여부로 가린다. */
export function isAppleMobile() {
  const { userAgent, maxTouchPoints } = navigator;
  return /iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1);
}

/** 홈 화면에 추가한 앱으로 열었는지. */
export function isInstalledApp() {
  return navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
}

/** @returns {'ios'|'android'|null} 폰이 아니면 null */
export function phoneSystem() {
  if (isAppleMobile()) return 'ios';
  return /Android/.test(navigator.userAgent) ? 'android' : null;
}

/** 고덕지도 앱을 받는 곳. */
export function amapStoreUrl() {
  if (isAppleMobile()) return 'https://apps.apple.com/app/id461703208';
  if (phoneSystem() === 'android') {
    return 'https://play.google.com/store/apps/details?id=com.autonavi.minimap';
  }
  return 'https://mobile.amap.com/';
}
