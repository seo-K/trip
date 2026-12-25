import { dayFill, dayTone } from '../theme/themes.js';

/**
 * Marker DOM built by hand rather than by React: the map SDK owns these nodes
 * (it moves and destroys them itself), so mounting React roots into them would
 * fight the SDK's lifecycle.
 */

const TAP_PX = 10;
const DIMMED_OPACITY = 0.35;

/**
 * 핀을 누르면 알린다. 지도 SDK가 터치를 가로채 click이 오지 않는 폰이 있어 touchend로 직접 받는다.
 */
function listenTap(el, onTap) {
  let start = null;
  el.addEventListener('click', onTap);
  el.addEventListener(
    'touchstart',
    ({ touches }) => {
      start = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null;
    },
    { passive: true },
  );
  el.addEventListener('touchend', (event) => {
    const { clientX, clientY } = event.changedTouches[0];
    if (!start || Math.hypot(clientX - start.x, clientY - start.y) > TAP_PX) return;
    // 이어서 오는 click이 방금 열린 창의 바깥을 눌러 창을 닫지 않게 한다.
    event.preventDefault();
    onTap();
  });
}

/**
 * 번호가 적힌 동그란 핀. 가운데가 실제 좌표다. 번호는 그날의 순서이며 목록의 번호와 같다.
 * 아직 담지 않은 추천 장소는 속을 비운다.
 */
export function buildMarkerElement(spot, { active = false, onTap } = {}) {
  const el = document.createElement('div');
  el.className = [
    'trip-marker',
    spot.preview && 'trip-marker--preview',
    spot.compact && 'trip-marker--compact',
    spot.isNext && 'trip-marker--next',
    (spot.dimmed || spot.skipped) && 'trip-marker--dim',
    active && 'trip-marker--active',
  ]
    .filter(Boolean)
    .join(' ');
  el.style.setProperty('--day-color', dayTone(spot.dayIndex));
  el.style.setProperty('--day-fill', dayFill(spot.dayIndex));

  const pin = document.createElement('div');
  pin.className = 'trip-marker__pin';
  pin.textContent = spot.seq;

  const label = document.createElement('div');
  label.className = 'trip-marker__label';
  label.textContent = spot.name || '이름 없음';

  el.append(pin, label);
  if (onTap) listenTap(el, onTap);
  return el;
}

/** 이어지는 구간을 실선과 점선으로 나눈다. */
function splitLegs(spots) {
  const runs = [];
  for (let i = 1; i < spots.length; i += 1) {
    const dashed = Boolean(spots[i].pending);
    const last = runs.at(-1);
    if (last && last.dashed === dashed) last.spots.push(spots[i]);
    else runs.push({ dashed, spots: [spots[i - 1], spots[i]] });
  }
  return runs;
}

/**
 * 지도에 그릴 경로선. 날마다 색이 다르고, 전날 마지막 장소에서 다음 날 첫 장소로는 잇지 않는다.
 * 담지 않은 장소가 섞인 날과, 여행 중 아직 가지 않은 구간은 점선으로 그린다.
 * 건너뛴 장소는 지나쳐 잇고, 고치지 않는 날(dimmed)은 흐리게 먼저 그린다.
 * 지도 SDK는 CSS 변수를 읽지 못해 색을 테마에서 직접 가져온다.
 *
 * @returns {Array<{id: string, color: string, opacity: number, dashed: boolean, spots: Array}>}
 */
export function buildRoutes(spots, theme) {
  const days = new Map();
  for (const spot of spots) {
    if (spot.skipped) continue;
    if (!days.has(spot.dayIndex)) days.set(spot.dayIndex, []);
    days.get(spot.dayIndex).push(spot);
  }
  const isDimmed = ([, daySpots]) => Boolean(daySpots[0].dimmed);
  const ordered = [...days].sort((a, b) => isDimmed(b) - isDimmed(a));
  return ordered.flatMap(([dayIndex, daySpots]) => {
    const preview = daySpots.some((spot) => spot.preview);
    const runs = preview ? [{ dashed: true, spots: daySpots }] : splitLegs(daySpots);
    return runs
      .filter((run) => run.spots.length > 1)
      .map((run, i) => ({
        id: `day-${dayIndex}-${i}`,
        color: theme.tones[dayIndex % theme.tones.length],
        opacity: daySpots[0].dimmed ? DIMMED_OPACITY : 1,
        ...run,
      }));
  });
}
