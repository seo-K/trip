import styles from './VisitTags.module.css';

/** 휴관, 예약, 여권 표시. */
export default function VisitTags({ closure, needs }) {
  if (!closure && needs.length === 0) return null;
  return (
    <span className={styles.tags}>
      {closure && <span className={`${styles.tag} ${styles.closed}`}>{closure.label}</span>}
      {needs.map(({ label }) => (
        <span key={label} className={styles.tag}>
          {label}
        </span>
      ))}
    </span>
  );
}
