// 새 쩌리바와 같은 저장소를 쓰므로 일정을 읽고 쓰는 코드도 같은 것을 쓴다.
export { loadSettings, loadTrips, saveTrips, watchTrips } from '../../../src/data/storage.js';

const SETTINGS_KEY = 'trip-app:v1:settings';

export function saveSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    return true;
  } catch (err) {
    console.error(`[storage] ${SETTINGS_KEY} 저장 실패`, err);
    return false;
  }
}

export function clearSettings() {
  localStorage.removeItem(SETTINGS_KEY);
}
