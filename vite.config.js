import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { OCR_BASE, ocrAssets } from './vite/ocrAssets.js';

// https://vite.dev/config/
export default defineConfig({
  // AMAP_KEY는 브라우저에 공개되는 값이다. 보안 키(AMAP_SECURITY_CODE)는 여기서 읽지 않는다.
  define: {
    __AMAP_KEY__: JSON.stringify(process.env.AMAP_KEY?.trim() ?? ''),
    __OCR_BASE__: JSON.stringify(OCR_BASE),
  },
  worker: { format: 'es' },
  plugins: [
    react(),
    ocrAssets(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: '쩌리바 - 중국 여행 일정',
        short_name: '쩌리바',
        description: '추천 코스를 담거나 직접 짜는 중국 여행 일정',
        lang: 'ko',
        display: 'standalone',
        start_url: '/',
        background_color: '#ffffff',
        theme_color: '#ffffff',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // 화면과 지도 글꼴은 첫 방문 때 저장한다.
        // 도시 지도(pmtiles)는 "오프라인에서 보기"를 누르면 저장한다 (src/offline/mapFiles.js).
        globPatterns: ['**/*.{html,js,css,svg,png,webp,json,pbf}'],
        // 이 빌드 다음에 만들어지는 개편 전 화면은 저장하지 않는다.
        // 글자 인식 파일은 커서, 예약 사진을 처음 읽을 때 받아 저장한다.
        // 장소 사진은 본 것만 저장한다. "오프라인에서 보기"를 누르면 도시 전체를 저장한다.
        globIgnores: ['basic/**', 'ocr/**', 'places/**'],
        runtimeCaching: [
          {
            urlPattern: ({ sameOrigin, url }) => sameOrigin && url.pathname.startsWith('/places/'),
            handler: 'CacheFirst',
            options: { cacheName: 'place-photos', cacheableResponse: { statuses: [200] } },
          },
          {
            urlPattern: ({ sameOrigin, url }) => sameOrigin && url.pathname.startsWith('/ocr/'),
            handler: 'CacheFirst',
            options: { cacheName: 'ocr', cacheableResponse: { statuses: [200] } },
          },
        ],
        navigateFallbackDenylist: [/^\/basic(\/|$)/, /^\/_AMapService/, /^\/\.netlify/],
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
      },
    }),
  ],
  test: { include: ['tests/**/*.test.js'] },
});
