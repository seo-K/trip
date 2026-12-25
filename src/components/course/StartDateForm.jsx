import { useId, useState } from 'react';
import { usePlanner } from '../../context/PlannerContext.jsx';
import ActionButton from '../ui/ActionButton.jsx';
import styles from './StartDateForm.module.css';

/**
 * 새 여행의 출발일을 묻는다. 정하지 않았으면 날짜 없이 담는다.
 *
 * @param {{onPick: (startDate: string|null) => void}} props
 */
export default function StartDateForm({ onPick }) {
  const { today } = usePlanner();
  const [startDate, setStartDate] = useState('');
  const inputId = useId();

  const handleSubmit = (event) => {
    event.preventDefault();
    onPick(startDate);
  };

  return (
    <form className={styles['start-date']} onSubmit={handleSubmit}>
      <label className={styles['start-date__label']} htmlFor={inputId}>
        언제 떠나나요?
      </label>
      <input
        id={inputId}
        className={styles['start-date__input']}
        type="date"
        min={today}
        value={startDate}
        onChange={(event) => setStartDate(event.target.value)}
        required
      />
      <div className={styles['start-date__actions']}>
        <ActionButton look="soft" onClick={() => onPick(null)}>
          아직 미정
        </ActionButton>
        <ActionButton look="fill" type="submit" disabled={!startDate}>
          담기
        </ActionButton>
      </div>
    </form>
  );
}
