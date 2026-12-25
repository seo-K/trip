import { CITIES } from '../data/cities.js';

const AIRPORT_NAMES = new Set(
  CITIES.flatMap((city) => city.gateways)
    .filter(({ kind }) => kind === 'airport')
    .map(({ nameLocal }) => nameLocal),
);

export const isAirport = (spot) => AIRPORT_NAMES.has(spot.nameLocal);

/** 돌아오는 공항. 새 여행을 만들거나 예약을 넣으면 '출발'로 시작하는 메모가 붙는다. */
export const isDeparture = (spot) => isAirport(spot) && (spot.notes ?? '').startsWith('출발');

/** 예약에서 넣은 편명과 시각. 항공편이 아니면 빈 문자열이다. */
export function flightNoteOf(spot) {
  const [first = ''] = (spot.notes ?? '').split('\n');
  return isAirport(spot) && /\d/.test(first) ? first : '';
}
