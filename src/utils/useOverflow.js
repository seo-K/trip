import { useLayoutEffect, useRef, useState } from 'react';

/** 줄 수를 제한한 글이 잘렸는지 알려준다. 폭이 바뀌면 다시 잰다. */
export function useOverflow() {
  const ref = useRef(null);
  const [overflowing, setOverflowing] = useState(false);

  useLayoutEffect(() => {
    const el = ref.current;
    const measure = () => setOverflowing(el.scrollHeight > el.clientHeight + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, overflowing };
}
