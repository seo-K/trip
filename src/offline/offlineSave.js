import { hasMapFile } from './offlineMaps.js';
import { savePhotos } from './photoFiles.js';
import { isMapSaved, saveMapFile } from './mapFiles.js';

const SAVED_KEY = 'trip-app:v1:offlineCities';
const APP_READY_TIMEOUT_MS = 20_000;

function readSavedCities() {
  try {
    return JSON.parse(localStorage.getItem(SAVED_KEY));
  } catch {
    return null;
  }
}

function markSaved(cityId) {
  localStorage.setItem(SAVED_KEY, JSON.stringify([...new Set([...(readSavedCities() ?? []), cityId])]));
}

/** 화면 파일이 저장될 때까지 기다린다. 개발 서버에는 서비스 워커가 없다. */
async function waitForApp() {
  if (import.meta.env.DEV) return;
  if (!navigator.serviceWorker) throw new Error('이 브라우저는 오프라인을 지원하지 않습니다');
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('화면 저장 시간 초과')), APP_READY_TIMEOUT_MS);
  });
  await Promise.race([navigator.serviceWorker.ready, timeout]).finally(() => clearTimeout(timer));
}

/** 이 도시의 일정을 인터넷 없이 볼 수 있게 저장했는지. 브라우저가 지도를 지웠으면 false. */
export async function isCitySaved(cityId) {
  if (!readSavedCities()?.includes(cityId)) return false;
  return !hasMapFile(cityId) || isMapSaved(cityId);
}

/** 화면과 도시 지도, 추천 장소 사진을 저장한다. 일정은 이미 기기에 있다. */
export async function saveCity(cityId, options) {
  await waitForApp();
  options?.signal?.throwIfAborted();
  if (hasMapFile(cityId)) await saveMapFile(cityId, options);
  await savePhotos(cityId, options);
  options?.signal?.throwIfAborted();
  markSaved(cityId);
  // 저장 공간이 부족해도 브라우저가 지우지 않도록 부탁한다. 거절돼도 저장은 된 상태다.
  await navigator.storage?.persist?.().catch(() => false);
}

/**
 * 예전 버전은 첫 방문 때 상하이 지도까지 저장했다. 이미 쓰던 사람이 업데이트 뒤에
 * 지도를 잃지 않도록 한 번만 대신 저장한다.
 */
export async function keepEarlierMap(trips) {
  if (readSavedCities()) return;
  if (!trips.some((trip) => trip.cityId === 'shanghai')) {
    localStorage.setItem(SAVED_KEY, '[]');
    return;
  }
  await saveCity('shanghai').catch((error) => console.warn('[offline] 지도 저장 실패', error));
}
