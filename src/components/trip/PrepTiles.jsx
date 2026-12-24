import { useState } from 'react';
import { amapStoreUrl } from '../../utils/device.js';
import Icon from '../ui/Icon.jsx';
import styles from './PrepTiles.module.css';

const AMAP_KEY = 'trip-app:v1:amapInstalled';

/** 앱을 받는 곳을 열었는지 기억한다. 브라우저는 실제로 설치됐는지 알려 주지 않는다. */
function useAmapInstall() {
  const [opened, setOpened] = useState(() => localStorage.getItem(AMAP_KEY) === '1');
  const open = () => {
    window.open(amapStoreUrl(), '_blank', 'noreferrer');
    localStorage.setItem(AMAP_KEY, '1');
    setOpened(true);
  };
  return { opened, open };
}

/** 출발 전에 챙길 것. */
export default function PrepTiles({ offlineSaved, onOffline, booked, onBooking, arrivalFilled, onArrival }) {
  const amap = useAmapInstall();
  const tiles = [
    { name: '오프라인에서 보기', done: offlineSaved, todo: '저장', finished: '저장됨', open: onOffline },
    { name: '고덕지도 앱', done: amap.opened, todo: '설치', finished: '열어 봄', open: amap.open },
    { name: '항공권과 숙소', done: booked, todo: '넣기', finished: '넣음', open: onBooking },
    { name: '입국신고서', done: arrivalFilled, todo: '채우기', finished: '채움', open: onArrival },
  ];

  return (
    <ul className={styles.tiles} aria-label="출발 준비">
      {tiles.map(({ name, done, todo, finished, open }) => (
        <li key={name}>
          <button type="button" className={`${styles.tile} ${done ? styles.done : ''}`} onClick={open}>
            <span>{name}</span>
            <span className={styles.state}>
              {done && <Icon name="check" size={17} weight={3} />}
              {done ? finished : todo}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
