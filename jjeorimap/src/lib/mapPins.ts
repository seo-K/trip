import type { NumberedPlace } from '../types/place';
import { placeHref } from './route';

export function createPin({ place, number }: NumberedPlace): HTMLAnchorElement {
  const pin = document.createElement('a');
  pin.className = 'map-pin';
  pin.href = placeHref(place.id);
  pin.textContent = String(number);
  pin.setAttribute('aria-label', `${number}번 ${place.name}`);
  return pin;
}

export function highlightPin(pins: Map<string, HTMLAnchorElement>, selectedId: string | null) {
  pins.forEach((pin, id) => {
    pin.classList.toggle('map-pin--active', id === selectedId);
    if (id === selectedId) pin.setAttribute('aria-current', 'true');
    else pin.removeAttribute('aria-current');
  });
}

/** 근교까지 한 화면에 넣으면 시내 핀이 겹치므로, 시내 장소가 있으면 시내에 맞춥니다. */
export function overviewItems(items: NumberedPlace[]): NumberedPlace[] {
  const downtown = items.filter(({ place }) => place.category !== 'suburb');
  return downtown.length > 0 ? downtown : items;
}
