import { useTrips } from '../../context/TripContext.jsx';
import { deletePhoto } from '../../data/photoStore.js';
import { usePhotoUpload } from '../../data/usePhotoUpload.js';
import { usePhotoUrls } from '../../data/usePhotoUrls.js';
import Icon from '../ui/Icon.jsx';
import styles from './RecordEditor.module.css';

/** 장소의 사진을 바로 넣고 지운다. */
export default function PhotoStrip({ target, spot }) {
  const { dispatch } = useTrips();
  const urls = usePhotoUrls(spot.photos);
  const { busy, error, handleFiles } = usePhotoUpload((photos) =>
    dispatch({ type: 'ADD_PHOTOS', ...target, photos }),
  );

  const remove = async (photo) => {
    if (!window.confirm('이 사진을 지울까요?')) return;
    dispatch({ type: 'DELETE_PHOTO', ...target, photoId: photo.id });
    if (photo.kind === 'blob') await deletePhoto(photo.value);
  };

  return (
    <>
      <ul className={styles.photos}>
        {spot.photos.map((photo, i) => (
          <li key={photo.id} className={styles.photo}>
            {urls[photo.id] && <img src={urls[photo.id]} alt={`${spot.name} 사진 ${i + 1}`} />}
            <button
              type="button"
              className={styles.remove}
              onClick={() => remove(photo)}
              aria-label={`사진 ${i + 1} 지우기`}
            >
              <span>
                <Icon name="close" size={12} weight={3} />
              </span>
            </button>
          </li>
        ))}
        <li className={styles.add}>
          <label>
            <Icon name="camera" size={26} weight={1.9} />
            {busy ? '저장 중' : '사진 추가'}
            <input type="file" accept="image/*" multiple onChange={handleFiles} disabled={busy} />
          </label>
        </li>
      </ul>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </>
  );
}
