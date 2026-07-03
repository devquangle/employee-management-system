/**
 * ============================================================
 *  BUSINESS TEST: payrollBusiness.test.js
 *  File: tests/business/payrollBusiness.test.js
 * ============================================================
 *
 *  Test ở mức Service — mock api.js để không cần JSON Server thật.
 *
 *  Cách mock hoạt động:
 *    vi.mock('../../src/js/api.js') sẽ thay thế toàn bộ module api.js
 *    bằng các hàm giả (mock functions). Khi payrollService.js hoặc
 *    employeeService.js gọi getData(), createData()... chúng sẽ gọi
 *    vào hàm giả thay vì gọi fetch thật tới JSON Server.
 *
 *  Chạy test bằng lệnh:
 *    npm run test:business
 *  hoặc:
 *    npx vitest run tests/business/payrollBusiness.test.js
 * ============================================================
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';

// 1. Mock module api.js — thay thế tất cả hàm bằng vi.fn()
vi.mock('../../src/js/api.js', () => ({
    getData: vi.fn(),
    getDataById: vi.fn(),
    createData: vi.fn(),
    updateData: vi.fn(),
    patchData: vi.fn(),
    deleteData: vi.fn()
}));

// 2. Import các hàm mock SAU khi khai báo vi.mock
import { getData, getDataById, createData, updateData } from '../../src/js/api.js';

// 3. Import các hàm service cần test
import {
    createPayroll,
    getPayrollByMonthYear,
    updatePayroll,
    lockPayroll,
    recalculatePayrollItem,
    calculateTotalNetSalary
} from '../../src/js/payrollService.js';

// ============================================================
//  Dữ liệu mẫu dùng chung
// ============================================================
const mockEmployees = [
    {
        id: '1', employeeCode: 'NV001', fullName: 'Nguyễn Văn A',
        department: 'Đào tạo', position: 'Giảng viên',
        baseSalary: 10000000, salaryCoefficient: 1.2,
        allowance: 1000000, dependentCount: 1,
        status: 'active'
    },
    {
        id: '2', employeeCode: 'NV002', fullName: 'Trần Thị B',
        department: 'Tư vấn', position: 'Chuyên viên',
        baseSalary: 12000000, salaryCoefficient: 1.0,
        allowance: 1500000, dependentCount: 0,
        status: 'active'
    },
    {
        id: '3', employeeCode: 'NV005', fullName: 'Hoàng Văn E',
        department: 'Hành chính', position: 'Nhân viên nhân sự',
        baseSalary: 9000000, salaryCoefficient: 1.3,
        allowance: 1200000, dependentCount: 1,
        status: 'inactive'  // Nhân viên đã ngừng hoạt động
    }
];

// ============================================================
//  Reset mock trước mỗi test
// ============================================================
beforeEach(() => {
    vi.clearAllMocks();

    // Mặc định: getData trả về đúng resource
    getData.mockImplementation((resource) => {
        if (resource === 'employees') return Promise.resolve([...mockEmployees]);
        if (resource === 'payrolls') return Promise.resolve([]);
        return Promise.resolve([]);
    });

    // Mặc định: createData trả về dữ liệu kèm id
    createData.mockImplementation((resource, data) => {
        return Promise.resolve({ ...data, id: '100' });
    });

    // Mặc định: updateData trả về dữ liệu đã cập nhật
    updateData.mockImplementation((resource, id, data) => {
        return Promise.resolve({ ...data, id });
    });
});

// ============================================================
//  BT01 + BT02: Tạo bảng lương — chỉ nhân viên active
// ============================================================
describe('Tạo bảng lương mới', () => {

    it('BT01 - Chỉ nhân viên active được đưa vào payroll.items', async () => {
        const payroll = await createPayroll(7, 2026);

        // NV001 (active) và NV002 (active) phải có trong items
        const codes = payroll.items.map(item => item.employeeCode);
        expect(codes).toContain('NV001');
        expect(codes).toContain('NV002');

        // Tổng số items = 2 (chỉ active)
        expect(payroll.items.length).toBe(2);
    });

    it('BT02 - Nhân viên inactive KHÔNG có trong bảng lương mới', async () => {
        const payroll = await createPayroll(7, 2026);

        const codes = payroll.items.map(item => item.employeeCode);
        expect(codes).not.toContain('NV005');
    });

    it('BT03 - Không cho tạo trùng bảng lương cùng tháng/năm', async () => {
        // Mock: đã tồn tại bảng lương tháng 7/2026
        getData.mockImplementation((resource) => {
            if (resource === 'employees') return Promise.resolve([...mockEmployees]);
            if (resource === 'payrolls') return Promise.resolve([
                { id: '1', month: 7, year: 2026, status: 'draft', items: [] }
            ]);
            return Promise.resolve([]);
        });

        // Kỳ vọng: createPayroll ném ra lỗi
        await expect(createPayroll(7, 2026)).rejects.toThrow('đã tồn tại');
    });

    it('BT04 - Thông tin nhân viên được snapshot vào payroll item', async () => {
        const payroll = await createPayroll(8, 2026);

        const itemNV001 = payroll.items.find(i => i.employeeCode === 'NV001');
        expect(itemNV001).toBeDefined();
        expect(itemNV001.fullName).toBe('Nguyễn Văn A');
        expect(itemNV001.department).toBe('Đào tạo');
        expect(itemNV001.position).toBe('Giảng viên');
        expect(itemNV001.baseSalary).toBe(10000000);
        expect(itemNV001.salaryCoefficient).toBe(1.2);
    });
});

// ============================================================
//  BT05 + BT06 + BT07: Cập nhật ngày công, thưởng, khấu trừ
// ============================================================
describe('Cập nhật dữ liệu biến đổi tính lại lương', () => {

    it('BT05 - Cập nhật ngày công làm thay đổi netSalary', () => {
        const base = {
            baseSalary: 10000000, salaryCoefficient: 1.2,
            allowance: 1000000, dependentCount: 1,
            actualWorkingDays: 26, standardWorkingDays: 26,
            overtimeHours: 0, bonus: 0, deduction: 0, advance: 0
        };

        const full26 = recalculatePayrollItem(base);
        const full20 = recalculatePayrollItem({ ...base, actualWorkingDays: 20 });

        // Ít ngày công hơn → lương ít hơn
        expect(full20.netSalary).toBeLessThan(full26.netSalary);
    });

    it('BT06 - Cập nhật thưởng làm tăng grossIncome', () => {
        const base = {
            baseSalary: 10000000, salaryCoefficient: 1.2,
            allowance: 1000000, dependentCount: 1,
            actualWorkingDays: 26, standardWorkingDays: 26,
            overtimeHours: 0, bonus: 0, deduction: 0, advance: 0
        };

        const noBonus = recalculatePayrollItem(base);
        const withBonus = recalculatePayrollItem({ ...base, bonus: 2000000 });

        // Có thưởng → grossIncome tăng
        expect(withBonus.grossIncome).toBeGreaterThan(noBonus.grossIncome);
        expect(withBonus.grossIncome - noBonus.grossIncome).toBe(2000000);
    });

    it('BT07 - Cập nhật khấu trừ làm giảm netSalary', () => {
        const base = {
            baseSalary: 10000000, salaryCoefficient: 1.2,
            allowance: 1000000, dependentCount: 1,
            actualWorkingDays: 26, standardWorkingDays: 26,
            overtimeHours: 0, bonus: 0, deduction: 0, advance: 0
        };

        const noDeduction = recalculatePayrollItem(base);
        const withDeduction = recalculatePayrollItem({ ...base, deduction: 500000 });

        // Có khấu trừ → netSalary giảm
        expect(withDeduction.netSalary).toBeLessThan(noDeduction.netSalary);
    });
});

// ============================================================
//  BT08: Tính tổng quỹ lương
// ============================================================
describe('Tính tổng quỹ lương', () => {

    it('BT08 - Tổng quỹ lương = tổng netSalary của tất cả nhân viên', () => {
        const payroll = {
            items: [
                { netSalary: 12000000 },
                { netSalary: 15500000 },
                { netSalary: 8500000 }
            ]
        };

        const total = calculateTotalNetSalary(payroll);
        expect(total).toBe(12000000 + 15500000 + 8500000);
        expect(total).toBe(36000000);
    });

    it('Trả về 0 khi bảng lương rỗng hoặc không có items', () => {
        expect(calculateTotalNetSalary(null)).toBe(0);
        expect(calculateTotalNetSalary({})).toBe(0);
        expect(calculateTotalNetSalary({ items: [] })).toBe(0);
    });
});

// ============================================================
//  BT09 + BT10: Khóa bảng lương
// ============================================================
describe('Khóa bảng lương', () => {

    it('BT09 - Khóa bảng lương chuyển status thành locked', async () => {
        // Mock: getDataById trả về bảng lương draft
        getDataById.mockResolvedValue({
            id: '1', month: 7, year: 2026, status: 'draft', items: []
        });

        const locked = await lockPayroll('1');

        // updateData phải được gọi với status = 'locked'
        expect(updateData).toHaveBeenCalledWith('payrolls', '1', expect.objectContaining({
            status: 'locked'
        }));
        expect(locked.status).toBe('locked');
    });

    it('BT10 - Không cho sửa bảng lương đã locked', async () => {
        // Mock: getDataById trả về bảng lương đã khóa
        getDataById.mockResolvedValue({
            id: '1', month: 7, year: 2026, status: 'locked', items: []
        });

        // Kỳ vọng: updatePayroll ném lỗi khi bảng lương đã khóa
        await expect(updatePayroll({
            id: '1', month: 7, year: 2026, status: 'locked', items: []
        })).rejects.toThrow('đã khóa');
    });
});
