import { flightNoteOf } from '../../booking/flightNote.js';
import { usePlanner } from '../../context/PlannerContext.jsx';
import { useMapControl } from '../../context/MapContext.jsx';
import { formatDistance } from '../../data/geo.js';
import { lodgingOn } from '../../data/lodging.js';
import { hasCoords } from '../../data/models.js';
import { dayProgress, spotBefore, tripPhase } from '../../data/progress.js';
import { visitInfo } from '../../data/visit.js';
import { dayFill, dayTone } from '../../theme/themes.js';
import ActionButton from '../ui/ActionButton.jsx';
import VisitTags from '../ui/VisitTags.jsx';
import NextStop, { LodgingStop } from './NextStop.jsx';
import styles from './DayTimeline.module.css';

function Item({ number, name, filled, traveled, skipped, isLast, onOpen, children }) {
  const classes = [styles.item, filled && styles.filled, traveled && styles.traveled, skipped && styles.skipped, isLast && styles.last];
  return (
    <li className={classes.filter(Boolean).join(' ')}>
      <button type="button" className={styles.number} onClick={onOpen} aria-label={`${name} 열기`}>
        {number}
      </button>
      <div className={styles.body}>{children}</div>
    </li>
  );
}

function Row({ name, nameLocal, side, warn, visit, onOpen }) {
  return (
    <button type="button" className={styles.row} onClick={onOpen}>
      <span className={styles.names}>
        <span className={`${styles.name} ${visit?.closure ? styles.closed : ''}`}>{name || '이름 없는 장소'}</span>
        {nameLocal && nameLocal !== name && (
          <span className={styles.local} lang="zh-CN">
            {nameLocal}
          </span>
        )}
        {warn && <span className={styles.warn}>{warn}</span>}
        {visit && <VisitTags {...visit} />}
      </span>
      {side && <span className={styles.side}>{side}</span>}
    </button>
  );
}

/** 하루 일정. 오늘이면 다음 장소를 크게 보여준다. */
export default function DayTimeline({ trip, day, onShow }) {
  const { today, setEditing } = usePlanner();
  const { toggleSpot } = useMapControl();
  const { next, finished } = dayProgress(day, today);
  const lodging = lodgingOn(trip, day);
  const lodgingInPlan = day.spots.at(-1)?.name === lodging?.name;
  const showLodging = Boolean(lodging) && !lodgingInPlan && tripPhase(trip, today) === 'during';

  if (day.spots.length === 0) {
    return (
      <div className={styles.empty}>
        <p>아직 담은 장소가 없습니다.</p>
        <ActionButton look="soft" onClick={() => setEditing(true)}>
          장소 추가
        </ActionButton>
      </div>
    );
  }

  const sideText = (spot, before) => {
    if (spot.arrivedAt) return '다녀옴';
    if (spot.skipped) return '건너뜀';
    return before && hasCoords(before) && hasCoords(spot) ? formatDistance(before, spot) : '';
  };

  return (
    <ol
      className={styles.list}
      style={{ '--day-color': dayTone(day.dayIndex), '--day-fill': dayFill(day.dayIndex) }}
    >
      {day.spots.map((spot, i) => {
        const before = spotBefore(day, spot.id);
        const flight = flightNoteOf(spot);
        const isNext = spot.id === next?.id;
        const visit = visitInfo(spot, day.date, today);
        const visited = Boolean(spot.arrivedAt);
        const open = () => toggleSpot(spot.id);
        return (
          <Item
            key={spot.id}
            number={i + 1}
            name={spot.name}
            onOpen={open}
            filled={isNext || visited}
            traveled={(visited || spot.skipped) && !isNext}
            skipped={spot.skipped}
            isLast={i === day.spots.length - 1 && !showLodging}
          >
            {isNext ? (
              <>
                <VisitTags {...visit} />
                <NextStop
                  trip={trip}
                  day={day}
                  spot={spot}
                  from={before}
                  flight={flight}
                  onShow={() => onShow(spot)}
                />
              </>
            ) : (
              <>
                <Row
                  name={spot.name}
                  nameLocal={spot.nameLocal}
                  side={sideText(spot, before)}
                  warn={!hasCoords(spot) && '편집에서 위치를 지정하면 지도에 나옵니다'}
                  visit={visit}
                  onOpen={open}
                />
                {flight && <p className={styles.memo}>{flight}</p>}
              </>
            )}
          </Item>
        );
      })}

      {showLodging && (
        <Item
          number="宿"
          name={lodging.name}
          filled={finished}
          isLast
          onOpen={() => onShow(lodging, true)}
        >
          {finished ? (
            <LodgingStop
              lodging={{ id: 'lodging', ...lodging }}
              from={day.spots.findLast(({ skipped }) => !skipped)}
              onShow={() => onShow(lodging, true)}
            />
          ) : (
            <Row name={lodging.name} nameLocal={lodging.nameLocal} onOpen={() => onShow(lodging, true)} />
          )}
        </Item>
      )}
    </ol>
  );
}
