import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// 개편 전 쩌리바. /basic/ 경로에서 그대로 열어 비교할 수 있게 보관한다.
export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  base: '/basic/',
  envDir: '..',
  build: { outDir: '../dist/basic', emptyOutDir: true },
  plugins: [react()],
});
