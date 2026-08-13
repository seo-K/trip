import { genId } from '../utils/id.js';
import { todayISO } from '../utils/date.js';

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
 * @property {string} name
 * @property {number|null} lng
 * @property {number|null} lat
 * @property {string} address
 * @property {string} notes
 * @property {string|null} visitedDate  ISO `YYYY-MM-DD`
 * @property {Photo[]} photos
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
 * @typedef {Object} Trip
 * @property {string} id
 * @property {string} name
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
    lng: null,
    lat: null,
    address: '',
    notes: '',
    visitedDate: null,
    photos: [],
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
  return {
    id: genId(),
    name: '새 여행',
    createdAt: now,
    updatedAt: now,
    days: [createDay({ dayIndex: 0, date: todayISO() })],
    ...partial,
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
 * so markers can be colored and labeled per day.
 */
export function flattenSpots(trip) {
  if (!trip) return [];
  const out = [];
  const days = [...trip.days].sort((a, b) => a.dayIndex - b.dayIndex);
  for (const day of days) {
    const spots = [...day.spots].sort((a, b) => a.order - b.order);
    for (const spot of spots) {
      if (!hasCoords(spot)) continue;
      out.push({
        ...spot,
        dayId: day.id,
        dayIndex: day.dayIndex,
        dayLabel: dayTitle(day),
        seq: out.length + 1,
      });
    }
  }
  return out;
}
