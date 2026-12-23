import { useState } from 'react';
import { useTrips } from '../../context/TripContext.jsx';
import { usePlanner } from '../../context/PlannerContext.jsx';
import { useBookingReader } from '../../booking/useBookingReader.js';
import Modal from '../ui/Modal.jsx';
import BookingUpload from './BookingUpload.jsx';
import BookingForm from './BookingForm.jsx';

const EMPTY = { booking: { cityId: null, flights: [], lodging: null }, text: '' };

/** 예약 캡처를 읽어 항공편과 숙소를 채운다. 사용자가 확인하고 고친 다음 일정에 넣는다. */
export default function BookingModal({ onClose }) {
  const { activeTrip, dispatchWithUndo } = useTrips();
  const { openTrip } = usePlanner();
  const reader = useBookingReader();
  const [result, setResult] = useState(null);

  const handleFiles = async (files) => {
    const next = await reader.read(files);
    if (next) setResult(next);
  };

  const handleSave = (action) => {
    dispatchWithUndo({ type: 'APPLY_BOOKING', ...action }, '예약 내용을 일정에 넣었습니다.');
    openTrip();
    onClose();
  };

  return (
    <Modal
      title={result ? '예약 내용 확인' : '예약 사진으로 채우기'}
      subtitle={
        result
          ? '잘못 읽은 글자가 있을 수 있습니다. 예약과 비교해 고친 다음 넣어 주세요.'
          : '항공권과 숙소 예약 화면을 캡처해 올리면 날짜, 편명, 숙소 이름을 찾아 줍니다.'
      }
      onClose={onClose}
    >
      {result ? (
        <BookingForm
          result={result}
          activeTrip={activeTrip}
          onSave={handleSave}
          onRetry={() => setResult(null)}
        />
      ) : (
        <BookingUpload reader={reader} onFiles={handleFiles} onManual={() => setResult(EMPTY)} />
      )}
    </Modal>
  );
}
