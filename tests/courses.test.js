import { describe, expect, it } from 'vitest';
import { tripReducer, initialState } from '../src/context/tripReducer.js';
import { createDay, createSpot, createTrip, flattenSpots } from '../src/data/models.js';
import { migrateTrips } from '../src/data/migrate.js';
import { COURSES, courseDays, getCourse } from '../src/data/courses.js';
import { PLACES } from '../src/data/places.js';
import { findTargetTrip, placeIdsIn, placesToMapSpots } from '../src/data/tripPlaces.js';
import { isCoveredOffline } from '../src/offline/coverage.js';
import { buildRoutes } from '../src/amap/markerContent.js';

const twoDays = getCourse('two-days');
const addCourse = (state, course, tripId) =>
  tripReducer(state, { type: 'ADD_COURSE', tripId, cityId: course.cityId, days: course.days });
const spotNames = (trip) => trip.days.map((day) => day.spots.map((spot) => spot.name));

describe('추천 데이터', () => {
  it('코스에 적힌 장소가 모두 있다', () => {
    for (const course of COURSES) {
      expect(courseDays(course).flat()).toHaveLength(course.days.flat().length);
    }
  });

  it('추천 장소는 모두 오프라인 지도 범위 안에 있다', () => {
    expect(isCoveredOffline(PLACES)).toBe(true);
    expect(isCoveredOffline([{ lng: 120.38, lat: 36.06 }])).toBe(false);
  });
});

describe('코스 담기', () => {
  it('담을 여행이 없으면 그 도시의 새 여행을 만든다', () => {
    const state = addCourse(initialState, twoDays);
    const [trip] = state.trips;
    expect(state.activeTripId).toBe(trip.id);
    expect(trip).toMatchObject({ name: '상하이 여행', cityId: 'shanghai' });
    expect(trip.days.map((day) => day.spots.length)).toEqual([4, 4]);
    expect(trip.days[1].spots[0]).toMatchObject({ order: 0, visitedDate: trip.days[1].date });
  });

  it('빈 날부터 채우고, 직접 넣은 장소는 그대로 둔다', () => {
    const mine = createTrip({
      cityId: 'shanghai',
      days: [createDay({ spots: [createSpot({ name: '내 장소' })] }), createDay()],
    });
    const state = addCourse({ trips: [mine], activeTripId: mine.id }, twoDays, mine.id);
    const names = spotNames(state.trips[0]);
    expect(names).toHaveLength(3);
    expect(names[0]).toEqual(['내 장소']);
    expect(names[1][0]).toBe('션다청');
  });

  it('이미 담은 장소는 다시 담지 않는다', () => {
    const once = addCourse(initialState, getCourse('river'));
    const { trips } = addCourse(once, twoDays, once.activeTripId);
    expect(spotNames(trips[0]).flat()).toHaveLength(8);
    expect(placeIdsIn(trips[0]).size).toBe(8);
  });

  it('장소 하나를 고른 날이나 새 날에 담는다', () => {
    const start = addCourse(initialState, getCourse('river'));
    const tripId = start.activeTripId;
    const dayId = start.trips[0].days[0].id;
    const add = (state, placeId, day) =>
      tripReducer(state, { type: 'ADD_PLACE', tripId, dayId: day, placeId });
    const state = add(add(start, 'xintiandi', dayId), 'zhujiajiao');
    expect(state.trips[0].days.map((day) => day.spots.length)).toEqual([5, 1]);
    expect(state.trips[0].days[0].spots[4].order).toBe(4);
  });

  it('저장했다 다시 읽어도 추천 장소 표시가 남는다', () => {
    const { trips } = addCourse(initialState, twoDays);
    const [restored] = migrateTrips(JSON.parse(JSON.stringify(trips)));
    expect(placeIdsIn(restored).size).toBe(8);
  });
});

describe('담을 여행 찾기', () => {
  const shanghai = createTrip({ cityId: 'shanghai' });
  const qingdao = createTrip({ cityId: 'qingdao' });

  it('다른 도시 여행에는 담지 않는다', () => {
    expect(findTargetTrip([qingdao], qingdao.id, 'shanghai')).toBeNull();
    expect(findTargetTrip([qingdao, shanghai], qingdao.id, 'shanghai')).toBe(shanghai);
  });

  it('도시를 정하지 않은 빈 여행에는 담는다', () => {
    const blank = createTrip();
    expect(findTargetTrip([blank], blank.id, 'shanghai')).toBe(blank);
  });
});

describe('지도에 그릴 내용', () => {
  it('담은 장소만 채운 핀이 되고, 다 담은 날만 실선이 된다', () => {
    const spots = placesToMapSpots(courseDays(twoDays), new Set(twoDays.days[0]));
    expect(spots.map((spot) => spot.seq)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(buildRoutes(spots).map((route) => route.dashed)).toEqual([false, true]);
  });

  it('내 일정의 경로는 날마다 나뉜다', () => {
    const { trips } = addCourse(initialState, twoDays);
    expect(buildRoutes(flattenSpots(trips[0]))).toHaveLength(2);
  });
});
