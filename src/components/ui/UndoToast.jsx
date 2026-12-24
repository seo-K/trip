import { useEffect } from 'react';
import { useTrips } from '../../context/TripContext.jsx';
import styles from './UndoToast.module.css';

const VISIBLE_MS = 6000;

/** 방금 바꾼 내용을 알리고 되돌릴 수 있게 한다. */
export default function UndoToast() {
  const { undoMessage, undoPosition, undo, dismissUndo } = useTrips();

  useEffect(() => {
    if (!undoMessage) return undefined;
    const timer = setTimeout(dismissUndo, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [undoMessage, dismissUndo]);

  return (
    <div className={styles.region} data-position={undoPosition} role="status">
      {undoMessage && (
        <p className={styles.toast}>
          <span className={styles.message}>{undoMessage}</span>
          <button type="button" className={styles.undo} onClick={undo}>
            실행 취소
          </button>
        </p>
      )}
    </div>
  );
}
