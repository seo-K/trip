import { buildLocalText } from '../../utils/amapLinks.js';
import CopyButton from './CopyButton.jsx';
import NavigationLink from './NavigationLink.jsx';
import PlacePhotos from './PlacePhotos.jsx';
import styles from './PlaceInfo.module.css';

/**
 * 펼친 장소의 현지 정보와 버튼. 중국어 지명은 기사에게 보여주는 줄이라 크게 쓴다.
 *
 * @param {{spot: object, photos?: object[], description?: string, metro?: string, notes?: string, children?: React.ReactNode}} props
 */
export default function PlaceInfo({ spot, photos, description, metro, notes, children }) {
  const localText = buildLocalText(spot);
  const address = spot.addressLocal || spot.address;

  return (
    <>
      <PlacePhotos name={spot.name} photos={photos} />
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
        <NavigationLink spot={spot} className={styles.taxiLink} />
        {children}
      </div>
    </>
  );
}
