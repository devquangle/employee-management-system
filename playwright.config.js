import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  /* Chạy tuần tự vì tất cả E2E test đều dùng chung một file db.json (tránh xung đột dữ liệu) */
  workers: 1,
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    }
  ],
  /* Tự động khởi chạy cả Vite và JSON Server trước khi chạy E2E Tests */
  webServer: [
    {
      command: 'npm run dev',
      url: 'http://localhost:5173',
      reuseExistingServer: true,
      timeout: 10000,
    },
    {
      command: 'npm run server',
      url: 'http://localhost:3000/employees',
      reuseExistingServer: true,
      timeout: 10000,
    }
  ],
});
