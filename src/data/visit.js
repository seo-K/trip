import { isAirport } from '../booking/flightNote.js';
import { formatWeekday, weekdayOf } from '../utils/date.js';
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

/** 앞으로 갈 장소에 붙일 안내. 다녀왔거나 지난 날이면 비어 있다. */
export function visitInfo(spot, date, today) {
  if (spot.arrivedAt || !date || date < today) return { closure: null, needs: [] };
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

const isDayEnd = ({ nameLocal, notes = '' }) =>
  notes === '숙소' || (isAirport({ nameLocal }) && notes.startsWith('출발'));

/** 하루의 마지막 구경 뒤, 숙소나 출발 공항 앞의 자리. */
export function lastVisitIndex(day) {
  return day.spots.findLastIndex((spot) => !isDayEnd(spot)) + 1;
}
