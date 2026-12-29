import { useState } from 'react';
import { buildLocalText } from '../../utils/amapLinks.js';
import ClampedText from './ClampedText.jsx';
import CopyButton from './CopyButton.jsx';
import NavigationLink from './NavigationLink.jsx';
import PlacePhotos from './PlacePhotos.jsx';
import styles from './PlaceInfo.module.css';

/**
 * 펼친 장소의 현지 정보와 버튼. 중국어 지명은 기사에게 보여주는 줄이라 크게 쓴다.
 * 사진이 있으면 이름과 설명을 사진 위에 올려 폰 한 화면에 들어오게 한다.
 * 주소는 보여주지 않고 중국어 복사에만 넣는다.
 *
 * @param {{spot: object, photos?: object[], description?: string, metro?: string}} props
 */
export default function PlaceInfo({ spot, photos, description, metro }) {
  const [open, setOpen] = useState(false);
  const localText = buildLocalText(spot);
  const localName = (
    <p className={styles.local} lang="zh-CN">
      {spot.nameLocal || spot.name}
    </p>
  );

  return (
    <>
      <PlacePhotos
        name={spot.name}
        photos={photos}
        className={styles.photos}
        title={localName}
        fallback={
          <>
            {localName}
            {description && !open && <p className={styles.text}>{description}</p>}
          </>
        }
      >
        {description && !open && (
          <ClampedText moreLabel={`${spot.name} 설명 더 보기`} onMore={() => setOpen(true)}>
            {description}
          </ClampedText>
        )}
      </PlacePhotos>
      {open && (
        <>
          <p className={styles.text}>{description}</p>
          <button type="button" className={styles.less} onClick={() => setOpen(false)} aria-expanded="true">
            접기
          </button>
        </>
      )}
      {metro && <p className={styles.text}>{metro}</p>}
      <div className={styles.actions}>
        {localText && <CopyButton text={localText} label="중국어 복사" />}
        <NavigationLink spot={spot} className={styles.taxiLink} />
      </div>
    </>
  );
}
