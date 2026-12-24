import { useState } from 'react';
import { useTrips } from '../../context/TripContext.jsx';
import { decodeTrip } from '../../data/transfer.js';
import Button from '../ui/Button.jsx';
import Modal from '../ui/Modal.jsx';
import styles from './TripPage.module.css';

/** 사파리나 다른 기기에서 복사한 일정을 넣는다. */
export default function PasteTripModal({ onClose }) {
  const { dispatch } = useTrips();
  const [text, setText] = useState('');
  const [failed, setFailed] = useState(false);

  const submit = (event) => {
    event.preventDefault();
    const trip = decodeTrip(text);
    if (!trip) {
      setFailed(true);
      return;
    }
    dispatch({ type: 'IMPORT_TRIP', trip });
    onClose();
  };

  return (
    <Modal title="일정 붙여넣기" onClose={onClose}>
      <form className={styles.paste} onSubmit={submit}>
        <textarea
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setFailed(false);
          }}
          rows={4}
          placeholder="복사한 일정을 여기에 붙여넣기"
          aria-label="복사한 일정"
        />
        {failed && <p role="alert">쩌리바에서 복사한 일정이 아닙니다. 다시 복사해 주세요.</p>}
        <Button type="submit" variant="primary" size="lg" block disabled={!text.trim()}>
          넣기
        </Button>
      </form>
    </Modal>
  );
}
