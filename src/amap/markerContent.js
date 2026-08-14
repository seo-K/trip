/**
 * Marker + info-window DOM built by hand rather than by React: Amap owns these
 * nodes (it moves and destroys them itself), so mounting React roots into them
 * would fight the SDK's lifecycle.
 */
import { buildNavigationUrl, buildLocalText, copyText } from '../utils/amapLinks.js';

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

/**
 * Info window shown on marker click: photo thumb, day badge, Chinese place name,
 * address, notes, and copy / navigation actions.
 *
 * Returns the element plus a `cleanup()` that removes the listeners it attached —
 * the caller must invoke it before replacing the content, or listeners pile up
 * each time the window reopens.
 */
export function buildInfoWindowContent(spot, photoSrc, handlers = {}) {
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

  // 중국어 지명 — 기사에게 보여주는 줄.
  const nameLocal = spot.nameLocal
    ? `<p class="trip-info__local" lang="zh">${escapeHtml(spot.nameLocal)}</p>`
    : '';

  const navUrl = buildNavigationUrl(spot);
  const localText = buildLocalText(spot);
  const actions =
    localText || navUrl
      ? `<div class="trip-info__actions">
           ${localText ? '<button type="button" class="trip-info__btn" data-action="copy">중국어 복사</button>' : ''}
           ${
             navUrl
               ? `<a class="trip-info__btn trip-info__btn--primary" href="${escapeHtml(navUrl)}" target="_blank" rel="noreferrer">택시 · 길찾기</a>`
               : ''
           }
         </div>`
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
      ${nameLocal}
      ${address}
      ${date}
      ${notes}
      ${actions}
    </div>
  `;

  // Amap이 이 노드를 소유하므로 React 대신 직접 리스너를 붙이고, cleanup으로 해제한다.
  const copyBtn = el.querySelector('[data-action="copy"]');
  const onCopy = async () => {
    const ok = await copyText(localText);
    copyBtn.textContent = ok ? '복사됨' : '복사 실패';
    setTimeout(() => {
      // 창이 이미 닫혀 노드가 사라졌을 수 있다.
      if (copyBtn.isConnected) copyBtn.textContent = '중국어 복사';
    }, 1500);
    handlers.onCopy?.(ok);
  };
  copyBtn?.addEventListener('click', onCopy);

  el.cleanup = () => copyBtn?.removeEventListener('click', onCopy);
  return el;
}
