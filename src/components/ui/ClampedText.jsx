import { useOverflow } from '../../utils/useOverflow.js';
import styles from './ClampedText.module.css';

/**
 * 두 줄까지만 보이는 글. 잘렸을 때만 "더 보기"가 나온다.
 *
 * @param {{children: string, moreLabel: string, onMore: () => void}} props
 */
export default function ClampedText({ children, moreLabel, onMore }) {
  const { ref, overflowing } = useOverflow();

  return (
    <div className={styles.row}>
      <p ref={ref} className={styles.text}>
        {children}
      </p>
      {overflowing && (
        <button type="button" className={styles.more} onClick={onMore} aria-label={moreLabel} aria-expanded="false">
          더 보기
        </button>
      )}
    </div>
  );
}
