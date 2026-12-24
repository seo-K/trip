import { useEffect, useRef, useState } from 'react';

const START_PX = 6;
const SNAP_PX = 60;
const PHONE = '(max-width: 860px)';
const IGNORED = 'nav, input, textarea, select';

/** 손가락이 닿은 곳에서 패널까지, 이미 아래로 스크롤된 영역이 있는지. */
function isScrolled(target, panel) {
  if (window.scrollY > 0) return true;
  for (let el = target; el && el !== panel; el = el.parentElement) {
    if (el.scrollTop > 0) return true;
  }
  return false;
}

/**
 * 폰에서 목록을 맨 위에서 아래로 끌면 지도를 펼치고, 위로 끌면 되돌린다.
 *
 * @param {React.RefObject<HTMLElement>} panelRef 끌 수 있는 패널
 * @param {{enabled: boolean, open: boolean, onChange: (open: boolean) => void}} options
 * @returns {number|null} 끌고 있는 거리(px). 끌고 있지 않으면 null
 */
export function useMapPull(panelRef, { enabled, open, onChange }) {
  const [offset, setOffset] = useState(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    const panel = panelRef.current;
    if (!enabled || !panel) return undefined;
    let start = null;
    let distance = 0;
    let dragging = false;

    const reset = () => {
      start = null;
      distance = 0;
      dragging = false;
      setOffset(null);
    };

    const onStart = (event) => {
      const usable =
        event.touches.length === 1 &&
        window.matchMedia(PHONE).matches &&
        !event.target.closest(IGNORED) &&
        !panel.querySelector('[role="dialog"]') &&
        (open || !isScrolled(event.target, panel));
      const { clientX, clientY } = event.touches[0];
      start = usable ? { x: clientX, y: clientY } : null;
    };

    const onMove = (event) => {
      if (!start) return;
      const dx = event.touches[0].clientX - start.x;
      const dy = event.touches[0].clientY - start.y;
      const pull = open ? -dy : dy;
      if (!dragging) {
        // 옆으로 넘기거나 반대로 끄는 동작은 원래 스크롤에 맡긴다.
        if (Math.abs(dx) > Math.abs(dy) || pull < 0) {
          start = null;
          return;
        }
        dragging = pull > START_PX;
      }
      // 첫 움직임부터 막아야 아이폰에서 화면이 함께 끌리지 않는다.
      if (event.cancelable) event.preventDefault();
      if (!dragging) return;
      distance = Math.max(0, pull);
      setOffset(open ? -distance : distance);
    };

    const onEnd = () => {
      if (dragging && distance > SNAP_PX) onChangeRef.current(!open);
      reset();
    };

    panel.addEventListener('touchstart', onStart, { passive: true });
    panel.addEventListener('touchmove', onMove, { passive: false });
    panel.addEventListener('touchend', onEnd);
    panel.addEventListener('touchcancel', reset);
    return () => {
      panel.removeEventListener('touchstart', onStart);
      panel.removeEventListener('touchmove', onMove);
      panel.removeEventListener('touchend', onEnd);
      panel.removeEventListener('touchcancel', reset);
    };
  }, [panelRef, enabled, open]);

  return offset;
}
