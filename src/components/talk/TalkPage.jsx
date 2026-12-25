import { useState } from 'react';
import { PHRASE_GROUPS } from '../../data/phrases.js';
import Icon from '../ui/Icon.jsx';
import TalkCard from './TalkCard.jsx';
import styles from './TalkPage.module.css';

/** 상황별 중국어 문장. 누르면 화면 가득 커진다. */
export default function TalkPage() {
  const [groupId, setGroupId] = useState(PHRASE_GROUPS[0].id);
  const [openIndex, setOpenIndex] = useState(null);
  const { phrases } = PHRASE_GROUPS.find(({ id }) => id === groupId);

  return (
    <>
      <section className={styles.page} aria-labelledby="talk-title">
        <header className={styles.header}>
          <h2 id="talk-title">중국어로 보여주기</h2>
          <div className={styles.groups} role="group" aria-label="상황">
            {PHRASE_GROUPS.map(({ id, name }) => (
              <button key={id} type="button" aria-pressed={id === groupId} onClick={() => setGroupId(id)}>
                {name}
              </button>
            ))}
          </div>
        </header>
        <ul className={styles.list}>
          {phrases.map(({ ko, zh }, index) => (
            <li key={zh}>
              <button type="button" className={styles.phrase} onClick={() => setOpenIndex(index)}>
                <span className={styles.text}>
                  <strong>{ko}</strong>
                  <span lang="zh-CN">{zh}</span>
                </span>
                <Icon name="forward" size={18} weight={2.2} />
              </button>
            </li>
          ))}
        </ul>
      </section>
      {openIndex !== null && (
        <TalkCard
          phrases={phrases}
          index={openIndex}
          onChange={setOpenIndex}
          onClose={() => setOpenIndex(null)}
        />
      )}
    </>
  );
}
