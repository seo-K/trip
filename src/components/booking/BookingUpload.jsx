import Button from '../ui/Button.jsx';
import styles from './Booking.module.css';

/** 사진을 고르고, 읽는 동안 진행 상태를 보여준다. */
export default function BookingUpload({ reader, onFiles, onManual }) {
  const { status, stage, ratio } = reader;
  const isReading = status === 'reading';
  const percent = Math.round(ratio * 100);

  const handleChange = (e) => {
    const files = [...e.target.files];
    // 같은 사진을 다시 고를 수 있게 한다.
    e.target.value = '';
    if (files.length > 0) onFiles(files);
  };

  return (
    <div className={styles.upload}>
      {isReading ? (
        <div className={styles.reading} role="status">
          <p className={styles.readingText}>
            {stage === 'load' ? '글자 인식 프로그램을 준비하고 있습니다.' : `사진을 읽고 있습니다. ${percent}%`}
          </p>
          <progress
            className={styles.progress}
            aria-label="예약 사진 읽기"
            max="100"
            {...(stage === 'read' && { value: percent })}
          />
          {stage === 'load' && <p className={styles.hint}>처음 한 번만 약 8MB를 받습니다.</p>}
        </div>
      ) : (
        <label className={styles.drop}>
          <input className={styles.file} type="file" accept="image/*" multiple onChange={handleChange} />
          <span className={styles.dropTitle}>사진 고르기</span>
          <span className={styles.hint}>항공권과 숙소를 한 번에 여러 장 고를 수 있습니다.</span>
        </label>
      )}

      {status === 'error' && (
        <p className={styles.error} role="alert">
          사진을 읽지 못했습니다. 인터넷 연결을 확인하고 PNG나 JPG 캡처로 다시 시도해 주세요.
        </p>
      )}
      <p className={styles.hint}>
        사진은 이 기기 안에서만 읽고, 어디로도 보내거나 저장하지 않습니다.
      </p>
      {!isReading && (
        <Button variant="ghost" onClick={onManual}>
          사진 없이 직접 입력
        </Button>
      )}
    </div>
  );
}
