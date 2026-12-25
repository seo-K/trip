import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.jsx';
import { loadTrips } from './data/storage.js';
import { keepEarlierMap } from './offline/offlineSave.js';
import { reloadWhenIdle } from './utils/reloadWhenIdle.js';

import './styles/reset.css';
import './styles/tokens.css';
import './styles/map-overlays.css';

// 지도와 화면을 저장해 두어 인터넷 없이도 열리게 한다.
registerSW({ immediate: true, onNeedReload: reloadWhenIdle });
keepEarlierMap(loadTrips().trips);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
