/**
 * ============================================================
 *  E2E TEST: employees.spec.js
 *  File: tests/e2e/employees.spec.js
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
 *    npx playwright test tests/e2e/employees.spec.js
 * ============================================================
 */

import { test, expect } from '@playwright/test';

test.describe.serial('E2E - Quản lý Nhân viên', () => {

    test.beforeEach(async ({ page }) => {
        // Đặt listener TRƯỚC khi navigate để không bỏ lỡ response
        const responsePromise = page.waitForResponse(resp =>
            resp.url().includes('/employees') && resp.status() === 200
        );
        await page.goto('/employees.html');
        await responsePromise;
    });

    // ────────────────────────────────────────────
    //  E2E01: Kiểm tra tiêu đề trang
    // ────────────────────────────────────────────
    test('E2E01 - Mở trang và kiểm tra tiêu đề "Quản lý Nhân viên"', async ({ page }) => {
        const heading = page.locator('h2');
        await expect(heading).toContainText('Quản lý nhân viên');

        // Bảng nhân viên phải hiển thị
        const tableBody = page.locator('#employee-table-body');
        await expect(tableBody).toBeVisible();
    });

    // ────────────────────────────────────────────
    //  E2E02: Thêm nhân viên mới thành công
    // ────────────────────────────────────────────
    test('E2E02 - Thêm nhân viên mới thành công', async ({ page }) => {
        // Điền form
        await page.fill('#employee-code-input', 'NV999');
        await page.fill('#employee-name-input', 'Test Nhân Viên');
        await page.fill('#employee-department-input', 'Kiểm thử');
        await page.fill('#employee-position-input', 'Nhân viên test');
        await page.fill('#base-salary-input', '2340000');
        await page.fill('#salary-coefficient-input', '2.5');
        await page.fill('#allowance-input', '300000');
        await page.fill('#dependent-count-input', '0');

        // Bấm Lưu
        await page.click('#save-employee-button');

        // Chờ API POST trả về
        await page.waitForTimeout(500);

        // Kiểm tra thông báo thành công
        const msg = page.locator('.swal2-container');
        await expect(msg).toBeVisible();
        await expect(msg).toContainText('thành công');

        // Đóng thông báo (nếu có, đối với success toast thì nó tự biến mất nhưng có thể click ngoài, hoặc đợi một chút)
        // Vì toast của Swal có class khác nên để an toàn, không click hoặc chờ

        // Kiểm tra nhân viên mới xuất hiện trong bảng
        const newRow = page.locator('[data-testid="employee-row-NV999"]');
        await expect(newRow).toBeVisible();
        await expect(newRow).toContainText('Test Nhân Viên');
    });

    // ────────────────────────────────────────────
    //  E2E03: Không cho thêm khi thiếu họ tên
    // ────────────────────────────────────────────
    test('E2E03 - Không cho thêm nhân viên khi thiếu họ tên', async ({ page }) => {
        // Điền form NHƯNG bỏ trống họ tên
        await page.fill('#employee-code-input', 'NV998');
        // KHÔNG điền employee-name-input
        await page.fill('#employee-department-input', 'Test');
        await page.fill('#employee-position-input', 'Test');
        await page.fill('#base-salary-input', '5000000');
        await page.fill('#salary-coefficient-input', '1.0');

        await page.click('#save-employee-button');

        // Kiểm tra hiển thị lỗi
        const msg = page.locator('.swal2-container');
        await expect(msg).toBeVisible();
        await expect(msg).toContainText('không hợp lệ');
    });

    // ────────────────────────────────────────────
    //  E2E04: Tìm kiếm nhân viên theo tên
    // ────────────────────────────────────────────
    test('E2E04 - Tìm kiếm nhân viên theo tên', async ({ page }) => {
        await page.fill('#search-employee-input', 'Test Nhân Viên');

        // Chờ debounce / re-render
        await page.waitForTimeout(500);

        // Nhân viên phù hợp phải hiển thị
        const matchRow = page.locator('[data-testid="employee-row-NV999"]');
        await expect(matchRow).toBeVisible();

        // Nhân viên không phù hợp phải ẩn
        const otherRow = page.locator('[data-testid="employee-row-NV001"]');
        await expect(otherRow).not.toBeVisible();
    });

    // ────────────────────────────────────────────
    //  E2E05: Sửa hệ số lương nhân viên
    // ────────────────────────────────────────────
    test('E2E05 - Cập nhật hệ số lương thành công', async ({ page }) => {
        // Bấm nút sửa nhân viên NV999
        await page.click('[data-testid="btn-edit-NV999"]');

        // Mã nhân viên phải bị khóa khi sửa
        await expect(page.locator('#employee-code-input')).toBeDisabled();

        // Đổi hệ số lương thành 3.0
        await page.fill('#salary-coefficient-input', '3.0');
        await page.click('#save-employee-button');

        // Chờ API PUT trả về
        await page.waitForTimeout(500);

        // Kiểm tra bảng hiển thị hệ số mới
        const row = page.locator('[data-testid="employee-row-NV999"]');
        await expect(row).toContainText('3');
    });

    // ────────────────────────────────────────────
    //  E2E06: Ngừng hoạt động nhân viên
    // ────────────────────────────────────────────
    test('E2E06 - Ngừng hoạt động nhân viên thành công', async ({ page }) => {
        // Bấm nút ngừng hoạt động
        await page.click('[data-testid="btn-deactivate-NV999"]');

        // Đợi SweetAlert2 hiện lên và bấm Đồng ý
        await page.waitForSelector('.swal2-confirm');
        await page.click('.swal2-confirm');

        // Chờ API cập nhật
        await page.waitForTimeout(500);

        // Kiểm tra status chuyển sang "Ngừng hoạt động"
        const row = page.locator('[data-testid="employee-row-NV999"]');
        await expect(row).toContainText('Ngừng hoạt động');
    });
});
