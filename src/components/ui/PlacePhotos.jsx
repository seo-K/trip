import { useRef, useState } from 'react';
import { photoUrl } from '../../data/placePhotos.js';
import Icon from './Icon.jsx';
import styles from './PlacePhotos.module.css';

function PhotoCredit({ photo }) {
  const { author, source, license, licenseUrl } = photo;
  return (
    <small className={styles.credit}>
      {source ? (
        <a href={source} target="_blank" rel="noreferrer">
          {author}
        </a>
      ) : (
        author
      )}
      {license && (
        <>
          {' · '}
          <a href={licenseUrl} target="_blank" rel="noreferrer">
            {license}
          </a>
        </>
      )}
    </small>
  );
}

/**
 * 장소 사진을 옆으로 넘겨 본다. 손가락으로 밀거나 화살표를 누른다.
 *
 * @param {{
 *   name: string, photos?: import('../../data/placePhotos.js').PlacePhoto[], className?: string,
 *   title?: React.ReactNode, children?: React.ReactNode, fallback?: React.ReactNode,
 * }} props
 *   title, children: 사진 아래쪽 어두운 부분에 올릴 이름과 설명
 *   fallback: 보여줄 사진이 없을 때 대신 쓸 내용
 */
export default function PlacePhotos({ name, photos = [], className = '', title, children, fallback = null }) {
  const trackRef = useRef(null);
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState(() => new Set());

  // 오프라인에서 저장하지 않은 사진은 빈 칸 대신 숨긴다.
  const shown = photos.filter((photo) => !failed.has(photo.file));
  if (shown.length === 0) return fallback;

  const current = Math.min(index, shown.length - 1);

  const handleScroll = () => {
    const { scrollLeft, clientWidth } = trackRef.current;
    if (clientWidth > 0) setIndex(Math.round(scrollLeft / clientWidth));
  };

  const move = (step) => {
    const track = trackRef.current;
    track.scrollTo({ left: (current + step) * track.clientWidth });
  };

  return (
    <section className={`${styles.photos} ${className}`} aria-label={`${name} 사진`}>
      <ul ref={trackRef} className={styles.track} onScroll={handleScroll}>
        {shown.map((photo) => (
          <li key={photo.file} className={styles.slide}>
            <img
              className={styles.image}
              src={photoUrl(photo)}
              alt={photo.caption}
              width="960"
              height="640"
              loading="lazy"
              decoding="async"
              onError={() => setFailed((files) => new Set(files).add(photo.file))}
            />
          </li>
        ))}
      </ul>
      <div className={styles.shade}>
        <div className={styles.heading}>
          {title}
          <PhotoCredit photo={shown[current]} />
        </div>
        {children}
      </div>
      {shown.length > 1 && (
        <>
          <button
            type="button"
            className={`${styles.arrow} ${styles.previous}`}
            onClick={() => move(-1)}
            disabled={current === 0}
            aria-label="이전 사진"
          >
            <Icon name="back" size={20} weight={2.4} />
          </button>
          <button
            type="button"
            className={`${styles.arrow} ${styles.next}`}
            onClick={() => move(1)}
            disabled={current === shown.length - 1}
            aria-label="다음 사진"
          >
            <Icon name="forward" size={20} weight={2.4} />
          </button>
          <p className={styles.count} aria-live="polite">
            {current + 1} / {shown.length}
          </p>
        </>
      )}
    </section>
  );
}
