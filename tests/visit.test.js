import { describe, expect, it } from 'vitest';
import { PLACES } from '../src/data/places.js';
import { applyTripDates, createDay, createSpot, createTrip } from '../src/data/models.js';
import { closureOn, lastVisitIndex, nearestOpenDay, visitInfo } from '../src/data/visit.js';
import { VISIT_RULES } from '../src/data/visitRules.js';

// 지어낸 일정이다. 2030-05-05는 일요일, 06은 월요일.
const palace = createSpot({ placeId: 'forbidden-city', name: '자금성' });
const makeTrip = (startDate, ...spotLists) =>
  applyTripDates(createTrip({ startDate, days: spotLists.map((spots) => createDay({ spots })) }));

describe('장소 방문 규칙', () => {
  it('추천 장소에 있는 id에만 적는다', () => {
    const ids = PLACES.map(({ id }) => id);
    expect(Object.keys(VISIT_RULES).filter((id) => !ids.includes(id))).toEqual([]);
  });

  it('쉬는 요일에만 휴관이다', () => {
    expect(closureOn(palace, '2030-05-06')?.label).toBe('월요일 휴관');
    expect(closureOn(palace, '2030-05-07')).toBeNull();
  });

  it('기간 휴관은 첫날과 마지막 날을 포함한다', () => {
    const museum = { placeId: 'beer-museum' };
    const closed = ['2026-11-30', '2026-12-01', '2027-02-20', '2027-02-21'].map((date) =>
      Boolean(closureOn(museum, date)),
    );
    expect(closed).toEqual([false, true, true, false]);
  });

  it('규칙이 없는 장소와 날짜가 없는 날에는 표시하지 않는다', () => {
    expect(closureOn({ placeId: null }, '2030-05-06')).toBeNull();
    expect(visitInfo(palace, '', '2030-05-01')).toEqual({ closure: null, needs: [] });
  });

  it('다녀왔거나 지난 날에는 표시하지 않는다', () => {
    const none = { closure: null, needs: [] };
    expect(visitInfo({ ...palace, arrivedAt: '2030-05-06T09:00' }, '2030-05-06', '2030-05-06')).toEqual(none);
    expect(visitInfo(palace, '2030-05-06', '2030-05-07')).toEqual(none);
    expect(visitInfo(palace, '2030-05-06', '2030-05-06').needs).toHaveLength(2);
  });
});

describe('다른 날로 옮기기', () => {
  it('가장 가까운 여는 날을 고르고, 지난 날은 고르지 않는다', () => {
    const trip = makeTrip('2030-05-05', [], [palace], [], []);
    expect(nearestOpenDay(trip, trip.days[1], palace, '2030-05-01')).toBe(trip.days[0]);
    expect(nearestOpenDay(trip, trip.days[1], palace, '2030-05-06')).toBe(trip.days[2]);
  });

  it('옮길 날이 없으면 null이다', () => {
    const trip = makeTrip('2030-05-06', [palace]);
    expect(nearestOpenDay(trip, trip.days[0], palace, '2030-05-01')).toBeNull();
  });

  it('숙소와 출발 공항 앞에 넣는다', () => {
    const airport = (notes) => createSpot({ name: '공항', nameLocal: '青岛胶东国际机场', notes });
    const hotel = createSpot({ name: '호텔', notes: '숙소' });
    const cafe = createSpot({ name: '카페' });
    expect(lastVisitIndex({ spots: [airport('도착'), cafe, hotel] })).toBe(2);
    expect(lastVisitIndex({ spots: [cafe, airport('출발')] })).toBe(1);
    expect(lastVisitIndex({ spots: [cafe, airport('출발 10:00 ZZ1234')] })).toBe(1);
    expect(lastVisitIndex({ spots: [] })).toBe(0);
  });
});
