/**
 * Marker DOM built by hand rather than by React: the map SDK owns these nodes
 * (it moves and destroys them itself), so mounting React roots into them would
 * fight the SDK's lifecycle.
 */

/** Palette cycled by day index so each day's pins share a colour. */
const DAY_COLORS = ['#3b82f6', '#f97316', '#10b981', '#a855f7', '#ec4899', '#eab308'];

export function dayColor(dayIndex = 0) {
  return DAY_COLORS[dayIndex % DAY_COLORS.length];
}

/**
 * Numbered teardrop pin. `seq` is the spot's position across the whole trip, so
 * the numbers read as the travel order. 아직 담지 않은 추천 장소는 속을 비운다.
 */
export function buildMarkerElement(spot, { active = false } = {}) {
  const el = document.createElement('div');
  el.className = [
    'trip-marker',
    spot.preview && 'trip-marker--preview',
    spot.compact && 'trip-marker--compact',
    active && 'trip-marker--active',
  ]
    .filter(Boolean)
    .join(' ');
  el.style.setProperty('--day-color', dayColor(spot.dayIndex));

  const pin = document.createElement('div');
  pin.className = 'trip-marker__pin';
  const seq = document.createElement('span');
  seq.className = 'trip-marker__seq';
  seq.textContent = spot.seq;
  pin.append(seq);

  const label = document.createElement('div');
  label.className = 'trip-marker__label';
  label.textContent = spot.name || '이름 없음';

  el.append(pin, label);
  return el;
}

/**
 * 지도에 그릴 경로선. 날마다 색이 다르고, 전날 마지막 장소에서 다음 날 첫 장소로는 잇지 않는다.
 * 담지 않은 장소가 섞인 날은 점선으로 그린다.
 *
 * @returns {Array<{id: string, color: string, dashed: boolean, spots: Array}>}
 */
export function buildRoutes(spots) {
  const days = new Map();
  for (const spot of spots) {
    if (!days.has(spot.dayIndex)) days.set(spot.dayIndex, []);
    days.get(spot.dayIndex).push(spot);
  }
  return [...days]
    .filter(([, daySpots]) => daySpots.length > 1)
    .map(([dayIndex, daySpots]) => ({
      id: `day-${dayIndex}`,
      color: dayColor(dayIndex),
      dashed: daySpots.some((spot) => spot.preview),
      spots: daySpots,
    }));
}
