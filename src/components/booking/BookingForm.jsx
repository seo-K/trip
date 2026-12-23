import { useState } from 'react';
import { findBookingProblem, planTripDates } from '../../booking/applyBooking.js';
import { useBookingDraft } from '../../booking/useBookingDraft.js';
import { CITIES } from '../../data/cities.js';
import { addDays, formatShortDate, todayISO } from '../../utils/date.js';
import Button from '../ui/Button.jsx';
import BookingPhoto from './BookingPhoto.jsx';
import FlightFields from './FlightFields.jsx';
import LodgingFields from './LodgingFields.jsx';
import styles from './Booking.module.css';

const NEW_TRIP = { startDate: todayISO(), dayCount: 0 };

/** 사진에서 무엇을 채웠는지 알리는 말. */
function describeResult(booking, added) {
  const parts = [
    added.flights > 0 && `항공편 ${added.flights}개`,
    added.lodgings > 0 && `숙소 ${added.lodgings}곳`,
  ].filter(Boolean);
  if (parts.length > 0) return `찾은 예약: ${parts.join(', ')}. 잘못 읽은 글자가 없는지 확인해 주세요.`;
  if (booking.flights.length > 0 || booking.lodgings.length > 0) {
    return '이미 채운 예약이어서 빈칸만 채웠습니다.';
  }
  return '사진에서 항공편이나 숙소를 찾지 못했습니다. 다른 사진을 고르거나 직접 입력해 주세요.';
}

/**
 * 예약 사진을 읽어 항공편과 숙소를 채우고, 고친 다음 일정에 넣는 화면.
 * @param {{activeTrip: object|null, onSave: Function}} props
 */
export default function BookingForm({ activeTrip, onSave }) {
  const draft = useBookingDraft(activeTrip?.cityId);
  const { cityId, flights, lodgings } = draft;
  const [isNewTrip, setIsNewTrip] = useState(!activeTrip);
  const [isReading, setIsReading] = useState(false);
  const [texts, setTexts] = useState([]);
  const [error, setError] = useState('');

  const isFilled = flights.length > 0 || lodgings.length > 0;
  const entry = {
    flights,
    lodgings: lodgings.map((lodging) => ({ ...lodging, name: lodging.name.trim() })),
  };
  const target = isNewTrip
    ? NEW_TRIP
    : { startDate: activeTrip.startDate, dayCount: activeTrip.days.length };
  const plan = planTripDates(target, entry);
  const problem = findBookingProblem(target, entry);
  const movesTrip = !isNewTrip && plan && plan.startDate !== activeTrip.startDate;

  const handleRead = ({ booking, text }) => {
    if (text) setTexts((prev) => [...prev, text]);
    return describeResult(booking, draft.fill(booking));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(problem);
    if (problem) return;
    onSave({ tripId: isNewTrip ? null : activeTrip.id, cityId, booking: entry });
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.group}>
        <BookingPhoto compact={isFilled} onRead={handleRead} onReadingChange={setIsReading} />
        <div className={styles.manual}>
          <Button variant="ghost" onClick={draft.addFlight}>
            항공편 직접 입력
          </Button>
          <Button variant="ghost" onClick={draft.addLodging}>
            숙소 직접 입력
          </Button>
        </div>
      </div>

      {flights.length > 0 && (
        <fieldset className={styles.group}>
          <legend className={styles.legend}>항공편</legend>
          {flights.map((flight, i) => (
            <FlightFields
              key={flight.id}
              flight={flight}
              number={i + 1}
              onChange={(patch) => draft.updateFlight(flight.id, patch)}
              onRemove={() => draft.removeFlight(flight.id)}
            />
          ))}
        </fieldset>
      )}

      {lodgings.length > 0 && (
        <fieldset className={styles.group}>
          <legend className={styles.legend}>숙소</legend>
          {lodgings.map((lodging, i) => (
            <LodgingFields
              key={lodging.id}
              lodging={lodging}
              number={i + 1}
              cityId={cityId}
              onChange={(patch) => draft.updateLodging(lodging.id, patch)}
              onRemove={() => draft.removeLodging(lodging.id)}
            />
          ))}
        </fieldset>
      )}

      <p className={styles.hint}>사진은 이 기기 안에서만 읽고, 어디로도 보내거나 저장하지 않습니다.</p>

      {isFilled && (
        <fieldset className={styles.group}>
          <legend className={styles.legend}>넣을 여행</legend>
          {activeTrip && (
            <div className={styles.choices}>
              <label className={styles.choice}>
                <input
                  type="radio"
                  name="booking-target"
                  checked={!isNewTrip}
                  onChange={() => setIsNewTrip(false)}
                />
                {activeTrip.name || '지금 여행'}
              </label>
              <label className={styles.choice}>
                <input
                  type="radio"
                  name="booking-target"
                  checked={isNewTrip}
                  onChange={() => setIsNewTrip(true)}
                />
                새 여행 만들기
              </label>
            </div>
          )}
          {isNewTrip && (
            <label className={styles.field}>
              <span className={styles.label}>도시</span>
              <select className={styles.input} value={cityId} onChange={(e) => draft.setCityId(e.target.value)}>
                {CITIES.map((city) => (
                  <option key={city.id} value={city.id}>
                    {city.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {plan && !problem && (
            <p className={styles.notice}>
              {movesTrip && '예약 날짜에 맞춰 여행 날짜가 바뀝니다. '}
              {formatShortDate(plan.startDate)}부터 {formatShortDate(addDays(plan.startDate, plan.dayCount - 1))}
              까지 {plan.dayCount}일 일정이 됩니다.
            </p>
          )}
        </fieldset>
      )}

      {texts.length > 0 && (
        <details className={styles.details}>
          <summary className={styles.summary}>사진에서 읽은 글자 전체 보기</summary>
          <pre className={styles.rawText}>{texts.join('\n\n')}</pre>
        </details>
      )}

      {error && problem && (
        <p className={styles.error} role="alert">
          {problem}
        </p>
      )}

      {isFilled && (
        <div className={styles.actions}>
          <Button variant="primary" type="submit" disabled={isReading}>
            일정에 넣기
          </Button>
        </div>
      )}
    </form>
  );
}
