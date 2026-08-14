import { useTrips } from '../../context/TripContext.jsx';
import { useSettings } from '../../context/SettingsContext.jsx';
import { collectPhotos, deletePhotos } from '../../data/photoStore.js';
import { useState } from 'react';
import { tripEndDate } from '../../data/models.js';
import { getCity } from '../../data/cities.js';
import { formatShortDate } from '../../utils/date.js';
import NewTripModal from '../trip/NewTripModal.jsx';
import Button from '../ui/Button.jsx';
import styles from './TripHeader.module.css';

export default function TripHeader() {
  const { trips, activeTrip, activeTripId, orderedSpots, dispatch } = useTrips();
  const { openSettings } = useSettings();
  const [creating, setCreating] = useState(false);
  const city = activeTrip ? getCity(activeTrip.cityId) : null;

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
          <Button size="sm" variant="primary" onClick={() => setCreating(true)}>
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

          {/* 여행 시작일이 모든 Day 날짜의 기준. 여기를 바꾸면 전체가 밀린다. */}
          <div className={styles.dateRow}>
            <label className={styles.dateLabel} htmlFor="trip-start-date">
              시작일
            </label>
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
            <span className={styles.range}>
              ~ {formatShortDate(tripEndDate(activeTrip))}
            </span>
          </div>

          <div className={styles.summary}>
            {city && (
              <span className={styles.summaryItem}>
                <span className={styles.summaryValue}>{city.name}</span>
              </span>
            )}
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

      {creating && <NewTripModal onClose={() => setCreating(false)} />}
    </header>
  );
}
