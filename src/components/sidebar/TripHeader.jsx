import { useTrips } from '../../context/TripContext.jsx';
import { useSettings } from '../../context/SettingsContext.jsx';
import { collectPhotos, deletePhotos } from '../../data/photoStore.js';
import { tripEndDate } from '../../data/models.js';
import { countSpots } from '../../data/tripPlaces.js';
import { formatShortDate } from '../../utils/date.js';
import Button from '../ui/Button.jsx';
import styles from './TripHeader.module.css';

export default function TripHeader({ onCreate }) {
  const { trips, activeTrip, activeTripId, dispatch } = useTrips();
  const { openSettings } = useSettings();

  const handleDelete = async () => {
    const ok = window.confirm(
      `"${activeTrip.name}" 여행을 삭제할까요?\n포함된 모든 일정과 사진이 함께 삭제됩니다.`,
    );
    if (!ok) return;
    // Drop the photo blobs too, or IndexedDB keeps orphans forever.
    await deletePhotos(collectPhotos(activeTrip));
    dispatch({ type: 'DELETE_TRIP', tripId: activeTrip.id });
  };

  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        {trips.length > 1 && (
          <select
            className={styles.select}
            value={activeTripId ?? ''}
            onChange={(e) => dispatch({ type: 'SET_ACTIVE_TRIP', tripId: e.target.value })}
            aria-label="여행 선택"
          >
            {trips.map((trip) => (
              <option key={trip.id} value={trip.id}>
                {trip.name}
              </option>
            ))}
          </select>
        )}
        <Button size="sm" onClick={onCreate}>
          + 새 여행
        </Button>
        <Button size="sm" variant="ghost" className={styles.settings} onClick={openSettings}>
          지도 설정
        </Button>
      </div>

      {activeTrip && (
        <>
          <div className={styles.nameRow}>
            <input
              className={styles.nameInput}
              value={activeTrip.name}
              onChange={(e) =>
                dispatch({ type: 'RENAME_TRIP', tripId: activeTrip.id, name: e.target.value })
              }
              placeholder="여행 이름"
              aria-label="여행 이름"
            />
            <Button size="sm" variant="danger" onClick={handleDelete}>
              여행 삭제
            </Button>
          </div>

          {/* 여행 시작일이 모든 Day 날짜의 기준. 여기를 바꾸면 전체가 밀린다. */}
          <div className={styles.dateRow}>
            <label htmlFor="trip-start-date">시작일</label>
            <input
              id="trip-start-date"
              type="date"
              className={styles.dateInput}
              value={activeTrip.startDate ?? ''}
              onChange={(e) =>
                e.target.value &&
                dispatch({
                  type: 'SET_TRIP_START_DATE',
                  tripId: activeTrip.id,
                  startDate: e.target.value,
                })
              }
            />
            <span>
              {formatShortDate(tripEndDate(activeTrip))}까지, 장소 {countSpots(activeTrip)}곳
            </span>
          </div>
        </>
      )}
    </header>
  );
}
