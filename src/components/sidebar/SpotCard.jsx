import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useTrips } from '../../context/TripContext.jsx';
import { useMapControl } from '../../context/MapContext.jsx';
import { dayColor } from '../../amap/markerContent.js';
import { hasCoords } from '../../data/models.js';
import { usePhotoUrls } from '../../data/usePhotoUrls.js';
import { deletePhotos } from '../../data/photoStore.js';
import { formatShortDate } from '../../utils/date.js';
import { buildNavigationUrl, buildLocalText, hasLocalInfo } from '../../utils/amapLinks.js';
import Button from '../ui/Button.jsx';
import CopyButton from '../ui/CopyButton.jsx';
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
  const { dispatch } = useTrips();
  const { focusSpot, activeSpotId } = useMapControl();

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: spot.id, data: { dayId: day.id, index } });

  const photoUrls = usePhotoUrls(spot.photos);
  const mapped = hasCoords(spot);
  const navUrl = buildNavigationUrl(spot);
  const localText = buildLocalText(spot);
  const showLocalRow = hasLocalInfo(spot) || Boolean(navUrl);
  const thumbs = spot.photos.slice(0, MAX_THUMBS);
  const extra = spot.photos.length - thumbs.length;

  const days = trip.days;

  /**
   * ↑↓ 이동. 날 안에서 끝에 닿으면 옆 날로 넘어간다.
   * 경계 판정은 **배열 위치**로만 한다 — 예전엔 저장된 dayIndex 값을 날 개수와
   * 비교해서, 값이 어긋난 데이터에서 마지막 날 버튼이 잘못 잠겼다.
   */
  const move = (direction) => {
    const dayPos = days.findIndex((d) => d.id === day.id);
    const atEdge = direction < 0 ? index === 0 : index === day.spots.length - 1;

    if (!atEdge) {
      dispatch({
        type: 'REORDER_SPOT',
        tripId: trip.id,
        fromDayId: day.id,
        fromIndex: index,
        toDayId: day.id,
        toIndex: index + direction,
      });
      return;
    }

    const targetPos = dayPos + direction;
    if (targetPos < 0 || targetPos >= days.length) return;
    const target = days[targetPos];
    dispatch({
      type: 'REORDER_SPOT',
      tripId: trip.id,
      fromDayId: day.id,
      fromIndex: index,
      toDayId: target.id,
      // 아래로 가면 다음 날 맨 위, 위로 가면 이전 날 맨 아래에 붙는다.
      toIndex: direction > 0 ? 0 : target.spots.length,
    });
  };

  const handleDelete = async () => {
    if (!window.confirm(`"${spot.name || '이름 없는 장소'}"을(를) 삭제할까요?`)) return;
    await deletePhotos(spot.photos);
    dispatch({ type: 'DELETE_SPOT', tripId: trip.id, dayId: day.id, spotId: spot.id });
  };

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={[
        styles.card,
        activeSpotId === spot.id ? styles.active : '',
        isDragging ? styles.dragging : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* 카드 전체가 아니라 이 손잡이만 드래그된다 — 카드 전체를 잡으면
          모바일에서 사이드바 스크롤과 충돌한다. */}
      <button
        type="button"
        className={styles.dragHandle}
        {...attributes}
        {...listeners}
        aria-label={`${spot.name || '장소'} 순서 바꾸기`}
        title="끌어서 순서 바꾸기"
      >
        <span
          className={`${styles.seq} ${mapped ? '' : styles.noCoords}`}
          style={mapped ? { background: dayColor(day.dayIndex) } : undefined}
        >
          {mapped ? seq : '·'}
        </span>
      </button>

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

        {/* 중국어 지명은 기사에게 보여주는 용도라 선택·확대가 쉬워야 한다. */}
        {spot.nameLocal && (
          <p className={styles.nameLocal} lang="zh">
            {spot.nameLocal}
          </p>
        )}

        {spot.address && <p className={styles.address}>{spot.address}</p>}

        <p className={styles.meta}>
          {spot.visitedDate && <span>{formatShortDate(spot.visitedDate)}</span>}
          {!mapped && <span className={styles.warn}> 위치 미지정</span>}
        </p>

        {spot.notes && <p className={styles.notes}>{spot.notes}</p>}

        {showLocalRow && (
          <div className={styles.localActions}>
            {localText && <CopyButton text={localText} label="중국어 복사" />}
            {navUrl && (
              // 고덕 앱이 목적지가 설정된 길찾기 화면으로 열린다. 「打车」는
              // 앱 안에서 눌러야 한다 — 택시 호출 딥링크는 공개된 게 없다.
              <a
                className={styles.taxiLink}
                href={navUrl}
                target="_blank"
                rel="noreferrer"
                title="고덕 지도에서 목적지로 길찾기 (앱에서 打车 선택)"
              >
                택시 · 길찾기
              </a>
            )}
          </div>
        )}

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
        {/* 여행 전체의 첫 장소만 ↑가, 마지막 장소만 ↓가 막힌다.
            날 위치는 배열 기준으로 넘겨받는다 (dayIndex 값을 쓰지 않는다). */}
        <Button
          size="icon"
          variant="ghost"
          onClick={() => move(-1)}
          disabled={isFirst && isFirstDay}
          title="위로"
        >
          ↑
        </Button>
        <Button
          size="icon"
          variant="ghost"
          onClick={() => move(1)}
          disabled={isLast && isLastDay}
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
