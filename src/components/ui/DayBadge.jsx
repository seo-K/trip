import styles from './DayBadge.module.css';

export default function DayBadge({ color, children }) {
  return (
    <span className={styles.badge} style={{ background: color }}>
      {children}
    </span>
  );
}
