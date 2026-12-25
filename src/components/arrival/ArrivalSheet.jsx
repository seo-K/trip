import { useState } from 'react';
import Sheet from '../ui/Sheet.jsx';
import SheetHeader from '../ui/SheetHeader.jsx';
import ArrivalCard from './ArrivalCard.jsx';
import ProfileForm from './ProfileForm.jsx';

/**
 * 입국신고서에 적을 내용을 보고 복사하는 창.
 *
 * @param {{trip: object, arrival: ReturnType<typeof import('../../arrival/useArrivalProfile.js').useArrivalProfile>, startEditing?: boolean, onBooking: () => void, onClose: () => void}} props
 */
export default function ArrivalSheet({ trip, arrival, startEditing = false, onBooking, onClose }) {
  const [focusId, setFocusId] = useState(startEditing ? '' : null); // 고치는 중이면 처음 보여줄 칸
  const editing = focusId !== null;
  const title = editing ? '내 정보' : '입국신고서';
  const showCard = () => setFocusId(null);

  return (
    <Sheet label={title} onClose={onClose} tall>
      <SheetHeader title={title} onBack={editing ? showCard : undefined} onClose={editing ? undefined : onClose} />
      {editing ? (
        <ProfileForm arrival={arrival} focusId={focusId} onDone={showCard} />
      ) : (
        <ArrivalCard trip={trip} profile={arrival.profile} onEdit={setFocusId} onBooking={onBooking} />
      )}
    </Sheet>
  );
}
