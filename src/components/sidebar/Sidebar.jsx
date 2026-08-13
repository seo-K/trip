import { useTrips } from '../../context/TripContext.jsx';
import TripHeader from './TripHeader.jsx';
import DayList from './DayList.jsx';
import Button from '../ui/Button.jsx';
import styles from './Sidebar.module.css';

export default function Sidebar() {
  const { trips, activeTrip, dispatch } = useTrips();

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
              날짜별로 방문한 장소와 메모, 사진을 기록하면 오른쪽 지도에 경로가 그려집니다.
            </p>
            <Button variant="primary" onClick={() => dispatch({ type: 'ADD_TRIP' })}>
              새 여행 만들기
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
