import { genId } from '../utils/id.js';
import { todayISO, addDays } from '../utils/date.js';

/**
 * @typedef {Object} Photo
 * @property {string} id
 * @property {'blob'|'url'} kind  'blob' = bytes in IndexedDB keyed by `value`; 'url' = remote URL
 * @property {string} value
 * @property {string} [caption]
 */

/**
 * @typedef {Object} Spot
 * @property {string} id
 * @property {number} order        0-based position within its day
 * @property {string} name        표시용 이름 (보통 한국어)
 * @property {string} nameLocal   현지 원본 지명 (중국어) — 택시 기사에게 보여주는 용도
 * @property {string} addressLocal 현지 원본 주소 (중국어)
 * @property {number|null} lng
 * @property {number|null} lat
 * @property {string} address
 * @property {string} notes
 * @property {string|null} visitedDate  ISO `YYYY-MM-DD`
 * @property {Photo[]} photos
 * @property {string|null} arrivedAt  다녀온 때. 시각을 모르면 날짜만 적는다.
 * @property {boolean} skipped  가지 않고 건너뛴 곳
 */

/**
 * @typedef {Object} Day
 * @property {string} id
 * @property {number} dayIndex     0-based; renders as "Day 1", "Day 2", ...
 * @property {string} label        optional custom label; '' falls back to `Day N`
 * @property {string|null} date    ISO `YYYY-MM-DD`
 * @property {Spot[]} spots
 */

/**
 * @typedef {Object} Lodging
 * @property {string} name
 * @property {string} nameLocal
 * @property {string} address
 * @property {string} addressLocal
 * @property {number|null} lng
 * @property {number|null} lat
 */

/**
 * @typedef {Object} Trip
 * @property {string} id
 * @property {string} name
 * @property {string|null} startDate  ISO `YYYY-MM-DD` — 1일차 날짜. 모든 Day 날짜의 기준. 미정이면 null
 * @property {string|null} cityId      cities.js의 도시 id
 * @property {string|null} gatewayId   입출국 공항 id
 * @property {Lodging|null} lodging    대표 숙소. 날짜별 숙소는 lodging.js의 lodgingOn으로 찾는다
 * @property {string|null} themeId     고른 색 테마. 없으면 도시의 기본 색
 * @property {string} createdAt    ISO datetime
 * @property {string} updatedAt    ISO datetime
 * @property {Day[]} days
 */

/** @returns {Spot} */
export function createSpot(partial = {}) {
  return {
    id: genId(),
    order: 0,
    name: '',
    // 고덕 검색 결과의 중국어 원본. 한국어 name을 입력해도 덮어쓰지 않는다.
    nameLocal: '',
    addressLocal: '',
    lng: null,
    lat: null,
    address: '',
    notes: '',
    visitedDate: null,
    photos: [],
    arrivedAt: null,
    skipped: false,
    ...partial,
  };
}

/** @returns {Day} */
export function createDay(partial = {}) {
  return {
    id: genId(),
    dayIndex: 0,
    label: '',
    date: null,
    spots: [],
    ...partial,
  };
}

/** @returns {Trip} */
export function createTrip(partial = {}) {
  const now = new Date().toISOString();
  const startDate = partial.startDate ?? todayISO();
  return {
    id: genId(),
    name: '새 여행',
    startDate,
    cityId: null,
    gatewayId: null,
    lodging: null,
    themeId: null,
    createdAt: now,
    updatedAt: now,
    days: [createDay({ dayIndex: 0, date: startDate })],
    ...partial,
  };
}

/**
 * N일차의 날짜. 여행 시작일이 유일한 기준이라, 시작일을 바꾸면 모든 날이 통째로
 * 밀린다. Day.date는 이 값을 저장해 둔 캐시일 뿐 독립적으로 편집하지 않는다.
 */
export function dayDateFor(startDate, dayIndex) {
  if (!startDate) return null;
  return dayIndex === 0 ? startDate : addDays(startDate, dayIndex);
}

/** 여행 마지막 날짜 (저장하지 않고 일수로 계산). */
export function tripEndDate(trip) {
  if (!trip?.startDate) return null;
  return dayDateFor(trip.startDate, Math.max(0, trip.days.length - 1));
}

/**
 * Day의 dayIndex/date, 장소의 order/visitedDate를 배열 위치 기준으로 다시 맞춘다.
 * 날짜와 번호는 항상 같이 움직여야 해서 한 함수로 합쳤다.
 */
export function applyTripDates(trip) {
  return {
    ...trip,
    days: trip.days.map((day, i) => {
      const date = dayDateFor(trip.startDate, i);
      return {
        ...day,
        dayIndex: i,
        date,
        spots: day.spots.map((s, order) =>
          s.visitedDate === date && s.order === order ? s : { ...s, order, visitedDate: date },
        ),
      };
    }),
  };
}

/** Display label for a day: the custom label if set, otherwise `Day N`. */
export function dayTitle(day) {
  return day.label?.trim() || `Day ${day.dayIndex + 1}`;
}

/** True when a spot has usable map coordinates. */
export function hasCoords(spot) {
  return typeof spot.lng === 'number' && typeof spot.lat === 'number';
}

/**
 * Flattens a trip into a single ordered list of mappable spots — the exact
 * sequence the route polyline connects. Each entry is annotated with its day
 * so markers can be colored and labeled per day. 번호는 날마다 1부터 시작하고 목록의 번호와 같다.
 */
export function flattenSpots(trip) {
  if (!trip) return [];
  const out = [];
  const days = [...trip.days].sort((a, b) => a.dayIndex - b.dayIndex);
  for (const day of days) {
    const spots = [...day.spots].sort((a, b) => a.order - b.order);
    for (const [i, spot] of spots.entries()) {
      if (!hasCoords(spot)) continue;
      out.push({
        ...spot,
        dayId: day.id,
        dayIndex: day.dayIndex,
        dayLabel: dayTitle(day),
        seq: i + 1,
      });
    }
  }
  return out;
}
