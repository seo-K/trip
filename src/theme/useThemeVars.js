import { useLayoutEffect } from 'react';
import { themeVars } from './themes.js';

/** 고른 테마를 화면 전체에 입힌다. 지도 위의 핀은 React 밖에 있어 문서 전체에 건다. */
export function useThemeVars(theme) {
  useLayoutEffect(() => {
    for (const [name, value] of Object.entries(themeVars(theme))) {
      document.documentElement.style.setProperty(name, value);
    }
  }, [theme]);
}
