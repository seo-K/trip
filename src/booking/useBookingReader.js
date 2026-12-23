import { useCallback, useEffect, useRef, useState } from 'react';
import { isImageFile } from '../utils/image.js';
import { todayISO } from '../utils/date.js';
import { mergeBookings, parseBooking } from './parseBooking.js';
import { readImageTexts } from './readImageText.js';

const IDLE = { status: 'idle', stage: 'load', ratio: 0 };

/**
 * 예약 사진을 읽어 항공편과 숙소를 찾는다.
 * @returns {{status: 'idle'|'reading'|'error', stage: 'load'|'read', ratio: number, read: Function}}
 */
export function useBookingReader() {
  const [state, setState] = useState(IDLE);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  /** 읽은 결과와 인식한 글자를 돌려준다. 읽지 못했거나 창을 닫았으면 null이다. */
  const read = useCallback(async (fileList) => {
    const update = (next) => mounted.current && setState(next);
    const files = [...fileList].filter(isImageFile);
    if (files.length === 0) {
      update({ ...IDLE, status: 'error' });
      return null;
    }

    update({ ...IDLE, status: 'reading' });
    try {
      const texts = await readImageTexts(files, (progress) => update({ status: 'reading', ...progress }));
      update(IDLE);
      if (!mounted.current) return null;
      return {
        booking: mergeBookings(texts.map((text) => parseBooking(text, todayISO()))),
        text: texts.join('\n').trim(),
      };
    } catch (error) {
      console.error('[useBookingReader] 예약 사진 읽기 실패', error);
      update({ ...IDLE, status: 'error' });
      return null;
    }
  }, []);

  return { ...state, read };
}
