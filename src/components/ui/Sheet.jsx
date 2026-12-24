import { useDialog } from '../../utils/useDialog.js';
import styles from './Sheet.module.css';

/**
 * 아래에서 올라오는 창. 폰에서는 화면 전체, 넓은 화면에서는 왼쪽 패널 위에 뜬다.
 *
 * @param {{label: string, onClose: () => void, clear?: boolean, tall?: boolean, children: React.ReactNode}} props
 *   tall: 내용이 적어도 높이를 유지한다. 검색처럼 결과 수가 바뀌는 창에 쓴다.
 *   clear: 뒤 화면을 어둡게 하지 않는다. 뒤의 색을 보며 고르는 창에 쓴다.
 */
export default function Sheet({ label, onClose, clear = false, tall = false, children }) {
  const dialogRef = useDialog(onClose);
  return (
    <div className={`${styles.layer} ${clear ? styles.clear : ''}`}>
      <button type="button" className={styles.scrim} onClick={onClose} aria-label="창 닫기" tabIndex={-1} />
      <section
        ref={dialogRef}
        className={`${styles.panel} ${tall ? styles.tall : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
      >
        {children}
      </section>
    </div>
  );
}
