import { useEffect, useRef } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useTrips } from '../../context/TripContext.jsx';
import { useMapControl } from '../../context/MapContext.jsx';
import { hasCoords } from '../../data/models.js';
import { matchKnownPlace } from '../../data/placeSearch.js';
import Button from '../ui/Button.jsx';
import Icon from '../ui/Icon.jsx';
import { useSpotRemoval } from './useSpotRemoval.js';
import styles from './SpotCard.module.css';

/** 편집할 때의 장소 한 줄. 왼쪽은 빼기, 이름은 수정, 오른쪽 손잡이는 순서 바꾸기. */
export default function SpotCard({ trip, day, spot, index, onEdit }) {
  const { dispatch } = useTrips();
  const remove = useSpotRemoval();
  const { activeSpotId } = useMapControl();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: spot.id,
  });
  const itemRef = useRef(null);

  const mapped = hasCoords(spot);
  const active = activeSpotId === spot.id;
  const suggestion = mapped ? null : matchKnownPlace(spot.name, trip.cityId);
  const name = spot.name || '이름 없는 장소';

  // 지도에서 핀을 누르면 목록의 같은 장소가 보이게 한다.
  useEffect(() => {
    if (active) itemRef.current?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const applySuggestion = () =>
    dispatch({
      type: 'UPDATE_SPOT',
      tripId: trip.id,
      dayId: day.id,
      spotId: spot.id,
      patch: { ...suggestion, name: spot.name },
    });

  const handleDelete = () =>
    remove({
      name,
      spots: [spot],
      action: { type: 'DELETE_SPOT', tripId: trip.id, dayId: day.id, spotId: spot.id },
    });

  return (
    <li
      ref={(node) => {
        itemRef.current = node;
        setNodeRef(node);
      }}
      className={[styles.row, active && styles.active, isDragging && styles.dragging]
        .filter(Boolean)
        .join(' ')}
      style={{ transform: CSS.Translate.toString(transform), transition }}
    >
      <button type="button" className={styles.remove} onClick={handleDelete} aria-label={`${name} 빼기`}>
        <span className={styles.removeIcon}>
          <Icon name="minus" size={16} weight={3} />
        </span>
      </button>
      <div className={styles.text}>
        <button type="button" className={styles.name} onClick={onEdit} title="장소 수정">
          <span className={styles.number}>{index + 1}</span>
          <span>
            {name}
            {!mapped && <span className={styles.warn}>위치를 지정하면 지도에 나옵니다</span>}
          </span>
        </button>
        {suggestion && (
          <Button size="sm" onClick={applySuggestion}>
            {suggestion.nameLocal} 위치로 지정
          </Button>
        )}
      </div>
      {/* 손잡이만 끌린다. 줄 전체를 잡으면 폰에서 스크롤과 충돌한다. */}
      <button
        type="button"
        className={styles.handle}
        {...attributes}
        {...listeners}
        aria-label={`${name} 순서 바꾸기`}
        title="끌어서 순서 바꾸기"
      >
        <Icon name="handle" />
      </button>
    </li>
  );
}
