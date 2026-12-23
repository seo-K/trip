import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useTrips } from '../../context/TripContext.jsx';
import { useMapControl } from '../../context/MapContext.jsx';
import { hasCoords } from '../../data/models.js';
import { matchKnownPlace } from '../../data/placeSearch.js';
import { placeInfoOf } from '../../data/tripPlaces.js';
import { usePhotoUrls } from '../../data/usePhotoUrls.js';
import { deletePhotos } from '../../data/photoStore.js';
import Button from '../ui/Button.jsx';
import PlaceInfo from '../ui/PlaceInfo.jsx';
import Stop from '../ui/Stop.jsx';
import styles from './SpotCard.module.css';

const MAX_THUMBS = 4;

export default function SpotCard({
  trip,
  day,
  spot,
  seq,
  index,
  isFirst,
  isLast,
  isFirstDay,
  isLastDay,
  onEdit,
}) {
  const { dispatch, dispatchWithUndo } = useTrips();
  const { activeSpotId, toggleSpot } = useMapControl();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: spot.id,
    data: { dayId: day.id, index },
  });

  const photoUrls = usePhotoUrls(spot.photos);
  const mapped = hasCoords(spot);
  const suggestion = mapped ? null : matchKnownPlace(spot.name, trip.cityId);
  const place = placeInfoOf(spot);
  const name = spot.name || '이름 없는 장소';
  const thumbs = spot.photos.slice(0, MAX_THUMBS);
  const extra = spot.photos.length - thumbs.length;

  /**
   * ↑↓ 이동. 날 안에서 끝에 닿으면 옆 날로 넘어간다.
   * 경계 판정은 **배열 위치**로만 한다 — 예전엔 저장된 dayIndex 값을 날 개수와
   * 비교해서, 값이 어긋난 데이터에서 마지막 날 버튼이 잘못 잠겼다.
   */
  const move = (direction) => {
    const atEdge = direction < 0 ? isFirst : isLast;
    const target = atEdge
      ? trip.days[trip.days.findIndex((d) => d.id === day.id) + direction]
      : day;
    if (!target) return;

    // 아래로 가면 다음 날 맨 위, 위로 가면 이전 날 맨 아래에 붙는다.
    const edgeIndex = direction > 0 ? 0 : target.spots.length;
    dispatch({
      type: 'REORDER_SPOT',
      tripId: trip.id,
      fromDayId: day.id,
      fromIndex: index,
      toDayId: target.id,
      toIndex: atEdge ? edgeIndex : index + direction,
    });
  };

  const applySuggestion = () =>
    dispatch({
      type: 'UPDATE_SPOT',
      tripId: trip.id,
      dayId: day.id,
      spotId: spot.id,
      patch: { ...suggestion, name: spot.name },
    });

  const handleDelete = async () => {
    const action = { type: 'DELETE_SPOT', tripId: trip.id, dayId: day.id, spotId: spot.id };
    // 사진은 지우면 되돌릴 수 없으므로 먼저 묻는다.
    if (spot.photos.length > 0) {
      if (!window.confirm(`"${name}"을(를) 삭제할까요?\n사진도 함께 삭제됩니다.`)) return;
      await deletePhotos(spot.photos);
      dispatch(action);
      return;
    }
    dispatchWithUndo(action, `일정에서 ${name} 빼기 완료`);
  };

  return (
    <Stop
      innerRef={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={isDragging ? styles.dragging : ''}
      number={mapped ? seq : '·'}
      name={name}
      nameLocal={spot.nameLocal}
      dayIndex={day.dayIndex}
      filled={mapped}
      muted={!mapped}
      active={activeSpotId === spot.id}
      onToggle={() => toggleSpot(spot.id)}
      renderHandle={(badge) => (
        // 카드 전체가 아니라 번호만 드래그된다 — 카드 전체를 잡으면
        // 모바일에서 사이드바 스크롤과 충돌한다.
        <button
          type="button"
          className={styles.dragHandle}
          {...attributes}
          {...listeners}
          aria-label={`${name} 순서 바꾸기`}
          title="끌어서 순서 바꾸기"
        >
          {badge}
        </button>
      )}
      summary={
        <>
          {spot.notes && <span className={styles.notes}>{spot.notes}</span>}
          {!mapped && <span className={styles.warn}>위치를 지정하면 지도에 표시됩니다</span>}
        </>
      }
      tools={
        // 여행 전체의 첫 장소만 ↑가, 마지막 장소만 ↓가 막힌다.
        <>
          <Button size="icon" variant="ghost" onClick={() => move(-1)} disabled={isFirst && isFirstDay} aria-label={`${name} 위로`}>
            ↑
          </Button>
          <Button size="icon" variant="ghost" onClick={() => move(1)} disabled={isLast && isLastDay} aria-label={`${name} 아래로`}>
            ↓
          </Button>
        </>
      }
      extra={
        (suggestion || thumbs.length > 0) && (
          <>
            {suggestion && (
              <Button size="sm" onClick={applySuggestion}>
                {suggestion.nameLocal} 위치로 지정
              </Button>
            )}
            {thumbs.length > 0 && (
              <div className={styles.thumbs}>
                {thumbs.map((photo) => (
                  <img key={photo.id} className={styles.thumb} src={photoUrls[photo.id]} alt="" loading="lazy" />
                ))}
                {extra > 0 && <span className={styles.more}>+{extra}</span>}
              </div>
            )}
          </>
        )
      }
    >
      <PlaceInfo spot={spot} description={place?.description} metro={place?.metro} notes={spot.notes}>
        <Button onClick={onEdit}>수정</Button>
        <Button variant="danger" onClick={handleDelete}>
          일정에서 빼기
        </Button>
      </PlaceInfo>
    </Stop>
  );
}
