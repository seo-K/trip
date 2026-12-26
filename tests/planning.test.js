import { describe, expect, it } from 'vitest';
import { buildRoutes } from '../src/amap/markerContent.js';
import { tripReducer } from '../src/context/tripReducer.js';
import { isWalkable } from '../src/data/geo.js';
import { LODGING_NOTE } from '../src/data/lodging.js';
import { migrateTrip } from '../src/data/migrate.js';
import { createDay, createSpot, createTrip, flattenSpots } from '../src/data/models.js';
import { dayProgress, spotBefore } from '../src/data/progress.js';
import { decodeBackup, encodeBackup, pickBackupTrips } from '../src/data/transfer.js';
import { newSpotOrigin, visitInfo } from '../src/data/visit.js';
import { getTheme } from '../src/theme/themes.js';
import { buildNavigation } from '../src/utils/amapLinks.js';

// 모두 지어낸 내용이다.
const TODAY = '2030-05-01';
const spot = (id, more) => createSpot({ id, name: id, lng: 120.3, lat: 36.06, ...more });
const airport = (notes) => spot(notes, { nameLocal: '青岛胶东国际机场', notes });
const makeTrip = (...days) => ({
  ...createTrip({ name: '시험 여행', startDate: TODAY, cityId: 'qingdao' }),
  id: 'trip',
  days: days.map((spots, i) =>
    createDay({
      id: `day${i + 1}`,
      dayIndex: i,
      date: `2030-05-0${i + 1}`,
      spots: spots.map((item, order) => ({ ...item, order })),
    }),
  ),
});
const run = (trip, ...actions) =>
  actions
    .map((action) => ({ tripId: 'trip', ...action }))
    .reduce(tripReducer, { trips: [trip], activeTripId: 'trip' }).trips[0];
const ids = (day) => day.spots.map(({ name }) => name);
const next = (trip) => dayProgress(trip.days[0], TODAY).next?.id ?? null;

describe('건너뛰기', () => {
  const trip = makeTrip([spot('a'), spot('b'), spot('c')], []);
  const on = (type, spotId) => ({ type, dayId: 'day1', spotId, at: `${TODAY}T10:00:00` });

  it('다녀옴으로 남기지 않고 다음 장소로 넘어간다', () => {
    const after = run(trip, on('SKIP_SPOT', 'a'));
    expect(after.days[0].spots[0]).toMatchObject({ arrivedAt: null, skipped: true });
    expect(next(after)).toBe('b');
    expect(next(run(after, on('CLEAR_ARRIVAL', 'a')))).toBe('a');
  });

  it('마지막 장소를 건너뛰면 하루가 끝난다', () => {
    const after = run(trip, on('ARRIVE_SPOT', 'b'), on('SKIP_SPOT', 'c'));
    expect(dayProgress(after.days[0], TODAY)).toEqual({ next: null, finished: true });
  });

  it('경로와 앞 장소에서 빠지고 휴관 안내도 하지 않는다', () => {
    const after = run(trip, on('SKIP_SPOT', 'b'));
    const [route] = buildRoutes(flattenSpots(after), getTheme('green'));
    expect(route.spots.map(({ id }) => id)).toEqual(['a', 'c']);
    expect(spotBefore(after.days[0], 'c').id).toBe('a');
    expect(spotBefore(after.days[0], 'a')).toBeNull();
    expect(visitInfo(after.days[0].spots[1], TODAY, TODAY)).toEqual({ closure: null, needs: [] });
  });

  it('다른 날로 옮기면 다시 갈 곳이 되고, 저장했다 읽어도 남는다', () => {
    const skipped = migrateTrip(JSON.parse(JSON.stringify(run(trip, on('SKIP_SPOT', 'a')))));
    expect(skipped.days[0].spots[0].skipped).toBe(true);
    const move = { type: 'REORDER_SPOT', fromDayId: 'day1', fromIndex: 0, toDayId: 'day2', toIndex: 0 };
    expect(run(skipped, move).days[1].spots[0]).toMatchObject({ id: 'a', skipped: false });
  });
});

describe('장소 담을 자리와 거리', () => {
  const hotel = spot('숙소', { notes: LODGING_NOTE });
  const trip = makeTrip([airport('도착'), hotel], [spot('a'), hotel, airport('출발')], []);
  const add = (dayId, partial) => ({ type: 'ADD_SPOT', dayId, partial });

  it('숙소와 돌아가는 공항 앞에 담는다', () => {
    const { days } = run(trip, add('day2', { name: 'b' }), add('day1', { name: 'c' }));
    expect(ids(days[1])).toEqual(['a', 'b', '숙소', '출발']);
    expect(days[1].spots.map(({ order }) => order)).toEqual([0, 1, 2, 3]);
    expect(days[1].spots[1].visitedDate).toBe('2030-05-02');
    expect(ids(days[0])).toEqual(['도착', '숙소', 'c']);
  });

  it('공항은 맨 뒤에 담는다', () => {
    const after = run(makeTrip([spot('a'), hotel]), add('day1', { name: '공항', nameLocal: '青岛胶东国际机场' }));
    expect(ids(after.days[0])).toEqual(['a', '숙소', '공항']);
  });

  it('바로 앞 장소에서 재고, 빈 날이면 묵는 숙소에서 잰다', () => {
    expect(newSpotOrigin(trip, trip.days[1]).name).toBe('a');
    expect(newSpotOrigin(trip, trip.days[2]).name).toBe('숙소');
    expect(newSpotOrigin(makeTrip([]), makeTrip([]).days[0])).toBeNull();
  });
});

describe('도보 길찾기', () => {
  const from = spot('a');
  const near = spot('b', { lng: 120.305 });
  const far = spot('c', { lng: 120.33 });

  it('1km 안이면 걸어갈 만하다', () => {
    expect([isWalkable(from, near), isWalkable(from, far), isWalkable(null, near)]).toEqual([true, false, false]);
    expect(isWalkable(from, createSpot())).toBe(false);
  });

  it('앱과 웹을 도보로 연다', () => {
    const { href, webUrl } = buildNavigation(near, 'ios', 'walk');
    expect(new URL(href).searchParams.get('t')).toBe('2');
    expect(new URL(webUrl).searchParams.get('mode')).toBe('walk');
    expect(buildNavigation(near, 'android', 'walk').href).toContain('t=2');
  });
});

it('고치지 않는 날의 경로는 흐리게, 먼저 그린다', () => {
  const spots = flattenSpots(makeTrip([spot('a'), spot('b')], [spot('c'), spot('d')])).map((item) => ({
    ...item,
    dimmed: item.dayIndex === 1,
  }));
  expect(buildRoutes(spots, getTheme('green')).map(({ opacity }) => opacity)).toEqual([0.35, 1]);
});

describe('파일 백업', () => {
  const photos = [
    { id: 'p', kind: 'blob', value: 'p' },
    { id: 'q', kind: 'url', value: 'https://example.com/a.jpg' },
  ];
  const trip = makeTrip([spot('a', { photos })]);
  const other = { ...makeTrip([]), id: 'other', startDate: null };
  const backup = decodeBackup(encodeBackup([trip, other]));

  it('모든 여행을 다시 읽고, 기기에 둔 사진만 뺀다', () => {
    expect(backup.trips.map(({ id }) => id)).toEqual(['trip', 'other']);
    expect(backup.trips[1].startDate).toBeNull();
    expect(backup.trips[0].days[0].spots[0].photos).toEqual([photos[1]]);
    expect(backup.unread).toBe(0);
  });

  it('지금 있는 여행은 바꾸지 않는다', () => {
    expect(pickBackupTrips([], backup.trips)).toHaveLength(2);
    expect(pickBackupTrips([trip, other], backup.trips)).toEqual([]);
    const edited = { ...trip, updatedAt: '2031-01-01T00:00:00.000Z' };
    const [copy] = pickBackupTrips([edited, other], backup.trips);
    expect(copy.name).toBe('시험 여행 (백업)');
    expect(copy.id).not.toBe('trip');
  });

  it('보고 있던 여행을 그대로 두고, 없으면 첫 여행을 연다', () => {
    const action = { type: 'IMPORT_TRIPS', trips: backup.trips };
    expect(tripReducer({ trips: [trip], activeTripId: 'trip' }, action)).toMatchObject({ activeTripId: 'trip' });
    expect(tripReducer({ trips: [], activeTripId: null }, action).activeTripId).toBe('trip');
  });

  it('다른 파일은 거절하고, 읽지 못한 여행은 센다', () => {
    expect(decodeBackup('사진')).toBeNull();
    expect(decodeBackup('{"trips":[]}')).toBeNull();
    const broken = JSON.stringify({ app: 'jjeoriba', trips: [null, { days: [null] }, trip] });
    expect(decodeBackup(broken)).toMatchObject({ unread: 2, trips: [{ id: 'trip' }] });
  });
});
