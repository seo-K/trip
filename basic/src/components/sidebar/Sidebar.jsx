import { useState } from 'react';
import { useTrips } from '../../context/TripContext.jsx';
import TripHeader from './TripHeader.jsx';
import DayList from './DayList.jsx';
import NewTripModal from '../trip/NewTripModal.jsx';
import Button from '../ui/Button.jsx';
import styles from './Sidebar.module.css';

export default function Sidebar() {
  const { trips, activeTrip } = useTrips();
  const [creating, setCreating] = useState(false);

  return (
    <div className={styles.sidebar}>
      <TripHeader />

      {activeTrip ? (
        <div className={styles.scroll}>
          <DayList trip={activeTrip} />
        </div>
      ) : (
        <div className={styles.scroll}>
          <div className={styles.empty}>
            <h2 className={styles.emptyTitle}>
              {trips.length === 0 ? '첫 여행을 만들어 보세요' : '여행을 선택해 주세요'}
            </h2>
            <p className={styles.emptyText}>
              도시와 기간을 정하면 날짜별 일정이 만들어지고, 공항이 첫날·마지막날에 자동으로
              들어갑니다.
            </p>
            <Button variant="primary" onClick={() => setCreating(true)}>
              새 여행 만들기
            </Button>
          </div>
        </div>
      )}

      {creating && <NewTripModal onClose={() => setCreating(false)} />}
    </div>
  );
}
