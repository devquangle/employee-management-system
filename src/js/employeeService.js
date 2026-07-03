import { getData, getDataById, createData, updateData } from './api.js';

/**
 * Lấy toàn bộ danh sách nhân viên từ database
 */
export async function getEmployees() {
    return getData('employees');
}

/**
 * Tìm kiếm và lọc danh sách nhân viên
 * @param {string} keyword - Từ khóa tìm kiếm theo mã NV hoặc họ tên
 * @param {string} status - Trạng thái lọc (all, active, inactive)
 */
export async function searchEmployees(keyword, status) {
    const list = await getEmployees();
    let result = list;

    if (keyword) {
        const cleanKeyword = keyword.trim().toLowerCase();
        result = result.filter(emp => 
            emp.employeeCode.toLowerCase().includes(cleanKeyword) || 
            emp.fullName.toLowerCase().includes(cleanKeyword) ||
            (emp.department && emp.department.toLowerCase().includes(cleanKeyword))
        );
    }

    if (status && status !== 'all') {
        result = result.filter(emp => emp.status === status);
    }

    return result;
}

/**
 * Kiểm tra tính hợp lệ của dữ liệu nhân viên
 * @param {Object} employee - Thông tin nhân viên cần kiểm tra
 * @param {Array} existingEmployees - Danh sách nhân viên đang có để kiểm tra trùng mã
 * @param {string|number|null} editingId - ID của nhân viên đang được sửa
 */
export function validateEmployee(employee, existingEmployees = [], editingId = null) {
    const errors = {};

    // 1. Kiểm tra mã nhân viên không được rỗng
    const employeeCode = String(employee.employeeCode || '').trim();
    if (!employeeCode) {
        errors.employeeCode = 'Mã nhân viên không được để trống';
    } else {
        // Kiểm tra trùng mã
        const isDuplicate = existingEmployees.some(emp => 
            emp.employeeCode.toLowerCase() === employeeCode.toLowerCase() && 
            String(emp.id) !== String(editingId)
        );
        if (isDuplicate) {
            errors.employeeCode = 'Mã nhân viên đã tồn tại';
        }
    }

    // 2. Kiểm tra họ tên không được rỗng
    const fullName = String(employee.fullName || '').trim();
    if (!fullName) {
        errors.fullName = 'Họ tên không được để trống';
    }

    // 3. Kiểm tra phòng ban không được rỗng
    const department = String(employee.department || '').trim();
    if (!department) {
        errors.department = 'Phòng ban không được để trống';
    }

    // 4. Kiểm tra chức vụ không được rỗng
    const position = String(employee.position || '').trim();
    if (!position) {
        errors.position = 'Chức vụ không được để trống';
    }

    // 5. Lương cơ bản phải lớn hơn 0
    const baseSalary = Number(employee.baseSalary);
    if (isNaN(baseSalary) || baseSalary <= 0) {
        errors.baseSalary = 'Lương cơ bản phải lớn hơn 0';
    }

    // 6. Hệ số lương phải lớn hơn 0
    const salaryCoefficient = Number(employee.salaryCoefficient);
    if (isNaN(salaryCoefficient) || salaryCoefficient <= 0) {
        errors.salaryCoefficient = 'Hệ số lương phải lớn hơn 0';
    }

    // 7. Phụ cấp không được âm
    const allowance = Number(employee.allowance);
    if (isNaN(allowance) || allowance < 0) {
        errors.allowance = 'Phụ cấp không được âm';
    }

    // 8. Số người phụ thuộc không được âm
    const dependentCount = Number(employee.dependentCount);
    if (isNaN(dependentCount) || dependentCount < 0 || !Number.isInteger(dependentCount)) {
        errors.dependentCount = 'Số người phụ thuộc không được âm';
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors
    };
}

/**
 * Thêm mới một nhân viên
 */
export async function createEmployee(employee) {
    return createData('employees', employee);
}

/**
 * Cập nhật thông tin nhân viên
 */
export async function updateEmployee(id, employee) {
    return updateData('employees', id, employee);
}

/**
 * Ngừng hoạt động nhân viên (Đổi status sang inactive, không xóa cứng)
 */
export async function deactivateEmployee(id) {
    const emp = await getDataById('employees', id);
    const updatedEmp = {
        ...emp,
        status: 'inactive'
    };
    return updateData('employees', id, updatedEmp);
}
