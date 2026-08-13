import { useTrips } from '../../context/TripContext.jsx';
import { useSettings } from '../../context/SettingsContext.jsx';
import { collectPhotos, deletePhotos } from '../../data/photoStore.js';
import Button from '../ui/Button.jsx';
import styles from './TripHeader.module.css';

export default function TripHeader() {
  const { trips, activeTrip, activeTripId, orderedSpots, dispatch } = useTrips();
  const { openSettings } = useSettings();

  const handleDelete = async () => {
    if (!activeTrip) return;
    const ok = window.confirm(
      `"${activeTrip.name}" 여행을 삭제할까요?\n포함된 모든 일정과 사진이 함께 삭제됩니다.`,
    );
    if (!ok) return;
    // Drop the photo blobs too, or IndexedDB keeps orphans forever.
    await deletePhotos(collectPhotos(activeTrip));
    dispatch({ type: 'DELETE_TRIP', tripId: activeTrip.id });
  };

  const totalSpots = activeTrip
    ? activeTrip.days.reduce((sum, day) => sum + day.spots.length, 0)
    : 0;

  return (
    <header className={styles.header}>
      <div className={styles.topRow}>
        <h1 className={styles.brand}>
          <span className={styles.brandMark} aria-hidden="true">
            ✈
          </span>
          여행 기록
        </h1>
        <div className={styles.actions}>
          <Button size="sm" variant="ghost" onClick={openSettings} title="지도 키 설정">
            설정
          </Button>
          <Button size="sm" variant="primary" onClick={() => dispatch({ type: 'ADD_TRIP' })}>
            + 새 여행
          </Button>
        </div>
      </div>

      {trips.length > 0 && (
        <div className={styles.selectRow}>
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
        </div>
      )}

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
            <Button size="icon" variant="danger" onClick={handleDelete} title="여행 삭제">
              ✕
            </Button>
          </div>

          <div className={styles.summary}>
            <span className={styles.summaryItem}>
              <span className={styles.summaryValue}>{activeTrip.days.length}</span>일
            </span>
            <span className={styles.summaryItem}>
              장소 <span className={styles.summaryValue}>{totalSpots}</span>곳
            </span>
            <span className={styles.summaryItem}>
              지도 표시 <span className={styles.summaryValue}>{orderedSpots.length}</span>곳
            </span>
          </div>
        </>
      )}
    </header>
  );
}
