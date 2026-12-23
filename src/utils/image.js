const MAX_DIMENSION = 1600;
const JPEG_QUALITY = 0.8;

/**
 * Downscales an image File to at most `maxDim` on its longest side and re-encodes
 * it as JPEG. Phone photos are often 4000px / several MB; storing them raw would
 * waste space and slow thumbnail rendering.
 *
 * @param {File} file
 * @returns {Promise<Blob>}
 */
export async function downscaleImage(file, maxDim = MAX_DIMENSION, quality = JPEG_QUALITY) {
  const bitmap = await loadBitmap(file);
  try {
    const { width, height } = bitmap;
    const scale = Math.min(1, maxDim / Math.max(width, height));

    // Already small enough and already a JPEG — no point re-encoding it.
    if (scale === 1 && file.type === 'image/jpeg') return file;

    const targetW = Math.max(1, Math.round(width * scale));
    const targetH = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(bitmap, 0, 0, targetW, targetH);

    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', quality),
    );
    // toBlob can hand back null if encoding fails; fall back to the original file.
    return blob ?? file;
  } finally {
    bitmap.close?.();
  }
}

/** createImageBitmap where available, else an <img> + object URL fallback. */
export async function loadBitmap(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(file);
    } catch {
      // Fall through to the <img> path (some browsers reject certain formats).
    }
  }
  return await new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('이미지를 읽을 수 없습니다.'));
    };
    img.src = url;
  });
}

/** True when the file looks like an image we can render. */
export function isImageFile(file) {
  return file && file.type.startsWith('image/');
}
