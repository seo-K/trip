import { CITIES, gatewayToSpot } from './cities.js';
import { PLACES, placeToSpot } from './places.js';

const MAX_RESULTS = 8;

/** 띄어쓰기와 기호를 무시하고 비교한다. */
const normalize = (text) => (text ?? '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

/** 한국어 이름으로 찾을 수 있는 장소. 추천 장소와 공항, 기차역이다. */
const ENTRIES = [
  ...PLACES.map((place) => ({ ...place, spot: placeToSpot(place) })),
  ...CITIES.flatMap((city) =>
    city.gateways.map((gateway) => ({ ...gateway, cityId: city.id, spot: gatewayToSpot(gateway) })),
  ),
].map(({ id, cityId, name, aliases = [], nameLocal, spot }) => ({
  id,
  cityId,
  names: [name, ...aliases, nameLocal].map(normalize),
  spot,
}));

/** "상하이 예원"처럼 도시 이름을 붙여 쓰면 그 도시에서 나머지 이름으로도 찾는다. */
function readQueries(text) {
  const whole = normalize(text);
  const queries = [{ word: whole, cityId: null }];
  for (const city of CITIES) {
    for (const cityName of [city.name, city.nameLocal].map(normalize)) {
      const word = whole.slice(cityName.length);
      if (whole.startsWith(cityName) && word.length >= 2) queries.push({ word, cityId: city.id });
    }
  }
  return queries.filter(({ word }) => word.length >= 2);
}

/** 0 같은 이름, 1 앞부분이 같음, 2 이름 안에 들어 있음, Infinity 다름 */
function rank(entry, queries) {
  const ranks = queries
    .filter(({ cityId }) => !cityId || cityId === entry.cityId)
    .flatMap(({ word }) =>
      entry.names.map((name) => {
        if (name === word) return 0;
        if (name.startsWith(word)) return 1;
        return name.includes(word) ? 2 : Infinity;
      }),
    );
  return Math.min(Infinity, ...ranks);
}

function rankAll(text, cityId) {
  const queries = readQueries(text);
  const elsewhere = (entry) => (cityId && entry.cityId !== cityId ? 1 : 0);
  return ENTRIES.map((entry) => ({ entry, score: rank(entry, queries) }))
    .filter(({ score }) => score < Infinity)
    .sort((a, b) => elsewhere(a.entry) - elsewhere(b.entry) || a.score - b.score);
}

/**
 * 한국어나 중국어 이름으로 준비된 장소를 찾는다. 지도 연결 없이도 동작한다.
 * 보고 있는 도시(cityId)의 장소가 먼저 나온다.
 */
export function searchKnownPlaces(text, cityId) {
  return rankAll(text, cityId)
    .slice(0, MAX_RESULTS)
    .map(({ entry }) => ({ id: entry.id, ...entry.spot }));
}

/**
 * 이름이 정확히 같은 장소. "예원(豫园)"처럼 괄호를 붙인 이름도 찾는다.
 * 도시가 정해져 있으면 다른 도시의 같은 이름은 고르지 않는다.
 */
export function matchKnownPlace(name, cityId) {
  const variants = [name, name?.replace(/[(（].*?[)）]/g, ''), name?.match(/[(（](.*?)[)）]/)?.[1]];
  for (const variant of variants) {
    const hit = rankAll(variant, cityId).find(
      ({ entry, score }) => score === 0 && (!cityId || entry.cityId === cityId),
    );
    if (hit) return hit.entry.spot;
  }
  return null;
}
