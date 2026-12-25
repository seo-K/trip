import { describe, expect, it } from 'vitest';
import { summarizeArrival } from '../src/arrival/arrivalSummary.js';
import { EMPTY_PROFILE } from '../src/arrival/arrivalProfile.js';
import { createDay, createTrip } from '../src/data/models.js';
import { splitPrep } from '../src/prep/prepItems.js';
import { DEVICE, togglePrep } from '../src/prep/prepStore.js';

const ids = (items) => items.map(({ id }) => id);

describe('출발 준비', () => {
  it('기기에 한 번 하는 것, 여행마다 하는 것, 앱이 아는 것을 나눠 본다', () => {
    const prep = { [DEVICE]: ['pay'], a: ['sim'], b: ['arrival'] };
    const { todos, dones } = splitPrep({ prep, tripId: 'a', auto: { booking: true, offline: false } });
    expect(ids(dones)).toEqual(['pay', 'sim', 'booking']);
    expect(ids(todos)).toEqual(['amap', 'arrival', 'offline']);
  });

  it('앱이 글자를 주면 끝낸 것이고 그 글자로 보여준다', () => {
    const { dones } = splitPrep({ prep: {}, tripId: 'a', auto: { offline: '일정만 저장됨' } });
    expect(dones).toMatchObject([{ id: 'offline', finished: '일정만 저장됨' }]);
  });

  it('표시를 다시 누르면 취소되고 다른 여행은 그대로다', () => {
    const once = togglePrep({ b: ['sim'] }, 'a', 'sim');
    expect(once).toEqual({ a: ['sim'], b: ['sim'] });
    expect(togglePrep(once, 'a', 'sim')).toEqual({ a: [], b: ['sim'] });
  });
});

describe('입국신고서에서 남은 것', () => {
  const trip = createTrip({ startDate: '2030-05-01', cityId: 'qingdao', days: [createDay({ date: '2030-05-01' })] });

  it('예약으로 채울 것과 직접 넣을 것을 나눈다', () => {
    const { booking, mine } = summarizeArrival(trip, EMPTY_PROFILE);
    expect(booking).toContain('항공편');
    expect(booking).toContain('숙소 주소');
    expect(mine).toEqual(['영어 이름', '여권 번호', '생년월일', '성별', '출생 도시', '연락처']);
  });

  it('묶음의 칸이 모두 차야 채운 것이다', () => {
    const half = summarizeArrival(trip, { ...EMPTY_PROFILE, surname: 'HONG', sex: '여성' });
    expect(half.filled).toContain('성별');
    expect(half.mine).toContain('영어 이름');
  });
});
