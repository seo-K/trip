import { useEffect, useRef } from 'react';
import { usePlanner } from '../../context/PlannerContext.jsx';
import { useTrips } from '../../context/TripContext.jsx';
import { hasCoords } from '../../data/models.js';
import { bearing, formatDistance } from '../../data/geo.js';
import { placeInfoOf } from '../../data/tripPlaces.js';
import { dayFill } from '../../theme/themes.js';
import ActionButton from '../ui/ActionButton.jsx';
import Icon from '../ui/Icon.jsx';
import NavigationLink from '../ui/NavigationLink.jsx';
import styles from './NextStop.module.css';

/** 중국어 이름이 길면 글자를 줄인다. */
function nameSize(name) {
  if (name.length > 10) return 22;
  if (name.length > 6) return 26;
  return name.length > 4 ? 34 : 44;
}

/**
 * 지금 갈 곳을 도로 표지판처럼 크게 보여준다. 누르면 기사에게 보여줄 화면이 열린다.
 *
 * @param {{spot: object, from?: object, flight?: string, isLodging?: boolean, onShow: () => void}} props
 */
function Plate({ spot, from, flight, isLodging, onShow }) {
  const { dayIndex } = usePlanner();
  const plateRef = useRef(null);
  const localName = spot.nameLocal || spot.name;
  const showWay = from && hasCoords(from) && hasCoords(spot);

  // 장소가 바뀌면 표지판이 화면 안에 들어오게 한다.
  useEffect(() => {
    plateRef.current?.scrollIntoView({ block: 'nearest' });
  }, [spot.id]);

  return (
    <div ref={plateRef} className={styles.next} data-next-stop>
      <button
        type="button"
        className={styles.plate}
        style={{ background: isLodging ? 'var(--color-second)' : dayFill(dayIndex) }}
        onClick={onShow}
        aria-label={[spot.name, flight, '기사에게 크게 보여주기'].filter(Boolean).join(', ')}
      >
        <span className={styles.frame}>
          <span className={styles.text}>
            <span className={styles.name}>{spot.name}</span>
            <span className={styles.local} lang="zh-CN" style={{ fontSize: nameSize(localName) }}>
              {localName}
            </span>
            {flight && <span className={styles.flight}>{flight}</span>}
            <span className={styles.sub}>
              {placeInfoOf(spot)?.metro || spot.addressLocal || spot.address}
            </span>
          </span>
          {showWay && (
            <span className={styles.way}>
              <Icon
                name="arrow"
                size={46}
                weight={2.8}
                style={{ transform: `rotate(${bearing(from, spot)}deg)` }}
              />
              {formatDistance(from, spot)}
            </span>
          )}
        </span>
      </button>
      <div className={styles.actions}>
        <NavigationLink as={ActionButton} look="second" spot={spot} from={from} />
        <ActionButton onClick={onShow}>기사에게 보여주기</ActionButton>
      </div>
    </div>
  );
}

/** 하루를 마친 뒤 돌아갈 숙소. */
export function LodgingStop({ lodging, from, onShow }) {
  return <Plate spot={lodging} from={from} isLodging onShow={onShow} />;
}

/** 다음 장소. 다녀오거나 건너뛰면 그다음 장소로 넘어간다. */
export default function NextStop({ trip, day, spot, from, flight, onShow }) {
  const { dispatchWithUndo } = useTrips();
  const target = { tripId: trip.id, dayId: day.id, spotId: spot.id };
  const rest = day.spots.slice(day.spots.findIndex(({ id }) => id === spot.id) + 1);
  const isLast = rest.every(({ skipped }) => skipped);

  const goNext = () =>
    dispatchWithUndo(
      { type: 'ARRIVE_SPOT', ...target, at: new Date().toISOString() },
      `${spot.name} 다녀옴`,
      'top',
    );
  const skip = () => dispatchWithUndo({ type: 'SKIP_SPOT', ...target }, `${spot.name} 건너뜀`, 'top');

  return (
    <>
      <Plate spot={spot} from={from} flight={flight} onShow={onShow} />
      <div className={styles.move}>
        <ActionButton className={styles.skip} onClick={skip}>
          건너뛰기
        </ActionButton>
        <ActionButton look="soft" onClick={goNext}>
          {isLast ? '오늘 일정 끝' : '다음 장소로'}
        </ActionButton>
      </div>
    </>
  );
}
