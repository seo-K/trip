import { useState } from 'react';
import FullCard from '../ui/FullCard.jsx';
import Icon from '../ui/Icon.jsx';
import styles from './TalkCard.module.css';

/** 문장이 짧을수록 크게. 세 줄을 넘기지 않는다. */
function phraseSize(text) {
  if (text.length <= 3) return 96;
  if (text.length <= 6) return 88;
  return text.length <= 9 ? 72 : 60;
}

/**
 * 상대에게 보여주는 문장 하나.
 *
 * @param {{phrases: {ko: string, zh: string}[], index: number, onChange: (index: number) => void, onClose: () => void}} props
 */
export default function TalkCard({ phrases, index, onChange, onClose }) {
  const [turned, setTurned] = useState(false);
  const { ko, zh } = phrases[index];
  const step = (amount) => onChange((index + amount + phrases.length) % phrases.length);
  const size = phraseSize(zh);

  return (
    <FullCard
      label="상대에게 보여주는 화면"
      title={ko}
      color="var(--color-fill)"
      turned={turned}
      onClose={onClose}
      footer={
        <div className={styles.actions}>
          <button type="button" onClick={() => step(-1)} aria-label="이전 문장">
            <Icon name="back" weight={2.4} />
          </button>
          <button type="button" className={styles.turn} aria-pressed={turned} onClick={() => setTurned(!turned)}>
            <Icon name="turn" size={20} weight={2.2} />
            거꾸로 돌리기
          </button>
          <button type="button" onClick={() => step(1)} aria-label="다음 문장">
            <Icon name="forward" weight={2.4} />
          </button>
        </div>
      }
    >
      <p className={styles.phrase} style={{ fontSize: `min(${size}px, ${((size / 390) * 100).toFixed(1)}vw)` }}>
        {zh}
      </p>
    </FullCard>
  );
}
