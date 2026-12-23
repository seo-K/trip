import { useTrips } from '../../context/TripContext.jsx';
import { usePlanner } from '../../context/PlannerContext.jsx';
import Modal from '../ui/Modal.jsx';
import BookingForm from './BookingForm.jsx';

/** 예약 캡처를 읽어 항공편과 숙소를 채운다. 사용자가 확인하고 고친 다음 일정에 넣는다. */
export default function BookingModal({ onClose }) {
  const { activeTrip, dispatchWithUndo } = useTrips();
  const { openTrip } = usePlanner();

  const handleSave = (action) => {
    dispatchWithUndo({ type: 'APPLY_BOOKING', ...action }, '예약 내용을 일정에 넣었습니다.');
    openTrip();
    onClose();
  };

  return (
    <Modal
      title="예약 사진으로 채우기"
      subtitle="항공편과 숙소를 따로 올릴 수 있습니다. 하나만 먼저 넣고 나머지는 나중에 추가해도 됩니다."
      onClose={onClose}
    >
      <BookingForm activeTrip={activeTrip} onSave={handleSave} />
    </Modal>
  );
}
