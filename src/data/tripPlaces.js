import { getPlace } from './places.js';

/** 일정에 들어 있는 추천 장소 id 모음. */
export function placeIdsIn(trip) {
  return new Set(
    (trip?.days ?? []).flatMap((day) => day.spots.map((spot) => spot.placeId).filter(Boolean)),
  );
}

export function countSpots(trip) {
  return (trip?.days ?? []).reduce((sum, day) => sum + day.spots.length, 0);
}

/**
 * 이 도시의 장소를 담을 여행. 보고 있는 여행이 다른 도시면 그 도시 여행을 찾고,
 * 없으면 null을 돌려준다(담을 때 새 여행을 만든다).
 */
export function findTargetTrip(trips, activeTripId, cityId) {
  const accepts = (trip) => trip.cityId === cityId || (!trip.cityId && countSpots(trip) === 0);
  const active = trips.find((trip) => trip.id === activeTripId);
  if (active && accepts(active)) return active;
  return trips.find((trip) => trip.cityId === cityId) ?? null;
}

/** 추천 장소를 지도에 찍을 수 있는 형태로 바꾼다. 번호는 날을 가로질러 이어진다. */
export function placesToMapSpots(days, savedIds) {
  let seq = 0;
  return days.flatMap((places, dayIndex) =>
    places.map((place) => ({
      id: placeSpotId(place.id),
      name: place.name,
      lng: place.lng,
      lat: place.lat,
      dayIndex,
      seq: (seq += 1),
      preview: !savedIds.has(place.id),
      skipFit: Boolean(place.isSuburb),
    })),
  );
}

/** 지도와 목록이 같은 추천 장소를 가리키도록 쓰는 id. 일정의 장소 id와 겹치지 않는다. */
export function placeSpotId(placeId) {
  return `place:${placeId}`;
}

/** 일정의 장소가 추천 장소에서 왔으면 설명을 함께 보여준다. */
export function placeInfoOf(spot) {
  return spot.placeId ? getPlace(spot.placeId) : null;
}
