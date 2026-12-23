import { loadBitmap } from '../utils/image.js';

const LANGUAGES = ['kor', 'chi_sim', 'eng'];
/** 글자가 너무 작거나 크면 잘 읽지 못한다. 휴대전화 캡처 폭 정도로 맞춘다. */
const TARGET_WIDTH = { min: 1000, max: 1600 };
/** iOS에서 캔버스를 만들 수 있는 크기 */
const MAX_PIXELS = 16_000_000;

/** 어두운 화면인지 평균 밝기로 판단한다. */
function isDark(canvas) {
  const sample = document.createElement('canvas');
  sample.width = 16;
  sample.height = 16;
  const context = sample.getContext('2d');
  context.drawImage(canvas, 0, 0, 16, 16);
  const { data } = context.getImageData(0, 0, 16, 16);
  let sum = 0;
  for (let i = 0; i < data.length; i += 4) sum += data[i] + data[i + 1] + data[i + 2];
  return sum / (16 * 16 * 3) < 110;
}

async function toCanvas(file) {
  const bitmap = await loadBitmap(file);
  const { width, height } = bitmap;
  const targetWidth = Math.min(Math.max(width, TARGET_WIDTH.min), TARGET_WIDTH.max);
  const scale = Math.min(targetWidth / width, Math.sqrt(MAX_PIXELS / (width * height)));

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const context = canvas.getContext('2d');
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.imageSmoothingQuality = 'high';
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();

  if (isDark(canvas)) {
    // 밝은 바탕에 어두운 글자일 때 가장 잘 읽으므로 색을 뒤집는다.
    context.globalCompositeOperation = 'difference';
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  return canvas;
}

/** 앞서 시작한 읽기. 휴대전화 메모리를 아끼려고 한 번에 하나만 읽는다. */
let previousRead = Promise.resolve();

/**
 * 사진 속 글자를 이 기기 안에서 읽는다. 사진은 어디로도 보내지 않는다.
 * 인식 프로그램은 처음 쓸 때만 받는다.
 *
 * @param {File[]} files
 * @param {(progress: {stage: 'load'|'read', ratio: number}) => void} onProgress
 * @returns {Promise<string[]>} 사진마다 읽은 글자
 */
export function readImageTexts(files, onProgress) {
  const current = previousRead.then(() => recognize(files, onProgress));
  previousRead = current.catch(() => {});
  return current;
}

async function recognize(files, onProgress) {
  const { createWorker, OEM } = await import('tesseract.js');
  let done = 0;
  const worker = await createWorker(LANGUAGES, OEM.LSTM_ONLY, {
    workerPath: `${__OCR_BASE__}/worker.min.js`,
    corePath: __OCR_BASE__,
    langPath: __OCR_BASE__,
    workerBlobURL: false,
    // 받은 파일은 서비스 워커가 저장한다.
    cacheMethod: 'none',
    logger: ({ status, progress }) => {
      if (status === 'recognizing text') onProgress({ stage: 'read', ratio: (done + progress) / files.length });
    },
  });

  try {
    const texts = [];
    for (const file of files) {
      const { data } = await worker.recognize(await toCanvas(file));
      texts.push(data.text);
      done += 1;
    }
    return texts;
  } finally {
    await worker.terminate();
  }
}
