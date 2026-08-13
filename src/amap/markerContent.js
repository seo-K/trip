/**
 * Marker + info-window DOM built by hand rather than by React: Amap owns these
 * nodes (it moves and destroys them itself), so mounting React roots into them
 * would fight the SDK's lifecycle.
 */

/** Palette cycled by day index so each day's pins share a colour. */
const DAY_COLORS = ['#3b82f6', '#f97316', '#10b981', '#a855f7', '#ec4899', '#eab308'];

export function dayColor(dayIndex = 0) {
  return DAY_COLORS[dayIndex % DAY_COLORS.length];
}

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Numbered teardrop pin. `seq` is the spot's position across the whole trip, so
 * the numbers read as the travel order.
 */
export function buildMarkerElement(spot, { active = false } = {}) {
  const color = dayColor(spot.dayIndex);
  const el = document.createElement('div');
  el.className = 'trip-marker' + (active ? ' trip-marker--active' : '');
  el.innerHTML = `
    <div class="trip-marker__pin" style="background:${color}">
      <span class="trip-marker__seq">${spot.seq}</span>
    </div>
    <div class="trip-marker__label">${escapeHtml(spot.name || '이름 없음')}</div>
  `;
  return el;
}

/** Info window shown on marker click: photo thumb, day badge, address, notes. */
export function buildInfoWindowContent(spot, photoSrc) {
  const color = dayColor(spot.dayIndex);
  const photo = photoSrc
    ? `<img class="trip-info__photo" src="${escapeHtml(photoSrc)}" alt="" />`
    : '';
  const address = spot.address
    ? `<p class="trip-info__address">${escapeHtml(spot.address)}</p>`
    : '';
  const notes = spot.notes ? `<p class="trip-info__notes">${escapeHtml(spot.notes)}</p>` : '';
  const date = spot.visitedDate
    ? `<p class="trip-info__date">${escapeHtml(spot.visitedDate)}</p>`
    : '';

  const el = document.createElement('div');
  el.className = 'trip-info';
  el.innerHTML = `
    ${photo}
    <div class="trip-info__body">
      <span class="trip-info__badge" style="background:${color}">
        ${escapeHtml(spot.dayLabel)} · ${spot.seq}번째
      </span>
      <h3 class="trip-info__title">${escapeHtml(spot.name || '이름 없음')}</h3>
      ${address}
      ${date}
      ${notes}
    </div>
  `;
  return el;
}
