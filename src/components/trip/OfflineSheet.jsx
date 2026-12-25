import { useState } from 'react';
import { getCity } from '../../data/cities.js';
import { encodeTrip } from '../../data/transfer.js';
import { hasMapFile, mapFileBytes } from '../../offline/offlineMaps.js';
import { isAppleMobile, isInstalledApp } from '../../utils/device.js';
import ActionButton from '../ui/ActionButton.jsx';
import CopyButton from '../ui/CopyButton.jsx';
import Icon from '../ui/Icon.jsx';
import Sheet from '../ui/Sheet.jsx';
import styles from './OfflineSheet.module.css';

const RADIUS = 32;
const LENGTH = 2 * Math.PI * RADIUS;

function ProgressRing({ percent }) {
  return (
    <div
      className={styles.ring}
      role="progressbar"
      aria-label="저장 진행률"
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <svg viewBox="0 0 72 72" aria-hidden="true">
        <circle className={styles.track} cx="36" cy="36" r={RADIUS} />
        <circle
          className={styles.bar}
          cx="36"
          cy="36"
          r={RADIUS}
          strokeDasharray={LENGTH}
          strokeDashoffset={LENGTH * (1 - percent / 100)}
        />
      </svg>
      <strong>{percent}%</strong>
    </div>
  );
}

function ItemList({ cityId, failed }) {
  const covered = hasMapFile(cityId);
  const size = covered ? `${Math.round(mapFileBytes(cityId) / 1_000_000)}MB` : '없음';
  const items = [
    { icon: 'list', name: '일정', status: '1MB 미만' },
    { icon: 'map', name: `${getCity(cityId)?.name ?? '도시'} 지도`, status: size, off: !covered },
  ];
  return (
    <>
      <h2 className={styles.title}>오프라인에서 보기</h2>
      <ul className={styles.items}>
        {items.map(({ icon, name, status, off }) => (
          <li key={name}>
            <span className={`${styles.tile} ${off ? styles.off : ''}`}>
              <Icon name={icon} weight={1.9} />
            </span>
            <strong>{name}</strong>
            <span className={styles.status}>{status}</span>
          </li>
        ))}
      </ul>
      {!covered && (
        <p className={styles.note}>이 도시는 아직 오프라인 지도가 없어 일정만 저장됩니다. 인터넷이 없으면 지도는 나오지 않습니다.</p>
      )}
      {failed && (
        <p className={styles.error} role="alert">
          저장하지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 주세요.
        </p>
      )}
    </>
  );
}

/** 아이폰은 사파리와 홈 화면 앱의 저장 공간이 달라 일정을 옮겨야 한다. */
function HomeScreenGuide({ trip }) {
  return (
    <>
      <h2 className={styles.title}>홈 화면에 추가</h2>
      <ol className={styles.steps}>
        <li>
          <strong>일정 복사</strong>
          <CopyButton text={encodeTrip(trip)} title="일정 복사" />
        </li>
        <li>
          <strong>공유 버튼에서 홈 화면에 추가</strong>
          <Icon name="share" size={28} weight={1.8} />
        </li>
        <li>
          <strong>홈 화면에서 열어 붙여넣기</strong>
        </li>
      </ol>
    </>
  );
}

/** @param {{trip: object, offline: ReturnType<typeof import('../../offline/useOfflineSave.js').useOfflineSave>, onClose: () => void}} props */
export default function OfflineSheet({ trip, offline, onClose }) {
  const { status, percent, save, cancel } = offline;
  const [guide, setGuide] = useState(false);
  const covered = hasMapFile(trip.cityId);
  const needsGuide = isAppleMobile() && !isInstalledApp();

  if (guide) {
    return (
      <Sheet label="홈 화면에 추가" onClose={onClose}>
        <HomeScreenGuide trip={trip} />
        <ActionButton look="plain" className={styles.last} onClick={onClose}>
          닫기
        </ActionButton>
      </Sheet>
    );
  }

  const close = () => {
    if (status === 'saving') cancel();
    onClose();
  };

  return (
    <Sheet label="오프라인에서 보기" onClose={close}>
      {status === 'saving' && (
        <div className={styles.center} role="status">
          <ProgressRing percent={percent} />
          <h2 className={styles.title}>저장 중</h2>
        </div>
      )}
      {status === 'saved' && (
        <div className={styles.center} role="status">
          <span className={styles.saved}>
            <Icon name="check" size={38} weight={2.6} />
          </span>
          <h2 className={styles.title}>{covered ? '저장 완료' : '일정만 저장됨'}</h2>
          {!covered && <p className={styles.note}>인터넷이 없으면 지도는 나오지 않습니다.</p>}
        </div>
      )}
      {(status === 'idle' || status === 'failed') && (
        <>
          <ItemList cityId={trip.cityId} failed={status === 'failed'} />
          <ActionButton look="fill" className={styles.last} onClick={save}>
            {covered ? '저장' : '일정만 저장'}
          </ActionButton>
        </>
      )}
      {status === 'saved' ? (
        <ActionButton
          look="fill"
          className={styles.last}
          onClick={needsGuide ? () => setGuide(true) : onClose}
        >
          {needsGuide ? '홈 화면에 추가' : '확인'}
        </ActionButton>
      ) : (
        <ActionButton look="plain" className={styles.last} onClick={close}>
          {status === 'saving' ? '취소' : '나중에'}
        </ActionButton>
      )}
    </Sheet>
  );
}
