import { usePlanner } from '../../context/PlannerContext.jsx';
import { useTrips } from '../../context/TripContext.jsx';
import { daysUntilTrip } from '../../data/progress.js';
import Icon from '../ui/Icon.jsx';
import styles from './TripBar.module.css';

/** 여행 이름, 테마, 숙소, 편집 버튼. 폰에서는 지도 위에 얹힌다. */
export default function TripBar({ onSettings, onTheme, onLodging }) {
  const { activeTrip } = useTrips();
  const { today, editing, setEditing } = usePlanner();
  const daysLeft = daysUntilTrip(activeTrip, today);

  return (
    <header className={styles.bar}>
      <h2 className={styles.title}>
        <button type="button" className={styles.name} onClick={onSettings} title="여행 정보와 출발 준비">
          <span className={styles.nameBox}>
            <span className={styles.nameText}>{activeTrip.name || '이름 없는 여행'}</span>
            {daysLeft && <span className={styles.daysLeft}>D-{daysLeft}</span>}
          </span>
          <Icon name="down" size={16} weight={2.6} />
        </button>
      </h2>
      {!editing && (
        <>
          <button type="button" className={styles.theme} onClick={onTheme} aria-label="테마 바꾸기">
            <span className={styles.swatch} />
          </button>
          <button type="button" className={styles.lodging} onClick={onLodging}>
            <Icon name="home" size={20} weight={2.2} />
            숙소
          </button>
        </>
      )}
      <button
        type="button"
        className={`${styles.edit} ${editing ? styles.editing : ''}`}
        onClick={() => setEditing(!editing)}
      >
        {editing ? '완료' : '편집'}
      </button>
    </header>
  );
}
