import { CITIES, gatewayToSpot } from '../data/cities.js';
import { applyTripDates, createDay, createSpot } from '../data/models.js';
import { addDays } from '../utils/date.js';

export const MAX_TRIP_DAYS = 30;

const AIRPORTS = CITIES.flatMap((city) => city.gateways).filter(({ kind }) => kind === 'airport');
const AIRPORT_NAMES = new Set(AIRPORTS.map(({ nameLocal }) => nameLocal));
const KIND_LABEL = { arrival: '도착', departure: '출발' };

/** `from`에서 `to`까지 며칠 떨어져 있는지. */
function daysBetween(from, to) {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
}

const earliest = (dates) => dates.filter(Boolean).sort()[0];
const latest = (dates) => dates.filter(Boolean).sort().at(-1);

/**
 * 예약 날짜가 모두 들어가도록 여행의 시작일과 일수를 정한다. 여행 기간 안의 예약이면
 * 시작일을 그대로 두고, 기간 밖이면 예약 날짜에 여행을 맞춘다.
 * @returns {{startDate: string, dayCount: number}|null} 날짜가 없으면 null
 */
export function planTripDates({ startDate, dayCount }, { flights, checkIn, checkOut }) {
  const datesOf = (kind) => flights.filter((flight) => flight.kind === kind).map(({ date }) => date);
  const first = earliest([...datesOf('arrival'), checkIn]);
  const last = latest([...flights.map(({ date }) => date), checkIn, checkOut]);
  if (!last) return null;

  const isInTrip = (date) => {
    const offset = dayCount > 0 ? daysBetween(startDate, date) : -1;
    return offset >= 0 && offset < dayCount;
  };
  let start = startDate;
  if (first) {
    if (!isInTrip(first)) start = first;
  } else if (dayCount === 0) {
    start = last;
  } else if (!startDate || last < startDate || daysBetween(startDate, last) >= MAX_TRIP_DAYS) {
    // 돌아오는 항공편만 있으면 그날이 마지막 날이 되게 한다.
    start = addDays(last, 1 - dayCount);
  }
  return { startDate: start, dayCount: Math.max(dayCount, daysBetween(start, last) + 1) };
}

/**
 * 넣기 전에 고쳐야 할 점. 없으면 빈 글자열이다.
 * @param {{startDate: string, dayCount: number}} trip 새 여행이면 dayCount가 0
 */
export function findBookingProblem(trip, booking) {
  const { flights, lodging, checkIn, checkOut } = booking;
  if (flights.length === 0 && !lodging) return '항공편이나 숙소를 하나 이상 입력해 주세요.';
  if (flights.some(({ date }) => !date)) return '항공편 날짜를 입력해 주세요.';
  if (checkIn && checkOut && checkOut <= checkIn) return '체크아웃은 체크인 다음 날부터 고를 수 있습니다.';

  const plan = planTripDates(trip, booking);
  if (!plan) return trip.dayCount === 0 ? '체크인 날짜를 입력해 주세요.' : '';
  const dates = [...flights.map(({ date }) => date), checkIn, checkOut].filter(Boolean);
  if (dates.some((date) => date < plan.startDate)) return '떠나는 날이 도착하는 날보다 빠릅니다. 날짜를 확인해 주세요.';
  if (plan.dayCount > MAX_TRIP_DAYS) return `여행이 ${MAX_TRIP_DAYS}일을 넘습니다. 날짜를 확인하거나 새 여행으로 만들어 주세요.`;
  return '';
}

function flightNote({ kind, flightNo, departTime, arriveTime }) {
  const times = [departTime && `${departTime} 출발`, arriveTime && `${arriveTime} 도착`].filter(Boolean);
  return [KIND_LABEL[kind], flightNo, times.join(', ')].filter(Boolean).join(' ');
}

/** 여행을 만들 때 넣어 둔 공항이 있으면 그 자리를 채우고, 없으면 첫 장소나 마지막 장소로 넣는다. */
function putFlight(spots, flight) {
  const airport = AIRPORTS.find(({ id }) => id === flight.gatewayId);
  const label = KIND_LABEL[flight.kind];
  const note = flightNote(flight);
  const at = spots.findIndex(
    (spot) => AIRPORT_NAMES.has(spot.nameLocal) && (spot.notes ?? '').startsWith(label),
  );
  if (at < 0) {
    const spot = createSpot({ ...gatewayToSpot(airport), notes: note });
    return flight.kind === 'arrival' ? [spot, ...spots] : [...spots, spot];
  }
  // 첫 줄은 앱이 적은 내용이고, 그 아래는 사용자가 적은 메모다.
  const memo = spots[at].notes.split('\n').slice(1);
  const next = { ...spots[at], ...gatewayToSpot(airport), notes: [note, ...memo].join('\n') };
  return spots.map((spot, i) => (i === at ? next : spot));
}

/** 체크인은 공항 다음, 체크아웃은 그날의 처음에 넣는다. 이미 있으면 그대로 둔다. */
function putLodging(spots, lodging) {
  const isSame = (spot) =>
    spot.name === lodging.name || (lodging.nameLocal && spot.nameLocal === lodging.nameLocal);
  if (spots.some(isSame)) return spots;
  const arrival = spots.findIndex(
    (spot) => AIRPORT_NAMES.has(spot.nameLocal) && (spot.notes ?? '').startsWith(KIND_LABEL.arrival),
  );
  const at = arrival + 1;
  return [...spots.slice(0, at), createSpot({ ...lodging, notes: '숙소' }), ...spots.slice(at)];
}

/**
 * 예약한 항공편과 숙소를 여행에 넣는다.
 * @param {import('../data/models.js').Trip} trip
 * @param {{flights: import('./parseBooking.js').BookedFlight[], lodging: import('../data/models.js').Lodging|null, checkIn: string, checkOut: string}} booking
 */
export function applyBooking(trip, booking) {
  const { flights, lodging, checkIn, checkOut } = booking;
  const plan = planTripDates({ startDate: trip.startDate, dayCount: trip.days.length }, booking);
  if (!plan) return { ...trip, lodging: lodging ?? trip.lodging };

  const sorted = [...trip.days].sort((a, b) => a.dayIndex - b.dayIndex);
  const days = Array.from({ length: plan.dayCount }, (_, i) => sorted[i] ?? createDay());
  const update = (date, change) => {
    const at = daysBetween(plan.startDate, date);
    const spots = [...days[at].spots].sort((a, b) => a.order - b.order);
    days[at] = { ...days[at], spots: change(spots) };
  };

  for (const flight of flights) update(flight.date, (spots) => putFlight(spots, flight));
  if (lodging) {
    const stayDates = new Set([checkIn, checkOut].filter(Boolean));
    for (const date of stayDates) update(date, (spots) => putLodging(spots, lodging));
  }

  return applyTripDates({
    ...trip,
    startDate: plan.startDate,
    gatewayId: flights[0]?.gatewayId ?? trip.gatewayId,
    lodging: lodging ?? trip.lodging,
    days,
  });
}
