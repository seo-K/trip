import { isAppleMobile } from '../utils/device.js';
import { todayISO } from '../utils/date.js';

function download(file) {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  document.body.append(link);
  link.click();
  link.remove();
  // 바로 지우면 저장을 시작하지 못하는 브라우저가 있다.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/**
 * 백업 내용을 파일로 저장한다. 아이폰은 홈 화면 앱에서 내려받기가 안 될 수 있어 공유 창을 연다.
 *
 * @returns {Promise<boolean>} 저장을 넘겼는지. 공유 창을 그냥 닫으면 false
 */
export async function saveBackupFile(text) {
  const file = new File([text], `쩌리바-일정-${todayISO()}.json`, { type: 'application/json' });
  if (isAppleMobile() && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return true;
    } catch (error) {
      if (error.name === 'AbortError') return false;
    }
  }
  download(file);
  return true;
}
