import { getData, getDataById, createData, updateData } from './api.js';
import { getEmployees } from './employeeService.js';
import { calculatePayrollItem } from './salaryCalculator.js';

/**
 * Lấy toàn bộ danh sách bảng lương
 */
export async function getPayrolls() {
    return getData('payrolls');
}

/**
 * Tìm bảng lương theo tháng và năm
 */
export async function getPayrollByMonthYear(month, year) {
    const list = await getPayrolls();
    return list.find(p => Number(p.month) === Number(month) && Number(p.year) === Number(year)) || null;
}

/**
 * Lập bảng lương mới cho một tháng/năm nhất định
 * Chỉ chọn nhân viên active để lưu snapshot
 */
export async function createPayroll(month, year) {
    const m = Number(month);
    const y = Number(year);

    // 1. Kiểm tra xem bảng lương tháng này đã được tạo chưa
    const existing = await getPayrollByMonthYear(m, y);
    if (existing) {
        throw new Error(`Bảng lương tháng ${m}/${y} đã tồn tại trong hệ thống.`);
    }

    // 2. Tải danh sách nhân viên và lọc active
    const employees = await getEmployees();
    const activeEmployees = employees.filter(emp => emp.status === 'active');

    // 3. Nếu không có nhân viên active thì báo lỗi
    if (activeEmployees.length === 0) {
        throw new Error('Không có nhân viên hoạt động để lập bảng lương.');
    }

    // 4. Lấy snapshot thông tin nhân viên và lập bảng lương mặc định (status = draft)
    const items = activeEmployees.map(emp => {
        const itemSnapshot = {
            employeeCode: emp.employeeCode,
            fullName: emp.fullName,
            department: emp.department,
            position: emp.position,
            baseSalary: emp.baseSalary,
            salaryCoefficient: emp.salaryCoefficient,
            allowance: emp.allowance,
            dependentCount: emp.dependentCount,
            actualWorkingDays: 26,
            standardWorkingDays: 26,
            overtimeHours: 0,
            bonus: 0,
            deduction: 0,
            advance: 0
        };

        // Tính lương cho nhân viên dựa trên snapshot và thông số mặc định
        return calculatePayrollItem(itemSnapshot);
    });

    const newPayroll = {
        month: m,
        year: y,
        status: 'draft',
        items
    };

    // 5. Lưu vào db.json
    return createData('payrolls', newPayroll);
}

/**
 * Tính toán lại thông số của một phần tử trong bảng lương khi thay đổi input
 */
export function recalculatePayrollItem(item) {
    // Chuyển đối tượng item làm đối số cấu hình cho hàm tính toán lương
    return calculatePayrollItem(item);
}

/**
 * Lưu cập nhật bảng lương
 */
export async function updatePayroll(payroll) {
    if (!payroll || !payroll.id) throw new Error('Bảng lương không hợp lệ');

    // Kiểm tra xem bảng lương đã khóa chưa
    const original = await getDataById('payrolls', payroll.id);
    if (original.status === 'locked') {
        throw new Error('Không thể chỉnh sửa bảng lương đã khóa.');
    }

    return updateData('payrolls', payroll.id, payroll);
}

/**
 * Khóa bảng lương (chuyển status thành locked)
 */
export async function lockPayroll(id) {
    const payroll = await getDataById('payrolls', id);
    if (payroll.status === 'locked') {
        return payroll; // Đã khóa từ trước
    }

    const lockedPayroll = {
        ...payroll,
        status: 'locked'
    };

    return updateData('payrolls', id, lockedPayroll);
}

/**
 * Tính tổng thực lĩnh của cả bảng lương
 */
export function calculateTotalNetSalary(payroll) {
    if (!payroll || !payroll.items) return 0;
    return payroll.items.reduce((sum, item) => sum + (Number(item.netSalary) || 0), 0);
}

/**
 * Kiểm tra tính hợp lệ của các trường nhập dữ liệu biến đổi của nhân viên trong bảng lương
 * @param {Object} inputs - Gồm actualWorkingDays, standardWorkingDays, overtimeHours, bonus, deduction, advance
 * @returns {Object} { isValid: boolean, errors: Object }
 */
export function validatePayrollInput(inputs) {
    const errors = {};

    const standardWorkingDays = Number(inputs.standardWorkingDays !== undefined ? inputs.standardWorkingDays : 26);
    if (isNaN(standardWorkingDays) || standardWorkingDays <= 0) {
        errors.standardWorkingDays = 'Ngày công chuẩn phải lớn hơn 0';
    }

    const actualWorkingDays = Number(inputs.actualWorkingDays);
    if (isNaN(actualWorkingDays) || actualWorkingDays < 0) {
        errors.actualWorkingDays = 'Số ngày công không được âm';
    } else if (actualWorkingDays > standardWorkingDays) {
        errors.actualWorkingDays = `Số ngày công không được vượt quá số ngày công chuẩn (${standardWorkingDays})`;
    }

    const overtimeHours = Number(inputs.overtimeHours || 0);
    if (isNaN(overtimeHours) || overtimeHours < 0) {
        errors.overtimeHours = 'Số giờ tăng ca không được âm';
    }

    const bonus = Number(inputs.bonus || 0);
    if (isNaN(bonus) || bonus < 0) {
        errors.bonus = 'Tiền thưởng không được âm';
    }

    const deduction = Number(inputs.deduction || 0);
    if (isNaN(deduction) || deduction < 0) {
        errors.deduction = 'Khấu trừ không được âm';
    }

    const advance = Number(inputs.advance || 0);
    if (isNaN(advance) || advance < 0) {
        errors.advance = 'Tạm ứng không được âm';
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors
    };
}
