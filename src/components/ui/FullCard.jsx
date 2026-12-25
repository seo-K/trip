import { useDialog } from '../../utils/useDialog.js';
import Icon from './Icon.jsx';
import styles from './FullCard.module.css';

/**
 * 다른 사람에게 중국어를 크게 보여주는 화면. 본문과 아래 버튼을 받는다.
 *
 * @param {{label: string, title: string, color: string, footer: React.ReactNode, turned?: boolean, onClose: () => void, children: React.ReactNode}} props
 *   turned: 마주 앉은 사람이 읽도록 본문을 거꾸로 돌린다.
 */
export default function FullCard({ label, title, color, footer, turned = false, onClose, children }) {
  const dialogRef = useDialog(onClose);
  return (
    <section
      ref={dialogRef}
      className={styles.card}
      style={{ background: color }}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      tabIndex={-1}
    >
      <div className={styles.frame}>
        <header className={styles.header}>
          <h2>{title}</h2>
          <button type="button" className={styles.close} onClick={onClose} aria-label="닫기">
            <Icon name="close" size={28} weight={2.4} />
          </button>
        </header>
        <div className={`${styles.body} ${turned ? styles.turned : ''}`} lang="zh-CN">
          {children}
        </div>
        {footer}
      </div>
    </section>
  );
}
