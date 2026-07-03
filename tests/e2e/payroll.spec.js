/**
 * ============================================================
 *  E2E TEST: payroll.spec.js
 *  File: tests/e2e/payroll.spec.js
 * ============================================================
 *
 *  Yêu cầu chạy trước khi test:
 *    1. JSON Server:  npm run server   (port 3000)
 *    2. Vite dev:     npm run dev      (port 5173)
 *    (Playwright tự khởi chạy cả 2 qua playwright.config.js)
 *
 *  Chạy test bằng lệnh:
 *    npm run test:e2e
 *  hoặc:
 *    npx playwright test tests/e2e/payroll.spec.js
 * ============================================================
 */

import { test, expect } from '@playwright/test';
import { parseCurrency } from '../../src/js/utils.js';

test.describe.serial('E2E - Quản lý Bảng lương', () => {

    test.beforeEach(async ({ page }) => {
        await page.goto('/payroll.html');
    });

    // ────────────────────────────────────────────
    //  E2E07: Kiểm tra tiêu đề trang
    // ────────────────────────────────────────────
    test('E2E07 - Mở trang và kiểm tra tiêu đề "Lập Bảng lương"', async ({ page }) => {
        const heading = page.locator('h2');
        await expect(heading).toContainText('Lập bảng lương');

        // Trạng thái ban đầu: hiển thị empty state
        await expect(page.locator('#payroll-empty-state')).toBeVisible();
        await expect(page.locator('#payroll-details-container')).not.toBeVisible();
    });

    // ────────────────────────────────────────────
    //  E2E08: Tạo bảng lương cho tháng mới
    // ────────────────────────────────────────────
    test('E2E08 - Tạo bảng lương tháng 12/2099 thành công', async ({ page }) => {
        // Chọn tháng 12, năm 2099 (không bị trùng)
        await page.selectOption('#payroll-month-select', '12');
        await page.fill('#payroll-year-input', '2099');

        // Bấm Tạo bảng lương
        await page.click('#create-payroll-button');

        // Chờ API trả về
        await page.waitForTimeout(1000);

        // Khu vực chi tiết bảng lương phải xuất hiện
        await expect(page.locator('#payroll-details-container')).toBeVisible();
        await expect(page.locator('#payroll-empty-state')).not.toBeVisible();

        // Trạng thái phải là DRAFT
        const badge = page.locator('[data-testid="payroll-status"]');
        await expect(badge).toHaveText('DRAFT');

        // Phải có ít nhất 1 dòng nhân viên trong bảng
        const rows = page.locator('#payroll-table-body tr');
        const count = await rows.count();
        expect(count).toBeGreaterThanOrEqual(1);
    });

    // ────────────────────────────────────────────
    //  E2E09: Không cho tạo trùng tháng/năm
    // ────────────────────────────────────────────
    test('E2E09 - Không cho tạo bảng lương trùng tháng 12/2099', async ({ page }) => {
        await page.selectOption('#payroll-month-select', '12');
        await page.fill('#payroll-year-input', '2099');

        // Tạo lại cùng tháng
        await page.click('#create-payroll-button');
        await page.waitForTimeout(1000);

        // Kiểm tra thông báo lỗi
        const msg = page.locator('.swal2-container');
        await expect(msg).toBeVisible();
        await expect(msg).toContainText('đã tồn tại');
    });

    // ────────────────────────────────────────────
    //  E2E10: Nhập ngày công → tính lại lương
    // ────────────────────────────────────────────
    test('E2E10 - Nhập ngày công và hệ thống tính lại lương', async ({ page }) => {
        // Tải bảng lương tháng 12/2099 đã tạo ở E2E08
        await page.selectOption('#payroll-month-select', '12');
        await page.fill('#payroll-year-input', '2099');
        await page.click('#load-payroll-button');
        await page.waitForTimeout(1000);

        // Lấy giá trị net salary ban đầu (26 ngày công)
        const netCell = page.locator('[data-testid="net-salary-NV001"]');
        const netBefore = parseCurrency(await netCell.textContent());

        // Thay đổi ngày công từ 26 xuống 20
        const inputDays = page.locator('[data-testid="actual-working-days-NV001"]');
        await inputDays.fill('20');

        // Chờ tính toán
        await page.waitForTimeout(300);

        // Net salary phải thay đổi (giảm)
        const netAfter = parseCurrency(await netCell.textContent());
        expect(netAfter).toBeLessThan(netBefore);
    });

    // ────────────────────────────────────────────
    //  E2E11: Nhập thưởng → lương thực nhận tăng
    // ────────────────────────────────────────────
    test('E2E11 - Nhập thưởng và lương thực nhận tăng', async ({ page }) => {
        // Tải bảng lương
        await page.selectOption('#payroll-month-select', '12');
        await page.fill('#payroll-year-input', '2099');
        await page.click('#load-payroll-button');
        await page.waitForTimeout(1000);

        // Lấy net salary hiện tại
        const netCell = page.locator('[data-testid="net-salary-NV001"]');
        const netBefore = parseCurrency(await netCell.textContent());

        // Nhập thưởng 2.000.000
        const inputBonus = page.locator('[data-testid="bonus-NV001"]');
        await inputBonus.fill('2000000');
        await page.waitForTimeout(300);

        // Net salary phải tăng
        const netAfter = parseCurrency(await netCell.textContent());
        expect(netAfter).toBeGreaterThan(netBefore);
    });

    // ────────────────────────────────────────────
    //  E2E12: Nhập tạm ứng → lương thực nhận giảm
    // ────────────────────────────────────────────
    test('E2E12 - Nhập tạm ứng và lương thực nhận giảm', async ({ page }) => {
        // Tải bảng lương
        await page.selectOption('#payroll-month-select', '12');
        await page.fill('#payroll-year-input', '2099');
        await page.click('#load-payroll-button');
        await page.waitForTimeout(1000);

        // Lấy net salary hiện tại
        const netCell = page.locator('[data-testid="net-salary-NV001"]');
        const netBefore = parseCurrency(await netCell.textContent());

        // Nhập tạm ứng 3.000.000
        const inputAdvance = page.locator('[data-testid="advance-NV001"]');
        await inputAdvance.fill('3000000');
        await page.waitForTimeout(300);

        // Net salary phải giảm
        const netAfter = parseCurrency(await netCell.textContent());
        expect(netAfter).toBeLessThan(netBefore);
    });

    // ────────────────────────────────────────────
    //  E2E13: Khóa bảng lương thành công
    // ────────────────────────────────────────────
    test('E2E13 - Khóa bảng lương thành công', async ({ page }) => {
        // Tải bảng lương
        await page.selectOption('#payroll-month-select', '12');
        await page.fill('#payroll-year-input', '2099');
        await page.click('#load-payroll-button');
        await page.waitForTimeout(1000);

        // Bấm khóa bảng lương
        await page.click('#lock-payroll-button');
        
        // Đợi SweetAlert2 hiện lên và bấm Khóa
        await page.waitForSelector('.swal2-confirm');
        await page.click('.swal2-confirm');
        
        await page.waitForTimeout(1000);

        // Trạng thái phải chuyển thành LOCKED
        const badge = page.locator('[data-testid="payroll-status"]');
        await expect(badge).toHaveText('LOCKED');

        // Các input biến đổi phải bị disabled
        const inputDays = page.locator('[data-testid="actual-working-days-NV001"]');
        await expect(inputDays).toBeDisabled();

        const inputOT = page.locator('[data-testid="overtime-hours-NV001"]');
        await expect(inputOT).toBeDisabled();

        const inputBonus = page.locator('[data-testid="bonus-NV001"]');
        await expect(inputBonus).toBeDisabled();

        const inputDeduction = page.locator('[data-testid="deduction-NV001"]');
        await expect(inputDeduction).toBeDisabled();

        const inputAdvance = page.locator('[data-testid="advance-NV001"]');
        await expect(inputAdvance).toBeDisabled();
    });

    // ────────────────────────────────────────────
    //  E2E14: Bảng lương đã khóa không cho sửa
    // ────────────────────────────────────────────
    test('E2E14 - Bảng lương đã khóa không cho chỉnh sửa', async ({ page }) => {
        // Tải bảng lương đã khóa
        await page.selectOption('#payroll-month-select', '12');
        await page.fill('#payroll-year-input', '2099');
        await page.click('#load-payroll-button');
        await page.waitForTimeout(1000);

        // Trạng thái phải là LOCKED
        const badge = page.locator('[data-testid="payroll-status"]');
        await expect(badge).toHaveText('LOCKED');

        // Input ngày công phải bị disabled (không cho sửa)
        const inputDays = page.locator('[data-testid="actual-working-days-NV001"]');
        await expect(inputDays).toBeDisabled();

        // Nút Lưu và Khóa phải bị disabled
        await expect(page.locator('#save-payroll-button')).toBeDisabled();
        await expect(page.locator('#lock-payroll-button')).toBeDisabled();
    });
});
