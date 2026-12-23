import { CITIES } from '../../data/cities.js';
import Button from '../ui/Button.jsx';
import styles from './Booking.module.css';

const KINDS = [
  { id: 'arrival', label: '중국 도착' },
  { id: 'departure', label: '중국 출발' },
];

/** 항공편 하나. */
export default function FlightFields({ flight, number, onChange, onRemove }) {
  const bind = (key) => ({
    className: styles.input,
    value: flight[key],
    onChange: (e) => onChange({ [key]: e.target.value }),
  });

  return (
    <section className={styles.flight} aria-label={`항공편 ${number}`}>
      <div className={styles.row}>
        <label className={styles.field}>
          <span className={styles.label}>구분</span>
          <select {...bind('kind')}>
            {KINDS.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.field}>
          <span className={styles.label}>편명</span>
          <input {...bind('flightNo')} placeholder="예: MU5901" autoCapitalize="characters" />
        </label>
      </div>
      <label className={styles.field}>
        <span className={styles.label}>중국 공항</span>
        <select {...bind('gatewayId')}>
          {CITIES.map((city) => (
            <optgroup key={city.id} label={city.name}>
              {city.gateways
                .filter(({ kind }) => kind === 'airport')
                .map(({ id, name }) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
      </label>
      <label className={styles.field}>
        <span className={styles.label}>{flight.kind === 'arrival' ? '도착 날짜' : '출발 날짜'}</span>
        <input type="date" {...bind('date')} />
      </label>
      <div className={styles.row}>
        <label className={styles.field}>
          <span className={styles.label}>출발 시각</span>
          <input type="time" {...bind('departTime')} />
        </label>
        <label className={styles.field}>
          <span className={styles.label}>도착 시각</span>
          <input type="time" {...bind('arriveTime')} />
        </label>
      </div>
      <Button size="sm" variant="danger" className={styles.remove} onClick={onRemove}>
        이 항공편 빼기
      </Button>
    </section>
  );
}
