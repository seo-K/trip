const KM_PER_DEGREE = 111.2;

/** 두 장소 사이의 동서, 남북 거리(km). 도시 안에서만 쓰므로 평면으로 계산한다. */
function offsetKm(from, to) {
  const shrink = Math.cos((((from.lat + to.lat) / 2) * Math.PI) / 180);
  return [(to.lng - from.lng) * KM_PER_DEGREE * shrink, (to.lat - from.lat) * KM_PER_DEGREE];
}

/** 직선거리. `1.8km`처럼 적는다. */
export function formatDistance(from, to) {
  return `${Math.hypot(...offsetKm(from, to)).toFixed(1)}km`;
}

/** 북쪽을 0으로 시계 방향으로 잰 각도. */
export function bearing(from, to) {
  const [east, north] = offsetKm(from, to);
  return Math.round((Math.atan2(east, north) * 180) / Math.PI);
}
