import { toMapCoord } from '../offline/coords.js';

const TILE_SIZE = 512;

/** 코스 목록의 작은 지도에 쓰는 도시 그림과, 그림을 만들 때의 중심(WGS84)과 배율. */
const CITY_MAPS = {
  shanghai: {
    src: `${import.meta.env.BASE_URL}map/shanghai-thumb.webp`,
    width: 2400,
    height: 1900,
    center: [121.462, 31.2205],
    zoom: 13.6,
  },
};

/** 그림이 없는 도시는 배경 없이 경로 모양만 그린다. */
function blankMap(places) {
  const size = 1e6;
  return { src: null, width: size, height: size, center: toMapCoord(places[0]), zoom: 13.6 };
}

export function getCityMap(cityId, places) {
  return CITY_MAPS[cityId] ?? blankMap(places);
}

/** 고덕 좌표를 도시 그림 위의 위치로 바꾼다 (웹 메르카토르). */
export function projectOnCityMap(cityMap, place) {
  const world = TILE_SIZE * 2 ** cityMap.zoom;
  const x = (lng) => ((lng + 180) / 360) * world;
  const y = (lat) =>
    ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * world;
  const [lng, lat] = toMapCoord(place);
  return [
    x(lng) - x(cityMap.center[0]) + cityMap.width / 2,
    y(lat) - y(cityMap.center[1]) + cityMap.height / 2,
  ];
}
