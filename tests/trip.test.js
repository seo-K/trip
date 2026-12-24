import { describe, expect, it } from 'vitest';
import { buildRoutes } from '../src/amap/markerContent.js';
import { tripReducer } from '../src/context/tripReducer.js';
import { createDay, createSpot, createTrip, flattenSpots } from '../src/data/models.js';
import { arrivalTime, dayProgress, recordDays, tripPhase } from '../src/data/progress.js';
import { decodeTrip, encodeTrip } from '../src/data/transfer.js';
import { THEMES, getTheme } from '../src/theme/themes.js';
import { formatDateRange } from '../src/utils/date.js';

// 지어낸 여행이다. 저장소가 공개이므로 실제 일정은 넣지 않는다.
const spot = (id, order) => createSpot({ id, order, name: id, lng: 121.4 + order / 100, lat: 31.2 });
const trip = {
  ...createTrip({ name: '시험 여행', startDate: '2030-05-01', cityId: 'shanghai' }),
  id: 'trip',
  days: [
    createDay({ id: 'day1', dayIndex: 0, date: '2030-05-01', spots: [spot('a', 0), spot('b', 1), spot('c', 2)] }),
    createDay({ id: 'day2', dayIndex: 1, date: '2030-05-02', spots: [spot('d', 0), spot('e', 1)] }),
  ],
};
const state = { trips: [trip], activeTripId: 'trip' };
const reduce = (...actions) => actions.reduce(tripReducer, state).trips.find((t) => t.id === 'trip');
const arrive = (spotId, staying = true) => ({
  type: 'ARRIVE_SPOT',
  tripId: 'trip',
  dayId: 'day1',
  spotId,
  at: '2030-05-01T10:20:00',
  staying,
});
const leave = { type: 'LEAVE_SPOT', tripId: 'trip' };
const progress = (current) => dayProgress(current, current.days[0], '2030-05-01');

describe('여행 진행', () => {
  it('출발 전, 여행 중, 다녀온 뒤를 구분한다', () => {
    expect(['2030-04-30', '2030-05-02', '2030-05-03'].map((day) => tripPhase(trip, day))).toEqual([
      'before',
      'during',
      'after',
    ]);
  });

  it('도착하면 머물고, 떠나면 다음 장소로 넘어간다', () => {
    expect(progress(trip)).toMatchObject({ next: { id: 'a' }, staying: false });
    expect(progress(reduce(arrive('a')))).toMatchObject({ next: { id: 'a' }, staying: true });
    expect(progress(reduce(arrive('a'), leave))).toMatchObject({ next: { id: 'b' }, staying: false });
  });

  it('건너뛴 장소로 되돌아가지 않고, 마지막 장소를 떠나면 하루가 끝난다', () => {
    expect(progress(reduce(arrive('b'), leave)).next.id).toBe('c');
    expect(progress(reduce(arrive('c'), leave))).toEqual({ next: null, staying: false, finished: true });
  });

  it('도착을 취소해도 사진과 메모는 남는다', () => {
    const patch = { notes: '메모', photos: [{ id: 'p', kind: 'url', value: 'https://example.com/a.jpg' }] };
    const after = reduce(
      arrive('a'),
      { type: 'UPDATE_SPOT', tripId: 'trip', dayId: 'day1', spotId: 'a', patch },
      { type: 'CLEAR_ARRIVAL', tripId: 'trip', dayId: 'day1', spotId: 'a' },
    );
    expect(after.stayingSpotId).toBeNull();
    expect(after.days[0].spots[0]).toMatchObject({ arrivedAt: null, ...patch });
  });

  it('다녀온 장소만 기록에 모으고 시각을 보여준다', () => {
    const after = reduce(arrive('b'), leave);
    const days = recordDays(after);
    expect(days.map(({ day, spots }) => [day.id, spots.map((s) => s.id)])).toEqual([['day1', ['b']]]);
    expect(arrivalTime(days[0].spots[0])).toBe('10:20');
    expect(arrivalTime({ arrivedAt: '2030-05-01' })).toBe('');
  });
});

describe('번호와 경로', () => {
  it('번호는 Day마다 1부터 시작한다', () => {
    expect(flattenSpots(trip).map((s) => s.seq)).toEqual([1, 2, 3, 1, 2]);
  });

  it('지나온 길은 실선, 갈 길은 점선이다', () => {
    const spots = flattenSpots(trip).map((s) => ({ ...s, pending: s.id !== 'a' && s.id !== 'b' }));
    const routes = buildRoutes(spots.filter((s) => s.dayIndex === 0), getTheme('green'));
    expect(routes.map(({ dashed, spots: leg }) => [dashed, leg.map((s) => s.id)])).toEqual([
      [false, ['a', 'b']],
      [true, ['b', 'c']],
    ]);
  });
});

describe('일정 옮기기', () => {
  it('복사한 일정을 다시 읽는다', () => {
    const moved = decodeTrip(encodeTrip(trip));
    expect(moved.name).toBe('시험 여행');
    expect(moved.days.map((day) => day.spots.map((s) => s.name))).toEqual([['a', 'b', 'c'], ['d', 'e']]);
  });

  it('다른 글을 붙여넣으면 null이다', () => {
    expect(decodeTrip('안녕하세요')).toBeNull();
    expect(decodeTrip('{"a":1}')).toBeNull();
  });
});

describe('테마', () => {
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const luminance = (hex) => {
    const [r, g, b] = rgb(hex)
      .map((v) => v / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a, b) => {
    const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (light + 0.05) / (dark + 0.05);
  };

  it('여행마다 고른 테마를 저장한다', () => {
    expect(reduce({ type: 'SET_THEME', tripId: 'trip', themeId: 'mint' }).themeId).toBe('mint');
    expect(getTheme(null, 'qingdao').id).toBe('butter');
    expect(getTheme('없는 테마', 'shanghai').id).toBe('green');
  });

  it.each(THEMES)('$name: 글자가 읽힌다', (theme) => {
    const pairs = [
      [theme.ink, theme.fill],
      [theme.ink, theme.second],
      [theme.muted, '#ffffff'],
      [theme.main, '#ffffff'],
      [theme.strong, theme.soft],
      ...theme.days.map((day) => [theme.ink, day]),
    ];
    pairs.forEach(([text, back]) => expect(contrast(text, back)).toBeGreaterThanOrEqual(4.5));
  });
});

it('여행 기간을 짧게 적는다', () => {
  expect(formatDateRange('2030-05-01', '2030-05-03')).toBe('2030년 5월 1일 – 3일');
});
