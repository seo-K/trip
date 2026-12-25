import { useTrips } from '../../context/TripContext.jsx';
import { encodeTrip } from '../../data/transfer.js';
import { useCopy } from '../../utils/useCopy.js';
import styles from './SaveNotice.module.css';

const COPY_LABELS = { copied: '복사했습니다', failed: '복사하지 못했습니다' };

function CopyAction({ text, label }) {
  const { state, copy } = useCopy(text);
  return (
    <button type="button" className={styles['save-notice__action']} onClick={copy} aria-live="polite">
      {COPY_LABELS[state] ?? label}
    </button>
  );
}

function Notice({ title, text, unsaved, children }) {
  return (
    <section className={styles['save-notice']} role="alert" data-unsaved={unsaved}>
      <h2 className={styles['save-notice__title']}>{title}</h2>
      <p className={styles['save-notice__text']}>{text}</p>
      <div className={styles['save-notice__actions']}>{children}</div>
    </section>
  );
}

/** 일정을 저장하거나 읽지 못했을 때 알리고, 내용을 지킬 방법을 준다. */
export default function SaveNotice() {
  const { activeTrip, saveFailed, retrySave, damagedOriginal, dismissDamaged } = useTrips();

  if (saveFailed) {
    return (
      <Notice
        unsaved
        title="일정을 저장하지 못했습니다"
        text="앱을 닫으면 방금 바꾼 내용이 사라집니다. 기기의 저장 공간을 비운 뒤 다시 저장해 주세요."
      >
        <button type="button" className={styles['save-notice__action']} onClick={retrySave}>
          다시 저장
        </button>
        {activeTrip && <CopyAction text={encodeTrip(activeTrip)} label="일정 복사" />}
      </Notice>
    );
  }

  if (damagedOriginal) {
    return (
      <Notice
        title="읽지 못한 일정이 있습니다"
        text="원본은 지우지 않고 이 기기에 따로 보관했습니다. 복사해 두면 복구할 때 쓸 수 있습니다."
      >
        <CopyAction text={damagedOriginal} label="원본 복사" />
        <button type="button" className={styles['save-notice__action']} onClick={dismissDamaged}>
          닫기
        </button>
      </Notice>
    );
  }

  return null;
}
