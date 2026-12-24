/** 도시별 오프라인 지도 파일(public/map/도시.pmtiles)의 범위(WGS84)와 크기(바이트). */
const OFFLINE_MAPS = {
  shanghai: { west: 121.03, south: 31.095, east: 121.53, north: 31.27, bytes: 4_057_005 },
  qingdao: { west: 120.25, south: 36.03, east: 120.5, north: 36.17, bytes: 2_669_808 },
};
/** 고덕 좌표(GCJ-02)와의 차이를 넉넉히 본 여유값. */
const MARGIN = 0.01;

export const hasMapFile = (cityId) => cityId in OFFLINE_MAPS;
export const mapFileBytes = (cityId) => OFFLINE_MAPS[cityId].bytes;

/** 이 장소가 도시의 오프라인 지도 안에 있는지. */
export function isInMap(cityId, { lng, lat }) {
  const { west, south, east, north } = OFFLINE_MAPS[cityId];
  return (
    lng > west - MARGIN && lng < east + MARGIN && lat > south - MARGIN && lat < north + MARGIN
  );
}

/**
 * 장소들을 볼 수 있는 오프라인 지도의 도시 id. 없으면 null.
 * 공항처럼 지도 밖에 있는 장소가 섞여 있어도 된다.
 */
export function findOfflineMap(spots) {
  return (
    Object.keys(OFFLINE_MAPS).find((cityId) => spots.some((spot) => isInMap(cityId, spot))) ?? null
  );
}
