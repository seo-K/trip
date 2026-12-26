import { useState } from 'react';
import { usePlanner } from '../../context/PlannerContext.jsx';
import { useTrips } from '../../context/TripContext.jsx';
import { lodgingOn } from '../../data/lodging.js';
import { dayFill } from '../../theme/themes.js';
import { formatShortDate } from '../../utils/date.js';
import DayMenu from './DayMenu.jsx';
import SpotList from './SpotList.jsx';
import SpotEditor from './SpotEditor.jsx';
import ActionButton from '../ui/ActionButton.jsx';
import DayBadge from '../ui/DayBadge.jsx';
import Icon from '../ui/Icon.jsx';
import styles from './DayCard.module.css';

export default function DayCard({ trip, day }) {
  const { dispatch } = useTrips();
  const [collapsed, setCollapsed] = useState(false);
  const [adding, setAdding] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { dayIndex, selectDay } = usePlanner();

  const lodging = lodgingOn(trip, day);
  const title = `Day ${day.dayIndex + 1}`;
  const isCurrent = day.dayIndex === dayIndex;
  // 이 날을 만지면 지도도 이 날에 맞춘다.
  const focusDay = () => {
    if (!isCurrent) selectDay(day.dayIndex);
  };

  return (
    <section
      className={styles.day}
      aria-label={title}
      data-day={day.dayIndex}
      onClickCapture={focusDay}
      onFocusCapture={focusDay}
    >
      <header className={styles.header}>
        <button
          type="button"
          className={styles.toggle}
          onClick={() => setCollapsed((value) => !value)}
          aria-expanded={!collapsed}
          title={collapsed ? '펼치기' : '접기'}
        >
          <DayBadge color={dayFill(day.dayIndex)}>{title}</DayBadge>
          {/* 날짜는 여행 시작일에서 파생된다 — 여기서 개별 수정하지 않는다. */}
          <span className={styles.date}>{formatShortDate(day.date)}</span>
          {collapsed && <span className={styles.date}>{day.spots.length}곳</span>}
        </button>

        <button
          type="button"
          className={styles.more}
          onClick={() => setMenuOpen(true)}
          aria-label={`${title} 메뉴`}
          aria-haspopup="dialog"
        >
          <Icon name="more" size={24} weight={3.2} />
        </button>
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

          <SpotList trip={trip} day={day} />

          <div className={styles.addRow}>
            <ActionButton look="soft" onClick={() => setAdding(true)}>
              + 장소 추가
            </ActionButton>
            {/* 숙소를 등록해 둔 여행에서만 — 매일 숙소를 다시 입력하지 않게. */}
            {lodging && (
              <ActionButton
                className={styles.addLodging}
                onClick={() =>
                  dispatch({ type: 'ADD_LODGING_TO_DAY', tripId: trip.id, dayId: day.id })
                }
                title={`${lodging.name}을(를) 이 날에 추가`}
              >
                + 숙소
              </ActionButton>
            )}
          </div>
          {adding && <SpotEditor trip={trip} day={day} onClose={() => setAdding(false)} />}
        </>
      )}
      {menuOpen && <DayMenu trip={trip} day={day} onClose={() => setMenuOpen(false)} />}
    </section>
  );
}
