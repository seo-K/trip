import { describe, expect, it } from 'vitest';
import { buildArrivalCard } from '../src/arrival/arrivalCard.js';
import { EMPTY_PROFILE } from '../src/arrival/arrivalProfile.js';
import { applyBooking } from '../src/booking/applyBooking.js';
import { initialState, tripReducer } from '../src/context/tripReducer.js';
import { hasFixedEnd, suggestDays } from '../src/data/coursePlan.js';
import { lodgingOn } from '../src/data/lodging.js';
import { migrateTrip } from '../src/data/migrate.js';
import { createTrip, tripEndDate } from '../src/data/models.js';
import { daysUntilTrip, initialDayIndex, tripPhase } from '../src/data/progress.js';
import { lastVisitIndex } from '../src/data/visit.js';
import { formatTripDates } from '../src/utils/date.js';

// 모두 지어낸 내용이다.
const hotel = (name, checkIn, checkOut) => ({
  name,
  nameLocal: `${name}酒店`,
  address: '',
  addressLocal: `${name}路1号`,
  lng: 120.4,
  lat: 36.1,
  checkIn,
  checkOut,
});
const flight = (kind, date) => ({
  kind,
  flightNo: 'ZZ123',
  date,
  departTime: '10:00',
  arriveTime: '11:00',
  gatewayId: 'TAO',
});
const makePlan = (plan) =>
  tripReducer(initialState, {
    type: 'CREATE_TRIP_FROM_PLAN',
    plan: { cityId: 'qingdao', startDate: '2030-01-15', dayCount: 3, lodging: hotel('가'), ...plan },
  }).trips[0];
const names = (trip) => trip.days.map(({ spots }) => spots.map(({ name }) => name));
const addCourse = (trip, days, more) => {
  const state = { trips: trip ? [trip] : [], activeTripId: trip?.id ?? null };
  return tripReducer(state, { type: 'ADD_COURSE', tripId: trip?.id, cityId: 'qingdao', days, ...more }).trips.at(-1);
};

describe('날짜별 숙소', () => {
  const trip = applyBooking(createTrip({ startDate: '2030-05-01', cityId: 'qingdao', days: [] }), {
    flights: [],
    lodgings: [hotel('가', '2030-05-01', '2030-05-03'), hotel('나', '2030-05-03', '2030-05-05')],
  });
  const stays = (value) => value.days.map((day) => lodgingOn(value, day)?.name);

  it('숙소를 옮긴 날부터 새 숙소를 알려준다', () => {
    expect(stays(trip)).toEqual(['가', '가', '나', '나', '나']);
  });

  it('저장했다 다시 읽거나 날짜를 바꿔도 맞는다', () => {
    const restored = migrateTrip(JSON.parse(JSON.stringify(trip)));
    const moved = tripReducer(
      { trips: [restored], activeTripId: trip.id },
      { type: 'SET_TRIP_START_DATE', tripId: trip.id, startDate: '2030-06-01' },
    ).trips[0];
    expect(stays(moved)).toEqual(['가', '가', '나', '나', '나']);
  });

  it('일정에 숙소가 없으면 대표 숙소를, 그것도 없으면 null을 준다', () => {
    const plain = createTrip({ lodging: hotel('가') });
    expect(lodgingOn(plain, plain.days[0]).name).toBe('가');
    expect(lodgingOn(createTrip(), undefined)).toBeNull();
    expect(lodgingOn(null)).toBeNull();
  });

  it('입국신고서에는 도착한 날의 숙소를 적는다', () => {
    const later = applyBooking(trip, { flights: [flight('arrival', '2030-05-01')], lodgings: [hotel('다', '2030-05-05', '2030-05-06')] });
    const address = buildArrivalCard(later, EMPTY_PROFILE).flatMap(({ fields }) => fields).find(({ id }) => id === 'address');
    expect(address.value).toBe('가路1号 가酒店');
  });

  it('+ 숙소는 그날 묵는 곳을 넣는다', () => {
    const state = { trips: [trip], activeTripId: trip.id };
    const next = tripReducer(state, { type: 'ADD_LODGING_TO_DAY', tripId: trip.id, dayId: trip.days[3].id });
    expect(names(next.trips[0])[3]).toEqual(['나']);
  });
});

describe('코스를 담을 날', () => {
  const course = [['zhanqiao'], ['may-fourth-square']];

  it('돌아오는 날이 정해져 있으면 그 뒤로 날을 늘리지 않는다', () => {
    const trip = makePlan();
    const after = addCourse(trip, course);
    expect(hasFixedEnd(trip)).toBe(true);
    expect(tripEndDate(after)).toBe('2030-01-17');
    expect(after.days.flatMap(({ spots }) => spots).filter(({ placeId }) => placeId)).toHaveLength(2);
    expect(after.days.at(-1).spots.at(-1).notes).toBe('출발');
  });

  it('돌아오는 날이 없으면 빈 날을 채우고 모자란 만큼 늘린다', () => {
    const trip = createTrip({ startDate: '2030-01-15', cityId: 'qingdao' });
    expect(suggestDays(trip, 2)).toEqual([trip.days[0].id, null]);
    expect(addCourse(trip, course).days).toHaveLength(2);
  });

  it('여행보다 긴 코스도 여행 안에 담고, 지난 날은 피한다', () => {
    const trip = makePlan();
    expect(suggestDays(trip, 5).every((id) => trip.days.some((day) => day.id === id))).toBe(true);
    expect(suggestDays(trip, 1, '2030-01-17')).toEqual([trip.days[2].id]);
  });

  it('고른 날에 담는다', () => {
    const trip = makePlan();
    const after = addCourse(trip, course, { dayIds: [trip.days[2].id, trip.days[2].id] });
    expect(after.days[2].spots.map(({ notes, placeId }) => placeId ?? notes)).toEqual([
      '숙소',
      'zhanqiao',
      'may-fourth-square',
      '출발',
    ]);
  });

  it('숙소만 있는 날에는 숙소 뒤에 넣는다', () => {
    const trip = makePlan();
    expect(trip.days.map(lastVisitIndex)).toEqual([2, 0, 1]);
  });

  it('공항을 넣지 않아도 숙소는 들어간다', () => {
    expect(names(makePlan({ gatewayId: '' }))).toEqual([['가'], [], ['가']]);
  });
});

describe('출발일 미정', () => {
  const trip = addCourse(null, [['zhanqiao'], ['may-fourth-square']], { startDate: null });

  it('오늘 떠난 여행이 되지 않는다', () => {
    expect(trip.startDate).toBeNull();
    expect(trip.days.map(({ date }) => date)).toEqual([null, null]);
    expect(tripPhase(trip, '2030-05-01')).toBe('before');
    expect(daysUntilTrip(trip, '2030-05-01')).toBeNull();
    expect(initialDayIndex(trip, '2030-05-01')).toBe(0);
    expect(formatTripDates(trip.startDate, tripEndDate(trip))).toBe('날짜 미정');
  });

  it('다시 읽어도 미정이고, 시작일이 없던 예전 여행은 날짜를 채운다', () => {
    expect(migrateTrip(JSON.parse(JSON.stringify(trip))).startDate).toBeNull();
    const { startDate: _none, ...old } = createTrip({ startDate: '2030-05-01' });
    expect(migrateTrip(old).startDate).toBe('2030-05-01');
  });

  it('예약을 넣으면 날짜가 정해진다', () => {
    const booked = applyBooking(trip, { flights: [flight('arrival', '2030-05-01')], lodgings: [] });
    expect(booked.days.map(({ date }) => date)).toEqual(['2030-05-01', '2030-05-02']);
  });

  it('출발일을 고르면 그날부터 시작한다', () => {
    expect(addCourse(null, [['zhanqiao']], { startDate: '2030-05-01' }).days[0].date).toBe('2030-05-01');
  });
});
