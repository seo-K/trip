import { mapFileBytes } from './offlineMaps.js';

/** 서비스 워커의 캐시와 따로 둔다. 새 버전을 배포해도 저장한 지도가 지워지지 않는다. */
const CACHE_NAME = 'city-maps';

const mapUrl = (cityId) =>
  new URL(`${import.meta.env.BASE_URL}map/${cityId}.pmtiles`, window.location.origin).href;

/** https나 localhost가 아니면 브라우저가 캐시를 막는다. */
const openCache = async () => ('caches' in window ? caches.open(CACHE_NAME) : null);

async function findSaved(cityId) {
  const cache = await openCache();
  return cache?.match(mapUrl(cityId));
}

export async function isMapSaved(cityId) {
  return Boolean(await findSaved(cityId));
}

/** 파일이 없으면 안내 화면(HTML)이 대신 올 수 있어, 지도 파일이 맞는지 첫 글자로 확인한다. */
async function isMapFile(blob) {
  return (await blob.slice(0, 7).text()) === 'PMTiles';
}

async function fetchMap(cityId, signal) {
  const response = await fetch(mapUrl(cityId), { signal });
  if (!response.ok) throw new Error(`지도 파일 응답 오류: ${response.status}`);
  return response;
}

/** 저장한 지도를 먼저 읽고, 없으면 인터넷에서 받는다. */
export async function readMapFile(cityId) {
  const saved = await (await findSaved(cityId))?.blob();
  if (saved && (await isMapFile(saved))) return saved;
  const blob = await (await fetchMap(cityId)).blob();
  if (!(await isMapFile(blob))) throw new Error('지도 파일이 아닙니다');
  return blob;
}

/**
 * 지도 파일을 받아 저장한다.
 *
 * @param {string} cityId
 * @param {{signal?: AbortSignal, onProgress?: (ratio: number) => void}} options
 */
export async function saveMapFile(cityId, { signal, onProgress } = {}) {
  const cache = await openCache();
  if (!cache) throw new Error('이 브라우저에는 지도를 저장할 수 없습니다');

  const response = await fetchMap(cityId, signal);
  const total = mapFileBytes(cityId);
  const chunks = [];
  let received = 0;
  for (const reader = response.body.getReader(); ; ) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    received += value.length;
    onProgress?.(Math.min(1, received / total));
  }
  const blob = new Blob(chunks);
  if (!(await isMapFile(blob))) throw new Error('지도 파일이 아닙니다');
  await cache.put(mapUrl(cityId), new Response(blob));
}
