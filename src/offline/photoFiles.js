import { photosOf, photoUrl } from '../data/placePhotos.js';
import { placesInCity } from '../data/places.js';

/** 서비스 워커가 본 사진을 저장하는 캐시와 같은 이름 (vite.config.js). */
const CACHE_NAME = 'place-photos';

/** 도시의 추천 장소 사진을 모두 저장한다. 사진을 못 받아도 일정과 지도는 볼 수 있어 넘어간다. */
export async function savePhotos(cityId, { signal } = {}) {
  if (!('caches' in window)) return;
  const cache = await caches.open(CACHE_NAME);
  const urls = placesInCity(cityId).flatMap((place) => photosOf(place.id).map(photoUrl));
  await Promise.allSettled(
    urls.map(async (url) => {
      if (await cache.match(url)) return;
      const response = await fetch(url, { signal });
      const isImage = response.headers.get('content-type')?.startsWith('image/');
      if (response.ok && isImage) await cache.put(url, response);
    }),
  );
}
