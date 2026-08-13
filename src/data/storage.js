const TRIPS_KEY = 'trip-app:v1:trips';
const ACTIVE_KEY = 'trip-app:v1:activeTripId';
const SETTINGS_KEY = 'trip-app:v1:settings';

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    console.warn(`[storage] ${key} 읽기 실패`, err);
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.error(`[storage] ${key} 저장 실패`, err);
    return false;
  }
}

/** @returns {{trips: import('./models.js').Trip[], activeTripId: string|null}} */
export function loadTrips() {
  const trips = readJSON(TRIPS_KEY, []);
  const activeTripId = readJSON(ACTIVE_KEY, null);
  if (!Array.isArray(trips)) return { trips: [], activeTripId: null };
  const validActive = trips.some((t) => t.id === activeTripId) ? activeTripId : (trips[0]?.id ?? null);
  return { trips, activeTripId: validActive };
}

export function saveTrips(trips, activeTripId) {
  writeJSON(TRIPS_KEY, trips);
  writeJSON(ACTIVE_KEY, activeTripId);
}

/** @returns {{key: string, securityCode: string}|null} */
export function loadSettings() {
  return readJSON(SETTINGS_KEY, null);
}

export function saveSettings(settings) {
  return writeJSON(SETTINGS_KEY, settings);
}

export function clearSettings() {
  localStorage.removeItem(SETTINGS_KEY);
}
