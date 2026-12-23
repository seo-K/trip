/** public/map/shanghai.pmtiles에 담긴 범위 (WGS84). */
const BOUNDS = { west: 121.03, south: 31.095, east: 121.53, north: 31.27 };
/** 고덕 좌표(GCJ-02)와의 차이를 넉넉히 본 여유값. */
const MARGIN = 0.01;

/** 이 장소가 오프라인 지도 안에 있는지. */
export function isInOfflineMap({ lng, lat }) {
  return (
    lng > BOUNDS.west - MARGIN &&
    lng < BOUNDS.east + MARGIN &&
    lat > BOUNDS.south - MARGIN &&
    lat < BOUNDS.north + MARGIN
  );
}

/** 오프라인 지도로 볼 만한 장소가 있는지. 공항처럼 지도 밖에 있는 장소가 섞여 있어도 된다. */
export function hasOfflineMap(spots) {
  return spots.some(isInOfflineMap);
}
