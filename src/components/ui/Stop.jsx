import { useEffect, useRef } from 'react';
import { dayColor } from '../../amap/markerContent.js';
import styles from './Stop.module.css';

/**
 * 순서가 있는 장소 한 줄. 누르면 상세가 펼쳐진다. 추천 코스와 내 일정이 같이 쓴다.
 *
 * @param {{
 *   as?: string, number: React.ReactNode, name: string, nameLocal?: string,
 *   dayIndex?: number, filled?: boolean, muted?: boolean, active: boolean, onToggle: () => void,
 *   renderHandle?: (number: React.ReactNode) => React.ReactNode,
 *   summary?: React.ReactNode, tools?: React.ReactNode, extra?: React.ReactNode, children?: React.ReactNode,
 *   innerRef?: Function, style?: object, className?: string,
 * }} props
 */
export default function Stop({
  number,
  name,
  nameLocal,
  dayIndex = 0,
  filled = false,
  muted = false,
  active,
  onToggle,
  renderHandle = (badge) => badge,
  summary,
  tools,
  extra,
  children,
  innerRef,
  style,
  className = '',
}) {
  const itemRef = useRef(null);

  // 지도에서 핀을 누르면 목록의 같은 장소가 보이게 한다.
  useEffect(() => {
    if (active) itemRef.current?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const badge = (
    <span
      className={[styles.number, filled && styles.filled, muted && styles.muted]
        .filter(Boolean)
        .join(' ')}
    >
      {number}
    </span>
  );

  return (
    <li
      ref={(node) => {
        itemRef.current = node;
        innerRef?.(node);
      }}
      className={`${styles.stop} ${className}`}
      style={{ '--day-color': dayColor(dayIndex), ...style }}
    >
      {renderHandle(badge)}
      <button type="button" className={styles.open} onClick={onToggle} aria-expanded={active}>
        <span className={styles.name}>{name}</span>
        {nameLocal && nameLocal !== name && (
          <span className={styles.nameLocal} lang="zh-CN">
            {nameLocal}
          </span>
        )}
        {summary}
      </button>
      {tools && <div className={styles.tools}>{tools}</div>}
      {extra && <div className={styles.extra}>{extra}</div>}
      {active && children && <div className={styles.detail}>{children}</div>}
    </li>
  );
}
