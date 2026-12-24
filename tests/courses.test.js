import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { tripReducer, initialState } from '../src/context/tripReducer.js';
import { createDay, createSpot, createTrip, flattenSpots } from '../src/data/models.js';
import { migrateTrips } from '../src/data/migrate.js';
import { COURSES, courseDays, getCourse } from '../src/data/courses.js';
import { PLACES, placesInCity } from '../src/data/places.js';
import { PLACE_PHOTOS } from '../src/data/placePhotos.js';
import { getCity } from '../src/data/cities.js';
import { THEMES } from '../src/theme/themes.js';
import { findTargetTrip, placeIdsIn, placesToMapSpots } from '../src/data/tripPlaces.js';
import { findOfflineMap } from '../src/offline/offlineMaps.js';
import { buildRoutes } from '../src/amap/markerContent.js';

const jinan = getCourse('jinan-3days');
const addCourse = (state, course, tripId) =>
  tripReducer(state, { type: 'ADD_COURSE', tripId, cityId: course.cityId, days: course.days });
const spotNames = (trip) => trip.days.map((day) => day.spots.map((spot) => spot.name));

describe('추천 데이터', () => {
  it('코스에 적힌 장소가 모두 있다', () => {
    for (const course of COURSES) {
      expect(courseDays(course).flat()).toHaveLength(course.days.flat().length);
    }
  });

  it('장소 id가 겹치지 않고, 도시가 모두 등록되어 있다', () => {
    expect(new Set(PLACES.map((place) => place.id)).size).toBe(PLACES.length);
    for (const place of PLACES) expect(getCity(place.cityId)).not.toBeNull();
  });

  it('좌표가 그 도시 안에 있다', () => {
    for (const place of PLACES) {
      const city = getCity(place.cityId);
      expect(Math.hypot(place.lng - city.lng, place.lat - city.lat), place.name).toBeLessThan(0.8);
    }
  });

  it('사진은 있는 장소에 붙고, 파일과 출처가 있다', () => {
    const ids = new Set(PLACES.map((place) => place.id));
    for (const [placeId, photos] of Object.entries(PLACE_PHOTOS)) {
      expect(ids.has(placeId), placeId).toBe(true);
      for (const photo of photos) {
        expect(existsSync(`public/places/${photo.file}`), photo.file).toBe(true);
        expect(photo.caption && photo.author, photo.file).toBeTruthy();
        // 남이 찍은 사진은 이용 조건과 원본 주소를 함께 적는다.
        if (photo.source) expect(photo.license && photo.licenseUrl, photo.file).toBeTruthy();
      }
    }
  });

  it('공항이 섞여 있어도 상하이 일정은 오프라인 지도로 본다', () => {
    const airport = getCity('shanghai').gateways[0];
    expect(findOfflineMap([airport, ...placesInCity('shanghai')])).toBe('shanghai');
    expect(findOfflineMap(placesInCity('qingdao'))).toBe('qingdao');
    expect(findOfflineMap(placesInCity('jinan'))).toBeNull();
  });
});

describe('코스 담기', () => {
  it('담을 여행이 없으면 그 도시의 새 여행을 만든다', () => {
    const state = addCourse(initialState, jinan);
    const [trip] = state.trips;
    expect(state.activeTripId).toBe(trip.id);
    expect(trip).toMatchObject({ name: '지난 여행', cityId: 'jinan' });
    expect(trip.days.map((day) => day.spots.length)).toEqual([4, 7, 3]);
    expect(trip.days[1].spots[0]).toMatchObject({ order: 0, visitedDate: trip.days[1].date });
  });

  it('빈 날부터 채우고, 직접 넣은 장소는 그대로 둔다', () => {
    const mine = createTrip({
      cityId: 'jinan',
      days: [createDay({ spots: [createSpot({ name: '내 장소' })] }), createDay()],
    });
    const state = addCourse({ trips: [mine], activeTripId: mine.id }, jinan, mine.id);
    const names = spotNames(state.trips[0]);
    expect(names).toHaveLength(4);
    expect(names[0]).toEqual(['내 장소']);
    expect(names[1][0]).toBe('대명호');
  });

  it('이미 담은 장소는 다시 담지 않는다', () => {
    const once = addCourse(initialState, getCourse('jinan-old-town'));
    const { trips } = addCourse(once, jinan, once.activeTripId);
    expect(spotNames(trips[0]).flat()).toHaveLength(14);
    expect(placeIdsIn(trips[0]).size).toBe(14);
  });

  it('장소 하나를 고른 날이나 새 날에 담는다', () => {
    const start = addCourse(initialState, getCourse('jinan-old-town'));
    const tripId = start.activeTripId;
    const dayId = start.trips[0].days[0].id;
    const add = (state, placeId, day) =>
      tripReducer(state, { type: 'ADD_PLACE', tripId, dayId: day, placeId });
    const state = add(add(start, 'chaoran-tower', dayId), 'mount-tai');
    expect(state.trips[0].days.map((day) => day.spots.length)).toEqual([8, 1]);
    expect(state.trips[0].days[0].spots[7].order).toBe(7);
  });

  it('저장했다 다시 읽어도 추천 장소 표시가 남는다', () => {
    const { trips } = addCourse(initialState, jinan);
    const [restored] = migrateTrips(JSON.parse(JSON.stringify(trips)));
    expect(placeIdsIn(restored).size).toBe(14);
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
    const spots = placesToMapSpots(courseDays(jinan), new Set(jinan.days[0]));
    expect(spots.map((spot) => spot.seq)).toEqual(jinan.days.flatMap((ids) => ids.map((_, i) => i + 1)));
    expect(buildRoutes(spots, THEMES[0]).map((route) => route.dashed)).toEqual([false, true, true]);
  });

  it('내 일정의 경로는 날마다 나뉜다', () => {
    const { trips } = addCourse(initialState, jinan);
    expect(buildRoutes(flattenSpots(trips[0]), THEMES[0])).toHaveLength(3);
  });
});
