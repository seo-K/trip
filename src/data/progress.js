import { tripEndDate } from './models.js';
import { daysBetween } from '../utils/date.js';

/** 여행이 오늘 기준으로 언제인지. 출발일이 미정이면 출발 전이다. @returns {'before'|'during'|'after'} */
export function tripPhase(trip, today) {
  if (!trip.startDate || today < trip.startDate) return 'before';
  return today > tripEndDate(trip) ? 'after' : 'during';
}

/** 출발까지 남은 날. 출발했거나 출발일이 미정이면 null. */
export function daysUntilTrip(trip, today) {
  if (!trip.startDate) return null;
  const days = daysBetween(today, trip.startDate);
  return days > 0 ? days : null;
}

/** 처음 보여줄 날. 여행 중이면 오늘, 아니면 첫날이다. */
export function initialDayIndex(trip, today) {
  const index = trip?.days.findIndex((day) => day.date === today) ?? -1;
  return Math.max(0, index);
}

/**
 * 오늘 일정에서 다음에 갈 장소. 마지막으로 다녀온 장소의 다음이며, 건너뛴 장소는 지나친다.
 *
 * @returns {{next: object|null, finished: boolean}}
 */
export function dayProgress(day, today) {
  const idle = { next: null, finished: false };
  if (!day || day.date !== today || day.spots.length === 0) return idle;

  const lastArrived = day.spots.findLastIndex((spot) => spot.arrivedAt);
  const next = day.spots.slice(lastArrived + 1).find((spot) => !spot.skipped) ?? null;
  return { next, finished: !next };
}

/** 바로 앞에 들르는 장소. 건너뛴 곳은 지나친다. 없으면 null. */
export function spotBefore(day, spotId) {
  const index = day.spots.findIndex(({ id }) => id === spotId);
  return day.spots.slice(0, Math.max(0, index)).findLast(({ skipped }) => !skipped) ?? null;
}

/** 장소 id로 장소와 그날을 찾는다. */
export function findSpot(trip, spotId) {
  for (const day of trip?.days ?? []) {
    const spot = day.spots.find((item) => item.id === spotId);
    if (spot) return { day, spot };
  }
  return null;
}
