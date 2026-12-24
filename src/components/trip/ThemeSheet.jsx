import { usePlanner } from '../../context/PlannerContext.jsx';
import { useTrips } from '../../context/TripContext.jsx';
import { THEMES } from '../../theme/themes.js';
import Sheet from '../ui/Sheet.jsx';
import styles from './ThemeSheet.module.css';

/** 여행의 색 고르기. 누르는 즉시 뒤 화면의 색이 바뀐다. */
export default function ThemeSheet({ tripId, onClose }) {
  const { dispatch } = useTrips();
  const { theme: current } = usePlanner();

  return (
    <Sheet label="테마" onClose={onClose} clear>
      <header className={styles.header}>
        <h2>테마</h2>
        <button type="button" className={styles.done} onClick={onClose}>
          완료
        </button>
      </header>
      <ul className={styles.grid}>
        {THEMES.map((theme) => (
          <li key={theme.id}>
            <button
              type="button"
              className={styles.option}
              aria-pressed={theme.id === current.id}
              onClick={() => dispatch({ type: 'SET_THEME', tripId, themeId: theme.id })}
            >
              <span className={styles.ring}>
                <span
                  className={styles.swatch}
                  style={{ '--first': theme.fill, '--second': theme.second }}
                />
              </span>
              {theme.name}
            </button>
          </li>
        ))}
      </ul>
    </Sheet>
  );
}
