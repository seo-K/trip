import { CITIES } from '../data/cities.js';

const AIRPORT_NAMES = new Set(
  CITIES.flatMap((city) => city.gateways)
    .filter(({ kind }) => kind === 'airport')
    .map(({ nameLocal }) => nameLocal),
);

export const isAirport = (spot) => AIRPORT_NAMES.has(spot.nameLocal);

/** 예약에서 넣은 편명과 시각. 항공편이 아니면 빈 문자열이다. */
export function flightNoteOf(spot) {
  const [first = ''] = (spot.notes ?? '').split('\n');
  return isAirport(spot) && /\d/.test(first) ? first : '';
}
