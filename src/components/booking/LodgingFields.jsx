import { useEffect, useRef } from 'react';
import { useLodgingFinder } from '../../booking/useLodgingFinder.js';
import Button from '../ui/Button.jsx';
import LocationSearchInput from '../sidebar/LocationSearchInput.jsx';
import styles from './Booking.module.css';

const HANGUL = /[가-힣]/;

/** 숙소 이름, 위치, 체크인과 체크아웃. 중국어 이름이나 주소를 읽었으면 위치를 스스로 찾는다. */
export default function LodgingFields({ lodging, number, cityId, onChange, onRemove }) {
  const findLodging = useLodgingFinder();
  const latest = useRef({ lodging, onChange });
  useEffect(() => {
    latest.current = { lodging, onChange };
  });

  const pickLocation = (place) => {
    const { name } = latest.current.lodging;
    latest.current.onChange({
      // 한국어로 적힌 이름은 남기고, 잘못 읽었을 수 있는 중국어 이름은 바꾼다.
      name: HANGUL.test(name) ? name : place.name,
      nameLocal: place.nameLocal || place.name || '',
      addressLocal: place.addressLocal || place.address || '',
      address: place.address,
      lng: place.lng,
      lat: place.lat,
    });
  };

  useEffect(() => {
    let cancelled = false;
    if (latest.current.lodging.lng !== null) return undefined;
    findLodging(latest.current.lodging, cityId).then((place) => {
      // 검색하는 동안 사용자가 위치를 골랐으면 그대로 둔다.
      if (!cancelled && place && latest.current.lodging.lng === null) pickLocation(place);
    });
    return () => {
      cancelled = true;
    };
  }, [findLodging, cityId, lodging.nameLocal, lodging.addressLocal]);

  return (
    <section className={styles.item} aria-label={`숙소 ${number}`}>
      <label className={styles.field}>
        <span className={styles.label}>이름</span>
        <input
          className={styles.input}
          value={lodging.name}
          onChange={(e) => onChange({ name: e.target.value })}
          placeholder="숙소 이름"
        />
      </label>
      <div className={styles.row}>
        <label className={styles.field}>
          <span className={styles.label}>체크인</span>
          <input
            type="date"
            className={styles.input}
            value={lodging.checkIn}
            onChange={(e) => onChange({ checkIn: e.target.value })}
          />
        </label>
        <label className={styles.field}>
          <span className={styles.label}>체크아웃</span>
          <input
            type="date"
            className={styles.input}
            value={lodging.checkOut}
            onChange={(e) => onChange({ checkOut: e.target.value })}
          />
        </label>
      </div>
      <div className={styles.field}>
        <span className={styles.label}>위치</span>
        {lodging.nameLocal && (
          <p className={styles.found}>
            <span lang="zh">{lodging.nameLocal}</span>
            {lodging.lng === null && ' (지도에서 아직 찾지 못했습니다)'}
          </p>
        )}
        <LocationSearchInput value={lodging} cityId={cityId} onPick={pickLocation} canPickOnMap={false} />
      </div>
      <Button size="sm" variant="danger" className={styles.remove} onClick={onRemove}>
        이 숙소 빼기
      </Button>
    </section>
  );
}
