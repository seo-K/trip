import { migrateTrip } from './migrate.js';
import { genId } from '../utils/id.js';

const APP = 'jjeoriba';

/** 기기에 저장한 사진은 글자로 옮길 수 없어 뺀다. */
function withoutStoredPhotos(trip) {
  const days = trip.days.map((day) => ({
    ...day,
    spots: day.spots.map((spot) => ({
      ...spot,
      photos: spot.photos.filter((photo) => photo.kind === 'url'),
    })),
  }));
  return { ...trip, days };
}

/** 다른 기기나 홈 화면 앱에 붙여넣을 글자. */
export function encodeTrip(trip) {
  return JSON.stringify({ app: APP, trip: withoutStoredPhotos(trip) });
}

/** 붙여넣은 글자를 여행으로 바꾼다. 쩌리바에서 복사한 글자가 아니면 null. */
export function decodeTrip(text) {
  try {
    const { app, trip } = JSON.parse(text);
    if (app !== APP || !Array.isArray(trip?.days)) return null;
    // 같은 기기에 다시 넣어도 원래 여행과 섞이지 않게 여행 id를 새로 만든다.
    return { ...migrateTrip(trip), id: genId() };
  } catch {
    return null;
  }
}

/** 모든 여행을 담은 백업 파일의 내용. 여권 정보와 고덕 키는 넣지 않는다. */
export function encodeBackup(trips, savedAt = new Date().toISOString()) {
  return JSON.stringify({ app: APP, savedAt, trips: trips.map(withoutStoredPhotos) });
}

function readTrip(item) {
  try {
    return Array.isArray(item?.days) ? migrateTrip({ ...item, id: item.id || genId() }) : null;
  } catch {
    return null;
  }
}

/**
 * 백업 파일을 읽는다. 쩌리바에서 저장한 파일이 아니면 null.
 *
 * @returns {{trips: import('./models.js').Trip[], unread: number}|null} unread: 읽지 못한 여행 수
 */
export function decodeBackup(text) {
  try {
    const { app, trips: saved } = JSON.parse(text);
    if (app !== APP || !Array.isArray(saved)) return null;
    const trips = saved.map(readTrip).filter(Boolean);
    return { trips, unread: saved.length - trips.length };
  } catch {
    return null;
  }
}

/**
 * 백업에서 새로 넣을 여행을 고른다. 지금 있는 여행은 바꾸지 않는다. 그대로인 여행은 넘어가고,
 * 백업한 뒤에 고친 여행은 이름을 달리해 따로 넣는다.
 */
export function pickBackupTrips(current, backup) {
  const existing = new Map(current.map((trip) => [trip.id, trip]));
  return backup.flatMap((trip) => {
    const same = existing.get(trip.id);
    if (!same) return trip;
    if (same.updatedAt === trip.updatedAt) return [];
    return { ...trip, id: genId(), name: `${trip.name} (백업)` };
  });
}
