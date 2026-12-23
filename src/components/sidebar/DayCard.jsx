import { useState } from 'react';
import { useTrips } from '../../context/TripContext.jsx';
import { dayColor } from '../../amap/markerContent.js';
import { formatShortDate } from '../../utils/date.js';
import { collectPhotos, deletePhotos } from '../../data/photoStore.js';
import SpotList from './SpotList.jsx';
import SpotForm from './SpotForm.jsx';
import Button from '../ui/Button.jsx';
import DayBadge from '../ui/DayBadge.jsx';
import styles from './DayCard.module.css';

export default function DayCard({ trip, day, isFirst, isLast, startSeq }) {
  const { dispatch } = useTrips();
  const [collapsed, setCollapsed] = useState(false);
  const [adding, setAdding] = useState(false);

  const title = `Day ${day.dayIndex + 1}`;
  const move = (direction) =>
    dispatch({ type: 'MOVE_DAY', tripId: trip.id, dayId: day.id, direction });

  const handleDeleteDay = async () => {
    if (day.spots.length > 0) {
      const ok = window.confirm(
        `${title}을(를) 삭제할까요?\n이 날의 장소 ${day.spots.length}곳이 함께 삭제됩니다.`,
      );
      if (!ok) return;
    }
    await deletePhotos(collectPhotos(day));
    dispatch({ type: 'DELETE_DAY', tripId: trip.id, dayId: day.id });
  };

  return (
    <section className={styles.day} aria-label={title}>
      <header className={styles.header}>
        <button
          type="button"
          className={styles.toggle}
          onClick={() => setCollapsed((value) => !value)}
          aria-expanded={!collapsed}
          title={collapsed ? '펼치기' : '접기'}
        >
          <DayBadge color={dayColor(day.dayIndex)}>{title}</DayBadge>
          {/* 날짜는 여행 시작일에서 파생된다 — 여기서 개별 수정하지 않는다. */}
          <span className={styles.date}>{formatShortDate(day.date)}</span>
          {collapsed && <span className={styles.date}>{day.spots.length}곳</span>}
        </button>

        <div className={styles.controls}>
          <Button size="icon" variant="ghost" disabled={isFirst} onClick={() => move(-1)} aria-label={`${title} 앞으로`}>
            ↑
          </Button>
          <Button size="icon" variant="ghost" disabled={isLast} onClick={() => move(1)} aria-label={`${title} 뒤로`}>
            ↓
          </Button>
          <Button size="icon" variant="danger" onClick={handleDeleteDay} aria-label={`${title} 삭제`}>
            ✕
          </Button>
        </div>
      </header>

      {!collapsed && (
        <>
          <input
            className={styles.labelInput}
            value={day.label}
            onChange={(e) =>
              dispatch({
                type: 'UPDATE_DAY',
                tripId: trip.id,
                dayId: day.id,
                patch: { label: e.target.value },
              })
            }
            placeholder="이 날의 제목 (선택)"
            aria-label={`${title} 제목`}
          />

          <SpotList trip={trip} day={day} startSeq={startSeq} isFirstDay={isFirst} isLastDay={isLast} />

          {adding ? (
            <SpotForm
              trip={trip}
              day={day}
              onDone={() => setAdding(false)}
              onCancel={() => setAdding(false)}
            />
          ) : (
            <div className={styles.addRow}>
              <Button variant="ghost" onClick={() => setAdding(true)}>
                + 장소 추가
              </Button>
              {/* 숙소를 등록해 둔 여행에서만 — 매일 숙소를 다시 입력하지 않게. */}
              {trip.lodging?.name && (
                <Button
                  variant="ghost"
                  onClick={() =>
                    dispatch({ type: 'ADD_LODGING_TO_DAY', tripId: trip.id, dayId: day.id })
                  }
                  title={`${trip.lodging.name}을(를) 이 날에 추가`}
                >
                  + 숙소
                </Button>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}
