import { usePlanner } from '../../context/PlannerContext.jsx';
import { useMapControl } from '../../context/MapContext.jsx';
import { useTrips } from '../../context/TripContext.jsx';
import { dayTitle } from '../../data/models.js';
import { lastVisitIndex, nearestOpenDay } from '../../data/visit.js';
import ActionButton from '../ui/ActionButton.jsx';
import styles from './VisitNotice.module.css';

/** 문을 닫는 날에 넣은 장소를 옮기거나 뺀다. */
export function ClosureNotice({ trip, day, spot, closure }) {
  const { dispatchWithUndo } = useTrips();
  const { setActiveSpotId } = useMapControl();
  const { today } = usePlanner();
  const openDay = nearestOpenDay(trip, day, spot, today);

  const change = (action, message) => {
    setActiveSpotId(null);
    dispatchWithUndo({ tripId: trip.id, ...action }, message);
  };
  const move = () =>
    change(
      {
        type: 'REORDER_SPOT',
        fromDayId: day.id,
        fromIndex: day.spots.findIndex(({ id }) => id === spot.id),
        toDayId: openDay.id,
        toIndex: lastVisitIndex(openDay),
      },
      `${dayTitle(openDay)}로 옮겼습니다`,
    );
  const remove = () =>
    change({ type: 'DELETE_SPOT', dayId: day.id, spotId: spot.id }, `${spot.name} 뺐습니다`);

  return (
    <section className={styles.closure}>
      <h3>{closure.title}</h3>
      {closure.note && <p>{closure.note}</p>}
      <div className={styles.actions}>
        {openDay && (
          <ActionButton look="fill" onClick={move}>
            {dayTitle(openDay)}로 옮기기
          </ActionButton>
        )}
        <ActionButton onClick={remove}>일정에서 빼기</ActionButton>
      </div>
    </section>
  );
}

/** 미리 챙길 것. */
export function VisitNeeds({ needs }) {
  if (needs.length === 0) return null;
  return (
    <ul className={styles.needs}>
      {needs.map(({ label, note }) => (
        <li key={label}>
          <strong>{label}</strong>
          {note}
        </li>
      ))}
    </ul>
  );
}
