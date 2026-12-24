import { useEffect, useRef, useState } from 'react';
import { copyText } from './amapLinks.js';

/**
 * 텍스트를 복사하고 잠깐 결과를 알려준다.
 *
 * @param {string} text
 * @returns {{state: 'idle'|'copied'|'failed', copy: () => Promise<boolean>}}
 */
export function useCopy(text) {
  const [state, setState] = useState('idle');
  const timerRef = useRef(null);

  // 복사 직후 언마운트되면(카드 삭제 등) 타이머가 남지 않도록 정리한다.
  useEffect(() => () => clearTimeout(timerRef.current), []);

  const copy = async () => {
    const ok = await copyText(text);
    setState(ok ? 'copied' : 'failed');
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setState('idle'), 1500);
    return ok;
  };

  return { state, copy };
}
