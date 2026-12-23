/** public/map/shanghai.pmtiles에 담긴 범위 (WGS84). */
const BOUNDS = { west: 121.03, south: 31.095, east: 121.53, north: 31.27 };
/** 고덕 좌표(GCJ-02)와의 차이를 넉넉히 본 여유값. */
const MARGIN = 0.01;

/** 이 장소들을 오프라인 지도에서 볼 수 있는지. 장소가 없으면 볼 수 있다고 본다. */
export function isCoveredOffline(spots) {
  return spots.every(
    ({ lng, lat }) =>
      lng > BOUNDS.west - MARGIN &&
      lng < BOUNDS.east + MARGIN &&
      lat > BOUNDS.south - MARGIN &&
      lat < BOUNDS.north + MARGIN,
  );
}
