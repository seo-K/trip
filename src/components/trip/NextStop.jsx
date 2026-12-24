import { useEffect, useRef } from 'react';
import { usePlanner } from '../../context/PlannerContext.jsx';
import { useTrips } from '../../context/TripContext.jsx';
import { hasCoords } from '../../data/models.js';
import { bearing, formatDistance } from '../../data/geo.js';
import { placeInfoOf } from '../../data/tripPlaces.js';
import { dayFill } from '../../theme/themes.js';
import { buildNavigationUrl } from '../../utils/amapLinks.js';
import { useOnline } from '../../utils/useOnline.js';
import ActionButton from '../ui/ActionButton.jsx';
import Icon from '../ui/Icon.jsx';
import RecordEditor from './RecordEditor.jsx';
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
 * @param {{spot: object, from?: object, isLodging?: boolean, onShow: () => void, children?: React.ReactNode}} props
 */
function Plate({ spot, from, isLodging, onShow, children }) {
  const { dayIndex } = usePlanner();
  const online = useOnline();
  const plateRef = useRef(null);
  const localName = spot.nameLocal || spot.name;
  const navUrl = online ? buildNavigationUrl(spot) : null;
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
        aria-label={`${spot.name}, 기사에게 크게 보여주기`}
      >
        <span className={styles.frame}>
          <span className={styles.text}>
            <span className={styles.name}>{spot.name}</span>
            <span className={styles.local} lang="zh-CN" style={{ fontSize: nameSize(localName) }}>
              {localName}
            </span>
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
      {children ?? (
        <div className={styles.actions}>
          {navUrl && (
            <ActionButton look="second" href={navUrl}>
              택시 · 길찾기
            </ActionButton>
          )}
          <ActionButton onClick={onShow}>기사에게 보여주기</ActionButton>
        </div>
      )}
    </div>
  );
}

/** 하루를 마친 뒤 돌아갈 숙소. */
export function LodgingStop({ lodging, onShow }) {
  return <Plate spot={lodging} isLodging onShow={onShow} />;
}

/** 다음 장소. 도착하면 그 자리에서 사진과 메모를 남긴다. */
export default function NextStop({ trip, day, spot, from, staying, onShow }) {
  const { dispatch, dispatchWithUndo } = useTrips();
  const target = { tripId: trip.id, dayId: day.id, spotId: spot.id };
  const isLast = day.spots.at(-1).id === spot.id;

  const arrive = () =>
    dispatchWithUndo(
      { type: 'ARRIVE_SPOT', ...target, at: new Date().toISOString(), staying: true },
      `${spot.name} 도착`,
      'top',
    );

  if (staying) {
    return (
      <Plate spot={spot} onShow={onShow}>
        <RecordEditor target={target} spot={spot} />
        <ActionButton
          look="second"
          className={styles.main}
          onClick={() => dispatch({ type: 'LEAVE_SPOT', tripId: trip.id })}
        >
          {isLast ? '오늘 일정 끝' : '다음 장소로'}
        </ActionButton>
      </Plate>
    );
  }

  return (
    <>
      <Plate spot={spot} from={from} onShow={onShow} />
      <ActionButton look="soft" className={styles.arrive} onClick={arrive}>
        도착
      </ActionButton>
    </>
  );
}
