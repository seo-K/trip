import Icon from './Icon.jsx';
import styles from './SheetHeader.module.css';

/** 창의 제목. onBack이 있으면 앞 창으로 돌아가는 버튼이 된다. */
export default function SheetHeader({ title, onBack, onClose }) {
  return (
    <header className={styles.header}>
      {onBack && (
        <button type="button" className={`${styles.button} ${styles.back}`} onClick={onBack} aria-label="뒤로">
          <Icon name="back" size={24} weight={2.2} />
        </button>
      )}
      <h2 className={styles.title}>{title}</h2>
      {onClose && (
        <button type="button" className={`${styles.button} ${styles.close}`} onClick={onClose} aria-label="닫기">
          <Icon name="close" size={24} weight={2.2} />
        </button>
      )}
    </header>
  );
}
