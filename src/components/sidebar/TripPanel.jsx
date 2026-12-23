import { lazy, Suspense, useState } from 'react';
import { useTrips } from '../../context/TripContext.jsx';
import { usePlanner } from '../../context/PlannerContext.jsx';
import { countSpots } from '../../data/tripPlaces.js';
import Panel from '../layout/Panel.jsx';
import Button from '../ui/Button.jsx';
import NewTripModal from '../trip/NewTripModal.jsx';
import TripHeader from './TripHeader.jsx';
import DayList from './DayList.jsx';
import styles from './TripPanel.module.css';

const BookingModal = lazy(() => import('../booking/BookingModal.jsx'));

export default function TripPanel() {
  const { activeTrip, dismissUndo } = useTrips();
  const { openCourseList } = usePlanner();
  const [openModal, setOpenModal] = useState(null);
  const openForm = () => setOpenModal('trip');
  const openBooking = () => {
    // 방금 넣은 뒤 이어서 열면 알림이 창을 가린다.
    dismissUndo();
    setOpenModal('booking');
  };
  const closeModal = () => setOpenModal(null);

  return (
    <Panel>
      <TripHeader onCreate={openForm} onBooking={openBooking} />

      {countSpots(activeTrip) === 0 && (
        <section className={styles.start}>
          <h2 className={styles.startTitle}>일정을 어떻게 시작할까요?</h2>
          <p className={styles.startText}>
            추천 코스를 담아 고치거나,{' '}
            {activeTrip ? '아래 날짜에 장소를 하나씩 추가합니다.' : '도시와 기간을 정해 직접 짭니다.'}
          </p>
          <div className={styles.startActions}>
            <Button variant="primary" onClick={openCourseList}>
              추천 코스 고르기
            </Button>
            {!activeTrip && <Button onClick={openForm}>직접 짜기</Button>}
            <Button onClick={openBooking}>예약 사진으로 채우기</Button>
          </div>
        </section>
      )}

      {activeTrip && <DayList trip={activeTrip} />}
      {openModal === 'trip' && <NewTripModal onClose={closeModal} onBooking={openBooking} />}
      {openModal === 'booking' && (
        <Suspense fallback={null}>
          <BookingModal onClose={closeModal} />
        </Suspense>
      )}
    </Panel>
  );
}
