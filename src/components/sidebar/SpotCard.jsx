import { useTrips } from '../../context/TripContext.jsx';
import { useMapControl } from '../../context/MapContext.jsx';
import { dayColor } from '../../amap/markerContent.js';
import { hasCoords } from '../../data/models.js';
import { usePhotoUrls } from '../../data/usePhotoUrls.js';
import { deletePhotos } from '../../data/photoStore.js';
import { formatShortDate } from '../../utils/date.js';
import Button from '../ui/Button.jsx';
import styles from './SpotCard.module.css';

const MAX_THUMBS = 4;

export default function SpotCard({ trip, day, spot, seq, isFirst, isLast, onEdit }) {
  const { dispatch } = useTrips();
  const { focusSpot, activeSpotId } = useMapControl();

  const photoUrls = usePhotoUrls(spot.photos);
  const mapped = hasCoords(spot);
  const thumbs = spot.photos.slice(0, MAX_THUMBS);
  const extra = spot.photos.length - thumbs.length;

  const move = (direction) =>
    dispatch({ type: 'MOVE_SPOT', tripId: trip.id, dayId: day.id, spotId: spot.id, direction });

  const handleDelete = async () => {
    if (!window.confirm(`"${spot.name || '이름 없는 장소'}"을(를) 삭제할까요?`)) return;
    await deletePhotos(spot.photos);
    dispatch({ type: 'DELETE_SPOT', tripId: trip.id, dayId: day.id, spotId: spot.id });
  };

  return (
    <div className={`${styles.card} ${activeSpotId === spot.id ? styles.active : ''}`}>
      <span
        className={`${styles.seq} ${mapped ? '' : styles.noCoords}`}
        style={mapped ? { background: dayColor(day.dayIndex) } : undefined}
      >
        {mapped ? seq : '·'}
      </span>

      <div className={styles.main}>
        <div className={styles.titleRow}>
          <button
            type="button"
            className={`${styles.name} ${mapped ? '' : styles.nameStatic}`}
            onClick={() => mapped && focusSpot(spot.id)}
            title={mapped ? '지도에서 보기' : '좌표가 없어 지도에 표시할 수 없습니다'}
          >
            {spot.name || '이름 없는 장소'}
          </button>
        </div>

        {spot.address && <p className={styles.address}>{spot.address}</p>}

        <p className={styles.meta}>
          {spot.visitedDate && <span>{formatShortDate(spot.visitedDate)}</span>}
          {!mapped && <span className={styles.warn}> 위치 미지정</span>}
        </p>

        {spot.notes && <p className={styles.notes}>{spot.notes}</p>}

        {thumbs.length > 0 && (
          <div className={styles.thumbs}>
            {thumbs.map((photo) => (
              <img
                key={photo.id}
                className={styles.thumb}
                src={photoUrls[photo.id]}
                alt=""
                loading="lazy"
              />
            ))}
            {extra > 0 && <span className={styles.more}>+{extra}</span>}
          </div>
        )}
      </div>

      <div className={styles.side}>
        <Button
          size="icon"
          variant="ghost"
          onClick={() => move(-1)}
          // Only the very first spot of the whole trip has nowhere to go up.
          disabled={isFirst && day.dayIndex === 0}
          title="위로"
        >
          ↑
        </Button>
        <Button
          size="icon"
          variant="ghost"
          onClick={() => move(1)}
          disabled={isLast && day.dayIndex === trip.days.length - 1}
          title="아래로"
        >
          ↓
        </Button>
        <Button size="textIcon" variant="ghost" onClick={onEdit} title="수정">
          수정
        </Button>
        <Button size="icon" variant="danger" onClick={handleDelete} title="삭제">
          ✕
        </Button>
      </div>
    </div>
  );
}
