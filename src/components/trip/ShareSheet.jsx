import { useState } from 'react';
import { useTrips } from '../../context/TripContext.jsx';
import { decodeTrip, encodeTrip } from '../../data/transfer.js';
import { useCopy } from '../../utils/useCopy.js';
import ActionButton from '../ui/ActionButton.jsx';
import Sheet from '../ui/Sheet.jsx';
import SheetHeader from '../ui/SheetHeader.jsx';
import styles from './ShareSheet.module.css';

const COPY_LABELS = { idle: '일정 복사', copied: '복사했습니다', failed: '복사하지 못했습니다' };

function SendTrip({ trip }) {
  const { state, copy } = useCopy(encodeTrip(trip));
  return (
    <section className={styles.box}>
      <h3>내 일정 보내기</h3>
      <ActionButton look="fill" onClick={copy} aria-live="polite">
        {COPY_LABELS[state]}
      </ActionButton>
    </section>
  );
}

function ReceiveTrip({ onDone }) {
  const { dispatch } = useTrips();
  const [text, setText] = useState('');
  const [failed, setFailed] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    const trip = decodeTrip(text);
    if (!trip) {
      setFailed(true);
      return;
    }
    dispatch({ type: 'IMPORT_TRIP', trip });
    onDone();
  };

  return (
    <form className={styles.box} onSubmit={handleSubmit}>
      <h3>받은 일정 넣기</h3>
      <label>
        복사해 온 일정
        <textarea
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setFailed(false);
          }}
          rows={2}
          placeholder="여기에 붙여넣기"
        />
      </label>
      {failed && <p role="alert">쩌리바에서 복사한 일정이 아닙니다. 다시 복사해 주세요.</p>}
      <ActionButton look="second" type="submit" disabled={!text.trim()}>
        일정 넣기
      </ActionButton>
    </form>
  );
}

/** 일정을 글자로 복사해 다른 사람이나 다른 기기와 주고받는다. trip이 없으면 받기만 한다. */
export default function ShareSheet({ trip, onBack, onClose }) {
  const title = trip ? '일정 공유' : '복사한 일정 붙여넣기';
  return (
    <Sheet label={title} onClose={onClose}>
      <SheetHeader title={title} onBack={onBack} />
      {trip && <SendTrip trip={trip} />}
      <ReceiveTrip onDone={onClose} />
    </Sheet>
  );
}
