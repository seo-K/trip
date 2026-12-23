import { buildNavigationUrl, buildLocalText } from '../../utils/amapLinks.js';
import CopyButton from './CopyButton.jsx';
import styles from './PlaceInfo.module.css';

/**
 * 펼친 장소의 현지 정보와 버튼. 중국어 지명은 기사에게 보여주는 줄이라 크게 쓴다.
 *
 * @param {{spot: object, description?: string, metro?: string, notes?: string, children?: React.ReactNode}} props
 */
export default function PlaceInfo({ spot, description, metro, notes, children }) {
  const navUrl = buildNavigationUrl(spot);
  const localText = buildLocalText(spot);
  const address = spot.addressLocal || spot.address;

  return (
    <>
      <p className={styles.local} lang="zh-CN">
        {spot.nameLocal || spot.name}
      </p>
      {address && (
        <p className={styles.address} lang="zh-CN">
          {address}
        </p>
      )}
      {description && <p className={styles.text}>{description}</p>}
      {metro && <p className={styles.text}>{metro}</p>}
      {notes && <p className={`${styles.text} ${styles.notes}`}>{notes}</p>}
      <div className={styles.actions}>
        {localText && <CopyButton text={localText} label="중국어 복사" />}
        {navUrl && (
          // 고덕 앱이 목적지가 설정된 길찾기 화면으로 열린다. 「打车」는
          // 앱 안에서 눌러야 한다 — 택시 호출 딥링크는 공개된 게 없다.
          <a
            className={styles.taxiLink}
            href={navUrl}
            target="_blank"
            rel="noreferrer"
            title="고덕 지도에서 목적지로 길찾기 (앱에서 打车 선택)"
          >
            택시 · 길찾기
          </a>
        )}
        {children}
      </div>
    </>
  );
}
