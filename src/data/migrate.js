import { applyTripDates } from './models.js';
import { todayISO } from '../utils/date.js';

/**
 * 저장된 여행을 현재 스키마로 올린다. 순수 함수라 그대로 테스트할 수 있다.
 *
 * 하는 일:
 * 1. `startDate` 항목이 없는 예전 여행은 첫 Day의 날짜에서, 그것도 없으면 오늘로 채운다.
 *    null은 출발일을 아직 정하지 않은 것이라 그대로 둔다.
 * 2. `dayIndex` / `order`를 배열 순서대로 다시 매긴다. 값이 어긋난 데이터가
 *    실제로 존재했고(첫 카드가 "Day 2"였다), 그 탓에 경계 판정이 깨져
 *    2일차→3일차 이동이 막혔다. 여기서 자가 치유한다.
 * 3. 모든 Day 날짜를 시작일 기준으로 다시 계산한다.
 * 4. 나중에 추가된 필드(nameLocal 등)의 빈 기본값을 채운다.
 *
 * @param {object} trip
 * @returns {object} 새 객체 (입력을 변형하지 않는다)
 */
export function migrateTrip(trip) {
  if (!trip || typeof trip !== 'object') return null;

  // dayIndex를 믿을 수 없으므로, 있으면 그걸로 정렬해 의도된 순서를 최대한
  // 보존하되 그 뒤 위치 기준으로 다시 번호를 매긴다.
  const days = [...(trip.days ?? [])]
    .sort((a, b) => (a?.dayIndex ?? 0) - (b?.dayIndex ?? 0))
    .map((day, dayIndex) => ({
      id: day.id,
      dayIndex,
      label: day.label ?? '',
      date: day.date ?? null,
      spots: [...(day.spots ?? [])]
        .sort((a, b) => (a?.order ?? 0) - (b?.order ?? 0))
        .map((spot, order) => ({
          ...spot,
          order,
          nameLocal: spot.nameLocal ?? '',
          addressLocal: spot.addressLocal ?? '',
          address: spot.address ?? '',
          notes: spot.notes ?? '',
          photos: spot.photos ?? [],
          arrivedAt: spot.arrivedAt ?? null,
          skipped: spot.skipped ?? false,
        })),
    }));

  const startDate =
    trip.startDate === undefined ? (days[0]?.date ?? todayISO()) : trip.startDate || null;

  return applyTripDates({
    // 나중에 추가된 여행 단위 필드도 기본값을 채운다.
    cityId: null,
    gatewayId: null,
    lodging: null,
    themeId: null,
    ...trip,
    startDate,
    days,
  });
}
