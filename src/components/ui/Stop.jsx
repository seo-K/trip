import { useEffect, useRef } from 'react';
import { dayFill, dayTone } from '../../theme/themes.js';
import styles from './Stop.module.css';

/**
 * 순서가 있는 장소 한 줄. 누르면 상세가 펼쳐진다. 중국어 이름은 상세에 크게 나오므로 펼치면 줄에서 뺀다.
 *
 * @param {{
 *   as?: string, number: React.ReactNode, name: string, nameLocal?: string, image?: string,
 *   dayIndex?: number, filled?: boolean, active: boolean, onToggle: () => void,
 *   tools?: React.ReactNode, extra?: React.ReactNode, children?: React.ReactNode,
 * }} props
 */
export default function Stop({
  number,
  name,
  nameLocal,
  image,
  dayIndex = 0,
  filled = false,
  active,
  onToggle,
  tools,
  extra,
  children,
}) {
  const itemRef = useRef(null);

  // 지도에서 핀을 누르면 목록의 같은 장소가 보이게 한다.
  useEffect(() => {
    if (active) itemRef.current?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  return (
    <li
      ref={itemRef}
      className={styles.stop}
      style={{ '--day-color': dayTone(dayIndex), '--day-fill': dayFill(dayIndex) }}
    >
      <span className={`${styles.number} ${filled ? styles.filled : ''}`}>{number}</span>
      <button type="button" className={styles.open} onClick={onToggle} aria-expanded={active}>
        {image && !active && (
          <img className={styles.image} src={image} alt="" width="72" height="54" loading="lazy" />
        )}
        <span className={styles.names}>
          <span className={styles.name}>{name}</span>
          {nameLocal && nameLocal !== name && !active && (
            <span className={styles.nameLocal} lang="zh-CN">
              {nameLocal}
            </span>
          )}
        </span>
      </button>
      {tools && <div className={styles.tools}>{tools}</div>}
      {extra && <div className={styles.extra}>{extra}</div>}
      {active && children && <div className={styles.detail}>{children}</div>}
    </li>
  );
}
