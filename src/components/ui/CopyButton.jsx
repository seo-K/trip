import { useCopy } from '../../utils/useCopy.js';
import styles from './CopyButton.module.css';

/**
 * 텍스트를 복사하고 잠깐 결과를 보여주는 버튼.
 *
 * @param {{text: string, label?: string, title?: string}} props
 */
export default function CopyButton({ text, label = '복사', title }) {
  const { state, copy } = useCopy(text);

  return (
    <button
      type="button"
      className={`${styles.button} ${state === 'copied' ? styles.copied : ''} ${
        state === 'failed' ? styles.failed : ''
      }`}
      onClick={copy}
      title={title ?? '중국어 지명·주소 복사'}
    >
      {state === 'copied' ? '복사됨' : state === 'failed' ? '복사 실패' : label}
    </button>
  );
}
