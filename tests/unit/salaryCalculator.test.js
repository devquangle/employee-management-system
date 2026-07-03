/**
 * ============================================================
 *  UNIT TEST: salaryCalculator.js
 *  File: tests/unit/salaryCalculator.test.js
 * ============================================================
 *
 *  Chạy test bằng lệnh:
 *    npm run test:unit
 *  hoặc:
 *    npx vitest run tests/unit/salaryCalculator.test.js
 * ============================================================
 */

import { describe, it, expect } from 'vitest';
import {
    calculateWorkingDaySalary,
    calculateOvertimePay,
    calculateGrossIncome,
    calculateInsuranceAmount,
    calculatePersonalTax,
    calculateNetSalary,
    calculatePayrollItem
} from '../../src/js/salaryCalculator.js';

// ============================================================
//  1. calculateWorkingDaySalary
// ============================================================
describe('calculateWorkingDaySalary - Tính lương theo ngày công', () => {

    it('UT01 - Tính lương đủ 26 ngày công', () => {
        // Công thức: baseSalary * salaryCoefficient * actualWorkingDays / standardWorkingDays
        // = 2340000 * 3 * 26 / 26 = 7020000
        const result = calculateWorkingDaySalary({
            baseSalary: 2340000,
            salaryCoefficient: 3,
            actualWorkingDays: 26,
            standardWorkingDays: 26
        });
        expect(result).toBe(7020000);
    });

    it('UT02 - Tính lương 13/26 ngày công (nửa tháng)', () => {
        // = 2340000 * 3 * 13 / 26 = 3510000
        const result = calculateWorkingDaySalary({
            baseSalary: 2340000,
            salaryCoefficient: 3,
            actualWorkingDays: 13,
            standardWorkingDays: 26
        });
        expect(result).toBe(3510000);
    });

    it('Trả về 0 khi baseSalary <= 0', () => {
        const result = calculateWorkingDaySalary({
            baseSalary: 0,
            salaryCoefficient: 3,
            actualWorkingDays: 26,
            standardWorkingDays: 26
        });
        expect(result).toBe(0);
    });

    it('Trả về 0 khi actualWorkingDays < 0', () => {
        const result = calculateWorkingDaySalary({
            baseSalary: 2340000,
            salaryCoefficient: 3,
            actualWorkingDays: -1,
            standardWorkingDays: 26
        });
        expect(result).toBe(0);
    });
});

// ============================================================
//  2. calculateOvertimePay
// ============================================================
describe('calculateOvertimePay - Tính lương tăng ca', () => {

    it('UT03 - Tăng ca 0 giờ thì overtimePay = 0', () => {
        const result = calculateOvertimePay({
            baseSalary: 2340000,
            salaryCoefficient: 3,
            standardWorkingDays: 26,
            overtimeHours: 0
        });
        expect(result).toBe(0);
    });

    it('UT04 - Tăng ca 8 giờ tính đúng công thức', () => {
        // hourlyRate = Math.round(2340000 * 3 / 26 / 8) = Math.round(33750) = 33750
        // overtimePay = Math.round(33750 * 8 * 1.5) = Math.round(405000) = 405000
        const result = calculateOvertimePay({
            baseSalary: 2340000,
            salaryCoefficient: 3,
            standardWorkingDays: 26,
            overtimeHours: 8
        });
        expect(result).toBe(405000);
    });

    it('Trả về 0 khi overtimeHours < 0', () => {
        const result = calculateOvertimePay({
            baseSalary: 2340000,
            salaryCoefficient: 3,
            standardWorkingDays: 26,
            overtimeHours: -5
        });
        expect(result).toBe(0);
    });
});

// ============================================================
//  3. calculateGrossIncome
// ============================================================
describe('calculateGrossIncome - Tính tổng thu nhập', () => {

    it('UT05 - Gross income = lương ngày công + phụ cấp + tăng ca + thưởng', () => {
        // = 7020000 + 300000 + 405000 + 500000 = 8225000
        const result = calculateGrossIncome({
            workingDaySalary: 7020000,
            allowance: 300000,
            overtimePay: 405000,
            bonus: 500000
        });
        expect(result).toBe(8225000);
    });

    it('Gross income không bị ảnh hưởng khi allowance hoặc bonus âm (coi như 0)', () => {
        const result = calculateGrossIncome({
            workingDaySalary: 7020000,
            allowance: -100000,
            overtimePay: 0,
            bonus: -200000
        });
        expect(result).toBe(7020000);
    });
});

// ============================================================
//  4. calculateInsuranceAmount
// ============================================================
describe('calculateInsuranceAmount - Tính bảo hiểm xã hội (10.5%)', () => {

    it('UT06 - Insurance = baseSalary * salaryCoefficient * 0.105', () => {
        // = Math.round(2340000 * 3 * 0.105) = Math.round(737100) = 737100
        const result = calculateInsuranceAmount({
            baseSalary: 2340000,
            salaryCoefficient: 3
        });
        expect(result).toBe(737100);
    });

    it('Trả về 0 khi baseSalary hoặc salaryCoefficient <= 0', () => {
        expect(calculateInsuranceAmount({ baseSalary: 0, salaryCoefficient: 3 })).toBe(0);
        expect(calculateInsuranceAmount({ baseSalary: 2340000, salaryCoefficient: 0 })).toBe(0);
    });
});

// ============================================================
//  5. calculatePersonalTax
// ============================================================
describe('calculatePersonalTax - Tính thuế thu nhập cá nhân', () => {

    it('UT07 - Thu nhập chưa tới mức chịu thuế → personalTax = 0', () => {
        // taxableIncome = grossIncome - insurance - 11M - dependentCount * 4.4M
        // = 8225000 - 737100 - 11000000 - 0*4400000 = -3512100 → < 0 → tax = 0
        const result = calculatePersonalTax({
            grossIncome: 8225000,
            insuranceAmount: 737100,
            dependentCount: 0
        });
        expect(result).toBe(0);
    });

    it('UT08 - Thu nhập vượt mức chịu thuế → personalTax = taxableIncome * 0.05', () => {
        // taxableIncome = 25000000 - 2100000 - 11000000 - 0*4400000 = 11900000
        // tax = Math.round(11900000 * 0.05) = 595000
        const result = calculatePersonalTax({
            grossIncome: 25000000,
            insuranceAmount: 2100000,
            dependentCount: 0
        });
        expect(result).toBe(595000);
    });

    it('Có người phụ thuộc thì ngưỡng miễn thuế tăng', () => {
        // taxableIncome = 25000000 - 2100000 - 11000000 - 2*4400000 = 3100000
        // tax = Math.round(3100000 * 0.05) = 155000
        const result = calculatePersonalTax({
            grossIncome: 25000000,
            insuranceAmount: 2100000,
            dependentCount: 2
        });
        expect(result).toBe(155000);
    });
});

// ============================================================
//  6. calculateNetSalary
// ============================================================
describe('calculateNetSalary - Tính thực nhận', () => {

    it('UT09 - Net salary = grossIncome - insurance - tax - deduction - advance', () => {
        // = 8225000 - 737100 - 0 - 100000 - 500000 = 6887900
        const result = calculateNetSalary({
            grossIncome: 8225000,
            insuranceAmount: 737100,
            personalTax: 0,
            deduction: 100000,
            advance: 500000
        });
        expect(result).toBe(6887900);
    });

    it('Deduction và advance âm thì coi như 0', () => {
        const result = calculateNetSalary({
            grossIncome: 8225000,
            insuranceAmount: 737100,
            personalTax: 0,
            deduction: -100000,
            advance: -500000
        });
        // = 8225000 - 737100 - 0 - 0 - 0 = 7487900
        expect(result).toBe(7487900);
    });
});

// ============================================================
//  7. calculatePayrollItem
// ============================================================
describe('calculatePayrollItem - Tính toàn bộ bảng lương một nhân viên', () => {

    it('UT10 - Trả về đầy đủ các trường tính toán', () => {
        const result = calculatePayrollItem({
            employeeCode: 'NV999',
            fullName: 'Test Nhân Viên',
            department: 'Kiểm thử',
            position: 'Nhân viên test',
            baseSalary: 2340000,
            salaryCoefficient: 3,
            allowance: 300000,
            dependentCount: 0,
            actualWorkingDays: 26,
            standardWorkingDays: 26,
            overtimeHours: 8,
            bonus: 500000,
            deduction: 100000,
            advance: 500000
        });

        // Kiểm tra đầy đủ các trường bắt buộc tồn tại
        expect(result).toHaveProperty('workingDaySalary');
        expect(result).toHaveProperty('overtimePay');
        expect(result).toHaveProperty('grossIncome');
        expect(result).toHaveProperty('insuranceAmount');
        expect(result).toHaveProperty('personalTax');
        expect(result).toHaveProperty('netSalary');

        // Kiểm tra giá trị tính toán
        expect(result.workingDaySalary).toBe(7020000);
        expect(result.overtimePay).toBe(405000);
        expect(result.grossIncome).toBe(8225000);
        expect(result.insuranceAmount).toBe(737100);
        // taxableIncome = 8225000 - 737100 - 11000000 = -3512100 → tax = 0
        expect(result.personalTax).toBe(0);
        // netSalary = 8225000 - 737100 - 0 - 100000 - 500000 = 6887900
        expect(result.netSalary).toBe(6887900);

        // Kiểm tra thông tin snapshot nhân viên được giữ nguyên
        expect(result.employeeCode).toBe('NV999');
        expect(result.fullName).toBe('Test Nhân Viên');
    });

    it('Khi không truyền tham số thì trả về giá trị mặc định', () => {
        const result = calculatePayrollItem({});
        expect(result.workingDaySalary).toBe(0);
        expect(result.overtimePay).toBe(0);
        expect(result.grossIncome).toBe(0);
        expect(result.insuranceAmount).toBe(0);
        expect(result.personalTax).toBe(0);
        expect(result.netSalary).toBe(0);
    });
});
