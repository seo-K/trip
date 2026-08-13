import { useState } from 'react';
import { useTrips } from '../../context/TripContext.jsx';
import { dayColor } from '../../amap/markerContent.js';
import { collectPhotos, deletePhotos } from '../../data/photoStore.js';
import SpotList from './SpotList.jsx';
import SpotForm from './SpotForm.jsx';
import Button from '../ui/Button.jsx';
import styles from './DayCard.module.css';

export default function DayCard({ trip, day, isFirst, isLast, startSeq }) {
  const { dispatch } = useTrips();
  const [collapsed, setCollapsed] = useState(false);
  const [adding, setAdding] = useState(false);

  const patchDay = (patch) =>
    dispatch({ type: 'UPDATE_DAY', tripId: trip.id, dayId: day.id, patch });

  const handleDeleteDay = async () => {
    const ok = window.confirm(
      `Day ${day.dayIndex + 1}을(를) 삭제할까요?\n이 날의 장소 ${day.spots.length}곳이 함께 삭제됩니다.`,
    );
    if (!ok) return;
    await deletePhotos(collectPhotos(day));
    dispatch({ type: 'DELETE_DAY', tripId: trip.id, dayId: day.id });
  };

  return (
    <section className={`${styles.card} ${collapsed ? styles.collapsed : ''}`}>
      <header className={styles.header}>
        <button
          type="button"
          className={`${styles.toggle} ${collapsed ? '' : styles.toggleOpen}`}
          onClick={() => setCollapsed((v) => !v)}
          aria-label={collapsed ? '펼치기' : '접기'}
          aria-expanded={!collapsed}
        >
          ▶
        </button>

        <span className={styles.badge} style={{ background: dayColor(day.dayIndex) }}>
          Day {day.dayIndex + 1}
        </span>

        <input
          type="date"
          className={styles.dateInput}
          value={day.date ?? ''}
          onChange={(e) => patchDay({ date: e.target.value || null })}
          aria-label={`Day ${day.dayIndex + 1} 날짜`}
        />

        <div className={styles.controls}>
          <Button
            size="icon"
            variant="ghost"
            disabled={isFirst}
            onClick={() => dispatch({ type: 'MOVE_DAY', tripId: trip.id, dayId: day.id, direction: -1 })}
            title="위로"
          >
            ↑
          </Button>
          <Button
            size="icon"
            variant="ghost"
            disabled={isLast}
            onClick={() => dispatch({ type: 'MOVE_DAY', tripId: trip.id, dayId: day.id, direction: 1 })}
            title="아래로"
          >
            ↓
          </Button>
          <Button size="icon" variant="danger" onClick={handleDeleteDay} title="이 날 삭제">
            ✕
          </Button>
        </div>

        {!collapsed && (
          <div className={styles.labelRow}>
            <input
              className={styles.labelInput}
              value={day.label}
              onChange={(e) => patchDay({ label: e.target.value })}
              placeholder="이 날의 제목 (선택)"
              aria-label={`Day ${day.dayIndex + 1} 제목`}
            />
          </div>
        )}
      </header>

      <div className={styles.body}>
        {day.spots.length === 0 && !adding && (
          <p className={styles.emptyDay}>아직 등록된 장소가 없습니다</p>
        )}

        <SpotList trip={trip} day={day} startSeq={startSeq} />

        {adding ? (
          <SpotForm
            trip={trip}
            day={day}
            onDone={() => setAdding(false)}
            onCancel={() => setAdding(false)}
          />
        ) : (
          <Button size="sm" variant="ghost" block onClick={() => setAdding(true)}>
            + 장소 추가
          </Button>
        )}
      </div>
    </section>
  );
}
