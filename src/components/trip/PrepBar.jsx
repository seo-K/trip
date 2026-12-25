import Icon from '../ui/Icon.jsx';
import styles from './PrepBar.module.css';

/** 일정 위에 보여주는 남은 출발 준비. 누르면 여행 창이 열린다. */
export default function PrepBar({ todos, onOpen }) {
  return (
    <div className={styles.wrapper}>
      <button type="button" className={styles.bar} onClick={onOpen}>
        <span className={styles.text}>
          <strong className={styles.title}>출발 준비 {todos.length}개 남음</strong>
          <span className={styles.names}>{todos.map(({ name }) => name).join(', ')}</span>
        </span>
        <Icon name="forward" size={20} weight={2.4} />
      </button>
    </div>
  );
}
