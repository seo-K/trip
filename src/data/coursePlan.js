import { isDeparture } from '../booking/flightNote.js';
import { countVisits } from './visit.js';

/** 돌아오는 공항이 들어 있으면 여행의 마지막 날이 정해진 것이라 날을 늘리지 않는다. */
export function hasFixedEnd(trip) {
  return trip.days.some((day) => day.spots.some(isDeparture));
}

/**
 * 코스의 하루하루를 담을 날. 빈 날부터 쓰고, 모자라면 날을 늘린다. 돌아오는 날이 정해져 있으면
 * 늘리지 않고 장소가 적은 날에 나눠 담는다.
 *
 * @param {import('./models.js').Trip} trip
 * @param {number} count 코스의 일수
 * @param {string} [today] 여행 중이면 지난 날을 피한다
 * @returns {(string|null)[]} 날 id. null이면 새 날
 */
export function suggestDays(trip, count, today) {
  const upcoming = trip.days.filter(({ date }) => !today || !date || date >= today);
  const days = upcoming.length > 0 ? upcoming : trip.days;
  const isFree = (day) => day.spots.length === 0;
  const free = days.filter(isFree);
  const fixed = hasFixedEnd(trip);
  const busy = fixed ? days.filter((day) => !isFree(day)).sort((a, b) => countVisits(a) - countVisits(b)) : [];

  const candidates = [...free, ...busy];
  const picked = candidates.slice(0, count).sort((a, b) => a.dayIndex - b.dayIndex);
  const rest = Array.from({ length: count - picked.length }, (_, i) =>
    fixed ? candidates[i % candidates.length].id : null,
  );
  return [...picked.map(({ id }) => id), ...rest];
}
