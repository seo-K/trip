import { isAirport, isDeparture } from '../booking/flightNote.js';
import { formatWeekday, weekdayOf } from '../utils/date.js';
import { isLodgingSpot, lodgingOn } from './lodging.js';
import { hasCoords } from './models.js';
import { VISIT_RULES } from './visitRules.js';

/** 그날 문을 닫으면 이유를, 열거나 모르면 null을 돌려준다. */
export function closureOn(spot, date) {
  const rule = VISIT_RULES[spot.placeId];
  if (!rule || !date) return null;

  const closure = rule.closures?.find(({ from, to }) => from <= date && date <= to);
  if (closure) return { label: closure.label, title: '이날은 휴관입니다', note: closure.note };
  if (rule.closedWeekday !== weekdayOf(date)) return null;

  const weekday = `${formatWeekday(date)}요일`;
  return { label: `${weekday} 휴관`, title: `${weekday}은 휴관입니다`, note: rule.closedNote ?? '' };
}

/** 미리 챙길 것. */
export function visitNeeds(spot) {
  const { booking, passport } = VISIT_RULES[spot.placeId] ?? {};
  return [
    booking && { label: '예약 필요', note: booking },
    passport && { label: '여권 필요', note: passport },
  ].filter(Boolean);
}

/** 앞으로 갈 장소에 붙일 안내. 다녀왔거나 건너뛰었거나 지난 날이면 비어 있다. */
export function visitInfo(spot, date, today) {
  if (spot.arrivedAt || spot.skipped || !date || date < today) return { closure: null, needs: [] };
  return { closure: closureOn(spot, date), needs: visitNeeds(spot) };
}

/** 문을 닫는 날에 넣은 장소를 옮길 수 있는 가장 가까운 날. 없으면 null. */
export function nearestOpenDay(trip, day, spot, today) {
  const distance = ({ dayIndex }) => Math.abs(dayIndex - day.dayIndex);
  const open = trip.days.filter(
    ({ id, date }) => id !== day.id && date >= today && !closureOn(spot, date),
  );
  return open.sort((a, b) => distance(a) - distance(b))[0] ?? null;
}

const isVisit = (spot) => !isAirport(spot) && !isLodgingSpot(spot);

/** 공항과 숙소를 뺀 장소 수. */
export const countVisits = (day) => day.spots.filter(isVisit).length;

/** 장소를 새로 넣을 자리. 마지막 구경 뒤이고, 구경이 없으면 돌아가는 공항 앞이나 맨 뒤다. */
export function lastVisitIndex({ spots }) {
  const lastVisit = spots.findLastIndex(isVisit);
  if (lastVisit >= 0) return lastVisit + 1;
  const departure = spots.findIndex(isDeparture);
  return departure >= 0 ? departure : spots.length;
}

/** 이날 새로 담을 장소의 바로 앞 장소. 거리를 잴 때 쓴다. 빈 날이면 묵는 숙소이고, 위치를 모르면 null이다. */
export function newSpotOrigin(trip, day) {
  const before = day.spots.slice(0, lastVisitIndex(day)).findLast((spot) => hasCoords(spot) && !spot.skipped);
  if (before) return before;
  const lodging = lodgingOn(trip, day);
  return lodging && hasCoords(lodging) ? lodging : null;
}
