import { createReadStream, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
const packageDir = (name) => dirname(require.resolve(`${name}/package.json`));

const { version } = require('tesseract.js/package.json');
const LANGUAGES = ['kor', 'chi_sim', 'eng'];
const CORES = ['lstm', 'simd-lstm', 'relaxedsimd-lstm'];

/** 버전을 주소에 넣어, 버전을 올리면 저장된 옛 파일을 쓰지 않게 한다. */
export const OCR_BASE = `/ocr/${version}`;

const FILES = new Map([
  ['worker.min.js', join(packageDir('tesseract.js'), 'dist/worker.min.js')],
  ...CORES.map((core) => {
    const file = `tesseract-core-${core}.wasm.js`;
    return [file, join(packageDir('tesseract.js-core'), file)];
  }),
  ...LANGUAGES.map((language) => {
    const file = `${language}.traineddata.gz`;
    return [file, join(packageDir(`@tesseract.js-data/${language}`), '4.0.0_best_int', file)];
  }),
]);

/**
 * 글자 인식 파일을 우리 사이트에서 직접 제공한다. 기본값인 외부 CDN은 중국에서
 * 막힐 수 있고, 크기가 커서 저장소에 넣지 않고 npm 패키지에서 복사한다.
 */
export function ocrAssets() {
  return {
    name: 'ocr-assets',
    configureServer(server) {
      server.middlewares.use(OCR_BASE, (req, res, next) => {
        const path = FILES.get(req.url.slice(1).split('?')[0]);
        if (!path) return next();
        res.setHeader('Content-Type', path.endsWith('.js') ? 'text/javascript' : 'application/octet-stream');
        return createReadStream(path).pipe(res);
      });
    },
    generateBundle() {
      for (const [file, path] of FILES) {
        this.emitFile({ type: 'asset', fileName: `${OCR_BASE.slice(1)}/${file}`, source: readFileSync(path) });
      }
    },
  };
}
