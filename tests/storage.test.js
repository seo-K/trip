import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createDay, createSpot, createTrip } from '../src/data/models.js';

const KEY = 'trip-app:v1:trips';
const DAMAGED = 'trip-app:v1:damagedTrips';
// 지어낸 여행이다. 저장소가 공개이므로 실제 일정은 넣지 않는다.
const trip = createTrip({ startDate: '2030-05-01', days: [createDay({ spots: [createSpot({ name: '카페' })] })] });

/** 브라우저 저장소 흉내. full이면 저장 공간이 꽉 찬 상태다. */
function fakeStorage(items) {
  const storage = {
    items: { ...items },
    full: false,
    getItem: (key) => storage.items[key] ?? null,
    setItem: (key, value) => {
      if (storage.full) throw new Error('QuotaExceededError');
      storage.items[key] = value;
    },
  };
  return storage;
}

/** 새 탭을 연 것처럼 저장 모듈을 처음 상태로 불러온다. */
async function openTab(items = {}) {
  vi.resetModules();
  const storage = fakeStorage(items);
  vi.stubGlobal('localStorage', storage);
  vi.stubGlobal('window', new EventTarget());
  vi.stubGlobal('document', new EventTarget());
  return { storage, ...(await import('../src/data/storage.js')) };
}

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe('일정 저장', () => {
  it('저장한 일정을 다시 읽는다', async () => {
    const { saveTrips, loadTrips } = await openTab();
    expect(saveTrips([trip], trip.id)).toBe(true);
    expect(loadTrips()).toMatchObject({ trips: [{ id: trip.id }], activeTripId: trip.id, damaged: null });
  });

  it('저장 공간이 꽉 차면 실패를 알리고, 저장된 일정은 그대로다', async () => {
    const { storage, saveTrips } = await openTab({ [KEY]: '[]' });
    storage.full = true;
    expect(saveTrips([trip], trip.id)).toBe(false);
    expect(storage.items[KEY]).toBe('[]');
  });

  it('아무것도 저장하지 않은 것은 손상이 아니다', async () => {
    const { storage, loadTrips } = await openTab();
    expect(loadTrips()).toEqual({ trips: [], activeTripId: null, damaged: null });
    expect(storage.items).toEqual({});
  });
});

describe('손상된 일정', () => {
  it.each(['[{"id":"a","na', '{"id":"a"}'])('읽지 못한 원본을 따로 보관한다: %s', async (raw) => {
    const { storage, loadTrips, saveTrips } = await openTab({ [KEY]: raw });
    expect(loadTrips()).toMatchObject({ trips: [], damaged: raw });
    saveTrips([trip], trip.id);
    expect(storage.items[DAMAGED]).toBe(raw);
  });

  it('여행 하나만 손상됐으면 나머지는 읽는다', async () => {
    const raw = JSON.stringify([{ id: 'bad', days: [null] }, trip]);
    const { storage, loadTrips } = await openTab({ [KEY]: raw });
    expect(loadTrips().trips.map(({ id }) => id)).toEqual([trip.id]);
    expect(storage.items[DAMAGED]).toBe(raw);
  });

  it('원본을 보관할 수 없으면 그 자리에 저장하지 않는다', async () => {
    const { storage, loadTrips, saveTrips } = await openTab({ [KEY]: '깨짐' });
    storage.full = true;
    loadTrips();
    expect(saveTrips([trip], trip.id)).toBe(false);
    expect(storage.items[KEY]).toBe('깨짐');
    storage.full = false;
    expect(saveTrips([trip], trip.id)).toBe(true);
    expect(storage.items[DAMAGED]).toBe('깨짐');
  });
});

describe('다른 탭의 변경', () => {
  it('다른 탭이 고쳤을 때만 알리고, 내가 저장한 것은 알리지 않는다', async () => {
    const { storage, saveTrips, watchTrips } = await openTab();
    const onChange = vi.fn();
    const stop = watchTrips(onChange);
    saveTrips([trip], trip.id);
    window.dispatchEvent(new Event('storage'));
    expect(onChange).not.toHaveBeenCalled();

    storage.items[KEY] = JSON.stringify([trip, { ...trip, id: 'other' }]);
    document.dispatchEvent(new Event('visibilitychange'));
    window.dispatchEvent(new Event('focus'));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0].map(({ id }) => id)).toEqual([trip.id, 'other']);

    stop();
    storage.items[KEY] = '[]';
    window.dispatchEvent(new Event('storage'));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('저장소가 비거나 손상되면 화면의 일정을 지킨다', async () => {
    const { storage, saveTrips, watchTrips } = await openTab();
    const onChange = vi.fn();
    watchTrips(onChange);
    saveTrips([trip], trip.id);
    storage.items[KEY] = '깨짐';
    window.dispatchEvent(new Event('storage'));
    delete storage.items[KEY];
    window.dispatchEvent(new Event('storage'));
    expect(onChange).not.toHaveBeenCalled();
  });
});
