import { SHANGHAI_PLACES } from './places/shanghai.js';
import { JINAN_PLACES } from './places/jinan.js';
import { QINGDAO_PLACES } from './places/qingdao.js';
import { BEIJING_PLACES } from './places/beijing.js';
import { HARBIN_PLACES } from './places/harbin.js';

/**
 * 추천 장소. 좌표는 고덕 기준(GCJ-02)이다.
 *
 * @typedef {Object} Place
 * @property {string} id
 * @property {string} cityId
 * @property {'sight'|'food'|'shop'} kind
 * @property {string} name
 * @property {string[]} aliases    같은 곳을 부르는 다른 한국어 이름. 검색에 쓴다.
 * @property {string} nameLocal
 * @property {string} address      중국어 주소
 * @property {number} lng
 * @property {number} lat
 * @property {string} description
 * @property {string} [metro]
 * @property {boolean} [isSuburb]  시내에서 멀다. 전체 보기 배율을 정할 때 뺀다.
 */

/** @type {Place[]} */
export const PLACES = [
  ...SHANGHAI_PLACES,
  ...JINAN_PLACES,
  ...QINGDAO_PLACES,
  ...BEIJING_PLACES,
  ...HARBIN_PLACES,
];

/** 추천 장소가 준비된 도시. */
export const PLACE_CITY_IDS = [...new Set(PLACES.map((place) => place.cityId))];

/** 장소 종류. 화면에도 이 순서로 나온다. */
export const PLACE_KINDS = [
  { id: 'sight', label: '가볼 곳' },
  { id: 'food', label: '먹을 곳' },
  { id: 'shop', label: '쇼핑' },
];

/** 도시의 추천 장소. 가볼 곳, 먹을 곳, 쇼핑 순서로 묶는다. */
export function placesInCity(cityId) {
  const order = PLACE_KINDS.map(({ id }) => id);
  return PLACES.filter((place) => place.cityId === cityId).sort(
    (a, b) => order.indexOf(a.kind) - order.indexOf(b.kind),
  );
}

const placeById = new Map(PLACES.map((place) => [place.id, place]));

export function getPlace(placeId) {
  return placeById.get(placeId) ?? null;
}

/** 추천 장소를 일정에 넣을 수 있는 장소(Spot) 형태로 바꾼다. */
export function placeToSpot(place) {
  return {
    placeId: place.id,
    name: place.name,
    nameLocal: place.nameLocal,
    addressLocal: place.address,
    address: place.address,
    lng: place.lng,
    lat: place.lat,
  };
}
