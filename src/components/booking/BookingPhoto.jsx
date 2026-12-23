import { useState } from 'react';
import { useBookingReader } from '../../booking/useBookingReader.js';
import styles from './Booking.module.css';

/**
 * 예약 사진을 고르고 읽는 칸. 항공편인지 숙소인지는 읽은 내용으로 구분한다.
 * @param {{compact: boolean, onRead: (result: {booking: object, text: string}) => string, onReadingChange: (isReading: boolean) => void}} props
 *   compact: 이미 채운 내용이 있어 작은 버튼으로 보여줄 때
 *   onRead: 읽은 결과를 채우고, 알릴 말을 돌려준다.
 */
export default function BookingPhoto({ compact, onRead, onReadingChange }) {
  const { status, stage, ratio, read } = useBookingReader();
  const [message, setMessage] = useState('');
  const isReading = status === 'reading';
  const percent = Math.round(ratio * 100);

  const handleChange = async (e) => {
    const files = [...e.target.files];
    // 같은 사진을 다시 고를 수 있게 한다.
    e.target.value = '';
    if (files.length === 0) return;

    setMessage('');
    onReadingChange(true);
    const result = await read(files);
    if (result) setMessage(onRead(result));
    onReadingChange(false);
  };

  return (
    <>
      {message && (
        <p className={styles.notice} role="status">
          {message}
        </p>
      )}

      {isReading ? (
        <div className={styles.reading} role="status">
          <p className={styles.readingText}>
            {stage === 'load' ? '사진 읽을 준비를 하고 있습니다.' : `사진을 읽고 있습니다. ${percent}%`}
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
        <label className={`${styles.drop} ${compact ? styles.dropCompact : ''}`}>
          <input className={styles.file} type="file" accept="image/*" multiple onChange={handleChange} />
          <span className={styles.dropTitle}>{compact ? '+ 예약 사진 더 올리기' : '예약 사진 올리기'}</span>
          {!compact && <span className={styles.hint}>항공편과 숙소를 자동으로 구분합니다.</span>}
        </label>
      )}

      {status === 'error' && (
        <p className={styles.error} role="alert">
          사진을 읽지 못했습니다. 인터넷 연결을 확인하고 PNG나 JPG 캡처로 다시 시도해 주세요.
        </p>
      )}
    </>
  );
}
