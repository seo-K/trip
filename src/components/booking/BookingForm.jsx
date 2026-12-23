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
const PHOTO_KINDS = {
  flight: { name: '항공편', other: 'lodging' },
  lodging: { name: '숙소', other: 'flight' },
};

/** 채우지 못했거나 다른 칸까지 채웠을 때 알리는 말. */
function describeResult(target, filled) {
  const { name, other } = PHOTO_KINDS[target];
  const otherName = PHOTO_KINDS[other].name;
  if (filled[target]) return filled[other] ? `사진에 ${otherName} 예약도 있어 함께 채웠습니다.` : '';
  if (filled[other]) return `${otherName} 예약 사진이어서 ${otherName} 칸에 채웠습니다.`;
  return `사진에서 ${name} 예약을 찾지 못했습니다. 다른 사진을 고르거나 직접 입력해 주세요.`;
}

/**
 * 항공편과 숙소 사진을 각각 읽고, 읽은 내용을 고쳐 일정에 넣는 화면.
 * @param {{activeTrip: object|null, onSave: Function}} props
 */
export default function BookingForm({ activeTrip, onSave }) {
  const draft = useBookingDraft(activeTrip?.cityId);
  const { cityId, flights, lodging, stay } = draft;
  const [isNewTrip, setIsNewTrip] = useState(!activeTrip);
  const [readingCount, setReadingCount] = useState(0);
  const [texts, setTexts] = useState([]);
  const [error, setError] = useState('');

  const isFilled = flights.length > 0 || Boolean(lodging);
  const entry = {
    flights,
    lodging: lodging && { ...lodging, name: lodging.name.trim() },
    ...stay,
  };
  const target = isNewTrip
    ? NEW_TRIP
    : { startDate: activeTrip.startDate, dayCount: activeTrip.days.length };
  const plan = planTripDates(target, entry);
  const problem =
    entry.lodging && !entry.lodging.name
      ? '숙소 이름을 입력하거나 숙소를 빼 주세요.'
      : findBookingProblem(target, entry);
  const movesTrip = !isNewTrip && plan && plan.startDate !== activeTrip.startDate;

  const handleReadingChange = (isReading) => setReadingCount((count) => count + (isReading ? 1 : -1));
  const handleRead = (kind) => (result) => {
    if (result.text) setTexts((prev) => [...prev, result.text]);
    return describeResult(kind, draft.fill(kind, result.booking));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(problem);
    if (problem) return;
    onSave({ tripId: isNewTrip ? null : activeTrip.id, cityId, booking: entry });
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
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
        <BookingPhoto
          title={flights.length > 0 ? '항공편 사진 더 올리기' : '항공편 사진 올리기'}
          hint="가는 편과 오는 편이 나뉘어 있으면 여러 장을 고릅니다."
          compact={flights.length > 0}
          onRead={handleRead('flight')}
          onReadingChange={handleReadingChange}
        />
        <Button variant="ghost" onClick={draft.addFlight}>
          항공편 직접 입력
        </Button>
      </fieldset>

      <fieldset className={styles.group}>
        <legend className={styles.legend}>숙소</legend>
        {lodging && (
          <LodgingFields
            key={draft.lodgingId}
            lodging={lodging}
            stay={stay}
            cityId={cityId}
            onChange={draft.updateLodging}
            onStayChange={draft.updateStay}
            onRemove={draft.removeLodging}
          />
        )}
        <BookingPhoto
          title={lodging ? '다른 숙소 사진으로 바꾸기' : '숙소 사진 올리기'}
          hint="숙소 이름과 체크인, 체크아웃 날짜가 보이는 화면이 좋습니다."
          compact={Boolean(lodging)}
          onRead={handleRead('lodging')}
          onReadingChange={handleReadingChange}
        />
        {!lodging && (
          <Button variant="ghost" onClick={draft.addLodging}>
            숙소 직접 입력
          </Button>
        )}
      </fieldset>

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
          <p className={styles.hint}>잘못 읽은 글자가 없는지 예약과 비교해 주세요.</p>
          <Button variant="primary" type="submit" disabled={readingCount > 0}>
            일정에 넣기
          </Button>
        </div>
      )}
    </form>
  );
}
