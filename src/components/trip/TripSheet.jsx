import { useState } from 'react';
import { useTrips } from '../../context/TripContext.jsx';
import { tripEndDate } from '../../data/models.js';
import { formatTripDates } from '../../utils/date.js';
import ActionButton from '../ui/ActionButton.jsx';
import Icon from '../ui/Icon.jsx';
import Sheet from '../ui/Sheet.jsx';
import SheetHeader from '../ui/SheetHeader.jsx';
import PrepSection from './PrepSection.jsx';
import styles from './TripSheet.module.css';

/** 여행 이름과 시작일 고치기. 시작일을 바꾸면 모든 날이 함께 밀린다. */
function TripForm({ trip, onDone }) {
  const { dispatch } = useTrips();

  const handleSubmit = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = form.get('name').trim();
    const startDate = form.get('startDate') || null;
    if (name !== trip.name) dispatch({ type: 'RENAME_TRIP', tripId: trip.id, name });
    if (startDate !== trip.startDate) {
      dispatch({ type: 'SET_TRIP_START_DATE', tripId: trip.id, startDate });
    }
    onDone();
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <label>
        여행 이름
        <input name="name" defaultValue={trip.name} required />
      </label>
      <label>
        시작일
        <input name="startDate" type="date" defaultValue={trip.startDate ?? ''} />
      </label>
      <ActionButton look="fill" type="submit">
        완료
      </ActionButton>
    </form>
  );
}

function ManageRow({ icon, name, side, onClick }) {
  return (
    <li>
      <button type="button" className={styles.row} onClick={onClick}>
        <Icon name={icon} size={22} />
        <span className={styles.name}>{name}</span>
        {side && <span className={styles.side}>{side}</span>}
        <Icon name="forward" size={18} weight={2.2} />
      </button>
    </li>
  );
}

/**
 * 여행 하나의 정보, 출발 준비, 일정 관리.
 *
 * @param {{trip: object, prep: ReturnType<typeof import('../../prep/usePrep.js').usePrep>, onPrep: (item: object) => void, onShare: () => void, onTrips: () => void, onCreate: () => void, onDelete: () => void, onClose: () => void}} props
 */
export default function TripSheet({ trip, prep, onPrep, onShare, onTrips, onCreate, onDelete, onClose }) {
  const { trips } = useTrips();
  const [editing, setEditing] = useState(false);
  const name = trip.name || '이름 없는 여행';

  return (
    <Sheet label={name} onClose={onClose}>
      <SheetHeader title={name} onClose={onClose} />
      {editing ? (
        <TripForm trip={trip} onDone={() => setEditing(false)} />
      ) : (
        <button
          type="button"
          className={styles.dates}
          onClick={() => setEditing(true)}
          title="이름과 날짜 고치기"
        >
          {formatTripDates(trip.startDate, tripEndDate(trip))}
          <Icon name="edit" size={17} weight={2.2} />
        </button>
      )}

      <PrepSection todos={prep.todos} dones={prep.dones} onOpen={onPrep} />

      <section className={styles.manage}>
        <h3>일정 관리</h3>
        <ul>
          <ManageRow icon="share" name="일정 공유" onClick={onShare} />
          {trips.length > 1 && (
            <ManageRow icon="swap" name="다른 여행 보기" side={`${trips.length - 1}개`} onClick={onTrips} />
          )}
          <ManageRow icon="plus" name="새 여행 만들기" onClick={onCreate} />
        </ul>
        <button type="button" className={styles.delete} onClick={onDelete}>
          여행 삭제
        </button>
      </section>
    </Sheet>
  );
}
