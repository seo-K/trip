import { tripEndDate } from './models.js';
import { daysBetween } from '../utils/date.js';

/** 여행이 오늘 기준으로 언제인지. @returns {'before'|'during'|'after'} */
export function tripPhase(trip, today) {
  if (today < trip.startDate) return 'before';
  return today > tripEndDate(trip) ? 'after' : 'during';
}

/** 출발까지 남은 날. 출발했으면 null. */
export function daysUntilTrip(trip, today) {
  const days = daysBetween(today, trip.startDate);
  return days > 0 ? days : null;
}

/** 처음 보여줄 날. 여행 중이면 오늘, 아니면 첫날이다. */
export function initialDayIndex(trip, today) {
  const index = trip?.days.findIndex((day) => day.date === today) ?? -1;
  return Math.max(0, index);
}

/**
 * 오늘 일정에서 다음에 갈 장소. 머무는 장소가 있으면 그 장소이고, 아니면 마지막으로 도착한
 * 장소의 다음이다. 건너뛴 장소로는 되돌아가지 않는다.
 *
 * @returns {{next: object|null, staying: boolean, finished: boolean}}
 */
export function dayProgress(trip, day, today) {
  const idle = { next: null, staying: false, finished: false };
  if (!day || day.date !== today || day.spots.length === 0) return idle;

  const here = day.spots.find((spot) => spot.id === trip.stayingSpotId);
  if (here) return { next: here, staying: true, finished: false };

  const lastArrived = day.spots.findLastIndex((spot) => spot.arrivedAt);
  const next = day.spots[lastArrived + 1] ?? null;
  return { next, staying: false, finished: !next };
}

/** 다녀왔거나 사진을 남긴 장소는 기록에 나온다. */
export function isRecorded(spot) {
  return Boolean(spot.arrivedAt) || spot.photos.length > 0;
}

/** 기록할 내용이 있는 날과 그날의 장소. */
export function recordDays(trip) {
  return (trip?.days ?? [])
    .map((day) => ({ day, spots: day.spots.filter(isRecorded) }))
    .filter(({ spots }) => spots.length > 0);
}

/** 장소 id로 장소와 그날을 찾는다. */
export function findSpot(trip, spotId) {
  for (const day of trip?.days ?? []) {
    const spot = day.spots.find((item) => item.id === spotId);
    if (spot) return { day, spot };
  }
  return null;
}

/** 도착 시각 `10:20`. 날짜만 남긴 기록은 빈 문자열이다. */
export function arrivalTime(spot) {
  if (!spot.arrivedAt?.includes('T')) return '';
  const date = new Date(spot.arrivedAt);
  return [date.getHours(), date.getMinutes()].map((n) => String(n).padStart(2, '0')).join(':');
}
