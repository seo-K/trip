import { useState } from 'react';
import Icon from '../ui/Icon.jsx';
import Sheet from '../ui/Sheet.jsx';
import ArrivalCard from './ArrivalCard.jsx';
import ProfileForm from './ProfileForm.jsx';
import styles from './ArrivalSheet.module.css';

/**
 * 입국신고서에 적을 내용을 보고 복사하는 창.
 *
 * @param {{trip: object, arrival: ReturnType<typeof import('../../arrival/useArrivalProfile.js').useArrivalProfile>, onBooking: () => void, onClose: () => void}} props
 */
export default function ArrivalSheet({ trip, arrival, onBooking, onClose }) {
  const [focusId, setFocusId] = useState(null); // 고치는 중이면 처음 보여줄 칸
  const editing = focusId !== null;
  const title = editing ? '내 정보' : '입국신고서';
  const showCard = () => setFocusId(null);

  return (
    <Sheet label={title} onClose={onClose} tall>
      <header className={styles.header}>
        <h2>{title}</h2>
        <button
          type="button"
          className={styles.close}
          onClick={editing ? showCard : onClose}
          aria-label="닫기"
        >
          <Icon name="close" size={24} weight={2.2} />
        </button>
      </header>
      {editing ? (
        <ProfileForm arrival={arrival} focusId={focusId} onDone={showCard} />
      ) : (
        <ArrivalCard trip={trip} profile={arrival.profile} onEdit={setFocusId} onBooking={onBooking} />
      )}
    </Sheet>
  );
}
