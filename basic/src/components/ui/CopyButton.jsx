import { useEffect, useRef, useState } from 'react';
import { copyText } from '../../utils/amapLinks.js';
import styles from './CopyButton.module.css';

/**
 * 텍스트를 복사하고 잠깐 결과를 보여주는 버튼.
 *
 * @param {{text: string, label?: string, title?: string}} props
 */
export default function CopyButton({ text, label = '복사', title }) {
  const [state, setState] = useState('idle'); // 'idle' | 'copied' | 'failed'
  const timerRef = useRef(null);

  // 복사 직후 언마운트되면(카드 삭제 등) 타이머가 남지 않도록 정리한다.
  useEffect(() => () => clearTimeout(timerRef.current), []);

  const handleClick = async () => {
    const ok = await copyText(text);
    setState(ok ? 'copied' : 'failed');
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setState('idle'), 1500);
  };

  return (
    <button
      type="button"
      className={`${styles.button} ${state === 'copied' ? styles.copied : ''} ${
        state === 'failed' ? styles.failed : ''
      }`}
      onClick={handleClick}
      title={title ?? '중국어 지명·주소 복사'}
    >
      {state === 'copied' ? '복사됨' : state === 'failed' ? '복사 실패' : label}
    </button>
  );
}
