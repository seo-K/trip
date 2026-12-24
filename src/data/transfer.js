import { migrateTrip } from './migrate.js';
import { genId } from '../utils/id.js';

const APP = 'jjeoriba';

/** 다른 기기나 홈 화면 앱에 붙여넣을 글자. 기기에 저장한 사진은 담을 수 없어 뺀다. */
export function encodeTrip(trip) {
  const days = trip.days.map((day) => ({
    ...day,
    spots: day.spots.map((spot) => ({
      ...spot,
      photos: spot.photos.filter((photo) => photo.kind === 'url'),
    })),
  }));
  return JSON.stringify({ app: APP, trip: { ...trip, days } });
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
