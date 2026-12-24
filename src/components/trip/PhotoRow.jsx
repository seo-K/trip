import { usePhotoUrls } from '../../data/usePhotoUrls.js';
import styles from './PhotoRow.module.css';

const MAX_PHOTOS = 3;

/**
 * 사진을 세 장까지 나란히 보여준다. 누르면 장소가 열린다.
 *
 * @param {{spot: object, onOpen: () => void, large?: boolean}} props large: 기록 화면의 큰 배치
 */
export default function PhotoRow({ spot, onOpen, large = false }) {
  const photos = spot.photos.slice(0, MAX_PHOTOS);
  const urls = usePhotoUrls(photos);
  const extra = spot.photos.length - photos.length;
  if (photos.length === 0) return null;

  return (
    <button
      type="button"
      className={`${styles.row} ${large ? styles.large : ''}`}
      data-count={photos.length}
      onClick={onOpen}
      aria-label={`${spot.name} 사진 ${spot.photos.length}장 보기`}
    >
      {photos.map((photo) => (
        <span key={photo.id} className={styles.cell}>
          {urls[photo.id] && <img src={urls[photo.id]} alt="" />}
        </span>
      ))}
      {extra > 0 && <span className={styles.extra}>+{extra}</span>}
    </button>
  );
}
