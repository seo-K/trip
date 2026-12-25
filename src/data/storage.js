import { migrateTrip } from './migrate.js';

const TRIPS_KEY = 'trip-app:v1:trips';
const ACTIVE_KEY = 'trip-app:v1:activeTripId';
const SETTINGS_KEY = 'trip-app:v1:settings';
/** 읽지 못한 일정의 원본. 새 일정을 저장해도 덮어쓰지 않는다. */
const DAMAGED_KEY = 'trip-app:v1:damagedTrips';

/** 이 탭이 마지막으로 읽거나 쓴 값. 저장소의 값과 다르면 다른 탭이 고친 것이다. */
let lastSeen = null;
/** 아직 따로 보관하지 못한 원본. 보관하기 전에는 그 자리에 저장하지 않는다. */
let unsavedOriginal = null;

function readRaw(key) {
  try {
    return localStorage.getItem(key);
  } catch (err) {
    console.warn(`[storage] ${key} 읽기 실패`, err);
    return null;
  }
}

function writeRaw(key, raw) {
  try {
    localStorage.setItem(key, raw);
    return true;
  } catch (err) {
    console.error(`[storage] ${key} 저장 실패`, err);
    return false;
  }
}

function readJSON(key, fallback) {
  try {
    return JSON.parse(readRaw(key)) ?? fallback;
  } catch (err) {
    console.warn(`[storage] ${key} 형식 오류`, err);
    return fallback;
  }
}

/** 읽을 수 있는 여행만 골라낸다. 하나라도 읽지 못하면 damaged가 true다. */
function parseTrips(raw) {
  if (raw === null) return { trips: [], damaged: false };
  try {
    const saved = JSON.parse(raw);
    if (!Array.isArray(saved)) return { trips: [], damaged: true };
    const trips = saved.flatMap((item) => {
      try {
        return migrateTrip(item) ?? [];
      } catch {
        return [];
      }
    });
    return { trips, damaged: trips.length < saved.length };
  } catch {
    return { trips: [], damaged: true };
  }
}

function keepOriginal(raw) {
  unsavedOriginal = writeRaw(DAMAGED_KEY, raw) ? null : raw;
}

/**
 * 저장된 여행을 현재 형식으로 읽는다. 읽지 못한 내용이 있으면 원본을 따로 보관한다.
 *
 * @returns {{trips: import('./models.js').Trip[], activeTripId: string|null, damaged: string|null}}
 *   damaged: 읽지 못한 원본
 */
export function loadTrips() {
  const raw = readRaw(TRIPS_KEY);
  const { trips, damaged } = parseTrips(raw);
  if (damaged) keepOriginal(raw);
  lastSeen = raw;

  const savedId = readJSON(ACTIVE_KEY, null);
  const activeTripId = trips.some(({ id }) => id === savedId) ? savedId : (trips[0]?.id ?? null);
  return { trips, activeTripId, damaged: damaged ? raw : null };
}

/** @returns {boolean} 저장했는지 */
export function saveTrips(trips, activeTripId) {
  if (unsavedOriginal !== null) keepOriginal(unsavedOriginal);
  if (unsavedOriginal !== null) return false;

  const raw = JSON.stringify(trips);
  if (!writeRaw(TRIPS_KEY, raw)) return false;
  lastSeen = raw;
  writeRaw(ACTIVE_KEY, JSON.stringify(activeTripId));
  return true;
}

/**
 * 다른 탭이나 /basic/에서 일정을 고치면 알려준다. 폰에서는 뒤에 있던 탭이 저장소 이벤트를
 * 놓칠 수 있어, 화면으로 돌아올 때도 확인한다.
 *
 * @param {(trips: import('./models.js').Trip[]) => void} onChange
 * @returns {() => void} 그만 지켜보기
 */
export function watchTrips(onChange) {
  const check = () => {
    const raw = readRaw(TRIPS_KEY);
    // 저장소가 통째로 비었으면 화면에 남은 일정을 지키려고 그대로 둔다.
    if (raw === null || raw === lastSeen) return;
    const { trips, damaged } = parseTrips(raw);
    if (damaged) {
      keepOriginal(raw);
      return;
    }
    lastSeen = raw;
    onChange(trips);
  };

  const events = [
    [window, 'storage'],
    [window, 'focus'],
    [window, 'pageshow'],
    [document, 'visibilitychange'],
  ];
  events.forEach(([target, name]) => target.addEventListener(name, check));
  return () => events.forEach(([target, name]) => target.removeEventListener(name, check));
}

/** @returns {{key: string, securityCode: string}|null} */
export function loadSettings() {
  return readJSON(SETTINGS_KEY, null);
}
