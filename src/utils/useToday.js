import { useEffect, useState } from 'react';
import { todayISO } from './date.js';

/** 오늘 날짜. 앱을 켜 둔 채 날이 바뀌면 화면을 다시 볼 때 갱신한다. */
export function useToday() {
  const [today, setToday] = useState(todayISO);
  useEffect(() => {
    const update = () => setToday(todayISO());
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);
  return today;
}
