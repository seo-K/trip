import { useState } from 'react';
import Icon from '../ui/Icon.jsx';
import styles from './PrepSection.module.css';

function PrepRow({ item, done, onOpen }) {
  return (
    <li>
      <button type="button" className={`${styles.row} ${done ? styles.done : ''}`} onClick={() => onOpen(item)}>
        <span className={styles.tile}>
          <Icon name={item.icon} size={22} />
        </span>
        <span className={styles.name}>{item.name}</span>
        <span className={styles.state}>{done ? item.finished : item.todo}</span>
      </button>
    </li>
  );
}

/** 출발 준비 목록. 남은 것만 보이고, 끝낸 것은 접어 둔다. */
export default function PrepSection({ todos, dones, onOpen }) {
  const [showDone, setShowDone] = useState(false);
  const total = todos.length + dones.length;

  return (
    <section className={styles.section}>
      <header className={styles.header}>
        <h3>출발 준비</h3>
        <span>{todos.length === 0 ? '완료!' : `${total}개 중 ${dones.length}개 완료`}</span>
      </header>
      <div className={styles.progress} aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={i < dones.length ? styles.filled : ''} />
        ))}
      </div>
      <ul>
        {todos.map((item) => (
          <PrepRow key={item.id} item={item} onOpen={onOpen} />
        ))}
      </ul>
      {dones.length > 0 && (
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={showDone}
          onClick={() => setShowDone(!showDone)}
        >
          <Icon name="check" size={18} weight={2.8} />
          준비 완료 {dones.length}개
          <Icon name="down" size={16} weight={2.4} className={showDone ? styles.up : ''} />
        </button>
      )}
      {showDone && (
        <ul>
          {dones.map((item) => (
            <PrepRow key={item.id} item={item} done onOpen={onOpen} />
          ))}
        </ul>
      )}
    </section>
  );
}
