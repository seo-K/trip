import { useEffect, useRef, useState } from 'react';
import { CATEGORY_LABEL } from '../data/labels';
import { useClipboard, type CopyState } from '../hooks/useClipboard';
import { amapDirectionsUrl } from '../lib/amap';
import { LIST_HREF } from '../lib/route';
import type { Place } from '../types/place';
import { DriverCard } from './DriverCard';
import { PlaceReview } from './PlaceReview';
import { StreetSign } from './StreetSign';

const COPY_LABEL: Record<CopyState, string> = {
  idle: '중국어 주소 복사',
  copied: '복사했습니다',
  failed: '복사하지 못했습니다',
};

export function PlaceDetail({ place }: { place: Place }) {
  const [isDriverCardOpen, setDriverCardOpen] = useState(false);
  const { state, copy } = useClipboard();
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => heading.current?.focus(), []);

  return (
    <article className="place-detail">
      <a className="place-detail__back" href={LIST_HREF}>
        목록으로
      </a>
      <header className="place-detail__header">
        <h2 className="place-detail__name" ref={heading} tabIndex={-1}>
          {place.name}
        </h2>
        <p className="place-detail__category">{CATEGORY_LABEL[place.category]}</p>
      </header>

      <StreetSign nameZh={place.nameZh} addressZh={place.addressZh} />

      <div className="place-detail__actions">
        <a
          className="button button--primary"
          href={amapDirectionsUrl(place)}
          target="_blank"
          rel="noopener noreferrer"
        >
          고덕 길찾기
        </a>
        <button className="button" type="button" onClick={() => setDriverCardOpen(true)}>
          기사님께 보여주기
        </button>
        <button
          className="button"
          type="button"
          onClick={() => void copy(`${place.nameZh} ${place.addressZh}`)}
        >
          <span aria-live="polite">{COPY_LABEL[state]}</span>
        </button>
      </div>

      {place.photos.length > 0 && (
        <ul className="place-detail__photos">
          {place.photos.map((photo) => (
            <li key={photo.src}>
              <img className="place-detail__photo" src={`${import.meta.env.BASE_URL}${photo.src}`} alt={photo.alt} loading="lazy" />
            </li>
          ))}
        </ul>
      )}

      <p className="place-detail__description">{place.description}</p>
      <p className="place-detail__metro">
        <strong>지하철</strong> {place.metro}
      </p>

      <PlaceReview review={place.review} />

      {isDriverCardOpen && <DriverCard place={place} onClose={() => setDriverCardOpen(false)} />}
    </article>
  );
}
