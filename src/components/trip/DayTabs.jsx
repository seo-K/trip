import { usePlanner } from '../../context/PlannerContext.jsx';
import { visitInfo } from '../../data/visit.js';
import { dayTone } from '../../theme/themes.js';
import { formatDayTab } from '../../utils/date.js';
import styles from './DayTabs.module.css';

/** 보고 싶은 날을 고르는 버튼. */
export default function DayTabs({ days }) {
  const { dayIndex, selectDay, today } = usePlanner();
  const hasClosure = (day) => day.spots.some((spot) => visitInfo(spot, day.date, today).closure);
  return (
    <div className={styles.tabs} role="group" aria-label="날짜 선택" data-day-tabs>
      {days.map((day, i) => (
        <button
          key={day.id}
          type="button"
          className={styles.tab}
          style={{ '--day-color': dayTone(i) }}
          aria-pressed={i === dayIndex}
          onClick={() => selectDay(i)}
        >
          <span className={styles.label}>
            Day {i + 1}
            {hasClosure(day) && <span className={styles.closed}>휴관</span>}
          </span>
          <span className={styles.date}>{formatDayTab(day.date)}</span>
        </button>
      ))}
    </div>
  );
}
