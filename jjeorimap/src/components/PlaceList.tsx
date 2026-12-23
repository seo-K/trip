import { CATEGORY_LABEL, VERDICT_LABEL } from '../data/labels';
import { placeHref } from '../lib/route';
import type { NumberedPlace } from '../types/place';

export function PlaceList({ items }: { items: NumberedPlace[] }) {
  return (
    <ul className="place-list">
      {items.map(({ place, number }) => (
        <li key={place.id} className="place-list__item">
          <a className="place-card" href={placeHref(place.id)}>
            <span className="place-card__number" aria-hidden="true">
              {number}
            </span>
            <span className="place-card__body">
              <strong className="place-card__name">{place.name}</strong>
              <span className="place-card__name-zh" lang="zh-CN">
                {place.nameZh}
              </span>
              <span className="place-card__meta">
                {CATEGORY_LABEL[place.category]}
                {place.review && ` · ${VERDICT_LABEL[place.review.verdict]}`}
              </span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
