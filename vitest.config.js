import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Loại trừ thư mục tests/e2e để tránh quét nhầm các file spec của Playwright
    exclude: ['**/node_modules/**', '**/tests/e2e/**'],
  },
});
