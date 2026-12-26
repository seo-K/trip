import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { isWalkable } from '../../data/geo.js';
import { buildNavigation } from '../../utils/amapLinks.js';
import { amapStoreUrl, phoneSystem } from '../../utils/device.js';
import { useOnline } from '../../utils/useOnline.js';
import styles from './NavigationLink.module.css';

/** 앱이 열렸다면 이 안에 브라우저가 뒤로 물러난다. */
const OPEN_WAIT_MS = 2500;
const HELP_MS = 10_000;

/** 앱을 연 뒤에도 화면이 그대로면 다른 방법을 알려준다. 브라우저는 앱이 설치됐는지 알려 주지 않는다. */
function useOpenHelp() {
  const [visible, setVisible] = useState(false);
  const timer = useRef(null);

  useEffect(() => {
    const cancel = () => {
      if (!document.hidden) return;
      clearTimeout(timer.current);
      setVisible(false);
    };
    document.addEventListener('visibilitychange', cancel);
    return () => {
      clearTimeout(timer.current);
      document.removeEventListener('visibilitychange', cancel);
    };
  }, []);

  const watch = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setVisible(true);
      timer.current = setTimeout(() => setVisible(false), HELP_MS);
    }, OPEN_WAIT_MS);
  };
  return { visible, watch };
}

/**
 * 고덕지도에서 목적지까지 길찾기를 여는 링크. 폰에서는 앱을 바로 연다.
 * 「打车」는 앱 안에서 눌러야 한다. 택시 호출 딥링크는 공개된 게 없다.
 *
 * @param {{spot: object, from?: object, as?: React.ElementType}} props
 *   from: 앞 장소. 걸어갈 만한 거리면 도보 길찾기를 연다. 나머지는 링크에 그대로 넘긴다
 */
export default function NavigationLink({ spot, from, as: Link = 'a', ...rest }) {
  const online = useOnline();
  const help = useOpenHelp();
  const walk = isWalkable(from, spot);
  const link = buildNavigation(spot, phoneSystem(), walk ? 'walk' : 'car');
  if (!link || (!link.opensApp && !online)) return null;

  const target = link.opensApp ? { target: undefined, onClick: help.watch } : { target: '_blank' };
  return (
    <>
      <Link href={link.href} rel="noreferrer" {...target} {...rest}>
        {walk ? '도보 길찾기' : '택시 · 길찾기'}
      </Link>
      {help.visible &&
        createPortal(
          <p className={styles.help} role="status">
            <span>앱이 안 열리나요?</span>
            <a href={link.webUrl} target="_blank" rel="noreferrer">
              웹으로 열기
            </a>
            <a href={amapStoreUrl()} target="_blank" rel="noreferrer">
              앱 받기
            </a>
          </p>,
          document.body,
        )}
    </>
  );
}
