/**
 * 날짜별 숙소. 따로 저장하지 않고 일정에 넣은 숙소에서 찾는다. 그래서 예전에 만든 여행도
 * 그대로 맞고, 날을 옮기거나 숙소를 고쳐도 어긋나지 않는다.
 */

export const LODGING_NOTE = '숙소';

/** 첫 줄은 앱이 적은 내용이고, 그 아래는 사용자가 적은 메모다. */
export const isLodgingSpot = ({ notes }) => (notes ?? '').split('\n')[0] === LODGING_NOTE;

/** 여행에 저장하는 숙소 정보만 남긴다. */
export const toLodging = ({ name, nameLocal, address, addressLocal, lng, lat }) => ({
  name,
  nameLocal,
  address,
  addressLocal,
  lng,
  lat,
});

const lodgingsIn = (days) => days.flatMap(({ spots }) => spots).filter((spot) => spot.name && isLodgingSpot(spot));

/**
 * 그날 밤 묵는 숙소. 숙소를 옮기는 날에는 새로 들어가는 곳이다.
 *
 * @param {import('./models.js').Trip|null} trip
 * @param {import('./models.js').Day|null} [day] 없으면 첫날
 * @returns {import('./models.js').Lodging|null}
 */
export function lodgingOn(trip, day) {
  if (!trip) return null;
  const index = day?.dayIndex ?? 0;
  const latest = lodgingsIn(trip.days.slice(0, index + 1)).at(-1);
  if (latest) return toLodging(latest);
  if (trip.lodging?.name) return trip.lodging;
  const [first] = lodgingsIn(trip.days);
  return first ? toLodging(first) : null;
}
