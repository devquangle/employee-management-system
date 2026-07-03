import { 
    getEmployees, 
    createEmployee, 
    updateEmployee, 
    deactivateEmployee, 
    searchEmployees, 
    validateEmployee 
} from './employeeService.js';
import { formatVND } from './utils.js';

// Quản lý biến trạng thái cục bộ
let allEmployees = [];
let editingEmployeeId = null;

// Lấy các phần tử DOM theo ID bắt buộc
const employeeForm = document.getElementById('employee-form');
const inputId = document.getElementById('employee-id-input');
const inputCode = document.getElementById('employee-code-input');
const inputFullName = document.getElementById('employee-name-input');
const inputDepartment = document.getElementById('employee-department-input');
const inputPosition = document.getElementById('employee-position-input');
const inputBaseSalary = document.getElementById('base-salary-input');
const inputSalaryCoefficient = document.getElementById('salary-coefficient-input');
const inputAllowance = document.getElementById('allowance-input');
const inputDependentCount = document.getElementById('dependent-count-input');
const inputStatus = document.getElementById('employee-status-select');

const btnSaveEmployee = document.getElementById('save-employee-button');
const btnResetEmployee = document.getElementById('reset-employee-button');

const searchInput = document.getElementById('search-employee-input');
const statusFilter = document.getElementById('filter-status-select');
const employeeTableBody = document.getElementById('employee-table-body');
const employeeMessage = document.getElementById('employee-message');

const formTitleDisplay = document.getElementById('form-title-display');

// Khởi chạy ứng dụng (ReadyState check để tương thích tốt với E2E)
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

async function init() {
    // Đăng ký sự kiện
    searchInput.addEventListener('input', handleSearchAndFilter);
    statusFilter.addEventListener('change', handleSearchAndFilter);
    employeeForm.addEventListener('submit', handleSaveEmployee);
    btnResetEmployee.addEventListener('click', handleResetForm);

    // Tải dữ liệu danh sách ban đầu
    await loadEmployees();
}

/**
 * Tải danh sách nhân viên từ database
 */
async function loadEmployees() {
    try {
        allEmployees = await getEmployees();
        renderEmployees(allEmployees);
    } catch (err) {
        showGlobalMessage(err.message, 'danger');
        employeeTableBody.innerHTML = `
            <tr>
                <td colspan="9" class="text-center py-5 text-danger">
                    Không thể kết nối với server. Hãy khởi chạy JSON Server bằng lệnh: <code>npm run server</code>
                </td>
            </tr>
        `;
    }
}

/**
 * Render danh sách nhân viên ra bảng
 */
function renderEmployees(employeesList) {
    if (employeesList.length === 0) {
        employeeTableBody.innerHTML = `
            <tr>
                <td colspan="9" class="text-center py-5 text-muted">
                    Không tìm thấy nhân viên nào phù hợp.
                </td>
            </tr>
        `;
        return;
    }

    employeeTableBody.innerHTML = employeesList.map(emp => {
        const isInactive = emp.status === 'inactive';
        const badgeClass = isInactive ? 'badge-inactive' : 'badge-active';
        const badgeText = isInactive ? 'Ngừng hoạt động' : 'Đang làm việc';
        
        const toggleBtn = isInactive 
            ? `<button class="btn-action btn-activate btn-toggle-status" id="activate-employee-${emp.id}" data-id="${emp.id}" data-status="active" title="Kích hoạt lại" data-testid="btn-activate-${emp.employeeCode}">Kích hoạt</button>`
            : `<button class="btn-action btn-deactivate btn-toggle-status" id="deactivate-employee-${emp.id}" data-id="${emp.id}" data-status="inactive" title="Ngừng hoạt động" data-testid="btn-deactivate-${emp.employeeCode}">Ngừng</button>`;

        return `
            <tr data-testid="employee-row-${emp.employeeCode}">
                <td class="ps-4 fw-semibold text-primary" data-testid="col-code-${emp.employeeCode}">${emp.employeeCode}</td>
                <td class="fw-medium" data-testid="col-name-${emp.employeeCode}">${emp.fullName}</td>
                <td>${emp.department}</td>
                <td>${emp.position}</td>
                <td class="text-end text-money">${formatVND(emp.baseSalary)}</td>
                <td class="text-center">${emp.salaryCoefficient}</td>
                <td class="text-end text-money">${formatVND(emp.allowance)}</td>
                <td class="text-center">
                    <span class="${badgeClass}">${badgeText}</span>
                </td>
                <td class="text-center pe-4">
                    <button class="btn-action btn-edit btn-edit-employee" id="edit-employee-${emp.id}" data-id="${emp.id}" title="Sửa thông tin" data-testid="btn-edit-${emp.employeeCode}">Sửa</button>
                    ${toggleBtn}
                </td>
            </tr>
        `;
    }).join('');

    // Đăng ký sự kiện tương tác
    document.querySelectorAll('.btn-edit-employee').forEach(btn => {
        btn.addEventListener('click', handleOpenEdit);
    });
    document.querySelectorAll('.btn-toggle-status').forEach(btn => {
        btn.addEventListener('click', handleToggleStatus);
    });
}

/**
 * Lọc và tìm kiếm nhân viên
 */
function handleSearchAndFilter() {
    const keyword = searchInput.value;
    const status = statusFilter.value;

    searchEmployees(keyword, status)
        .then(data => renderEmployees(data))
        .catch(err => showGlobalMessage(err.message, 'danger'));
}

/**
 * Đưa form về trạng thái Thêm mới
 */
function handleResetForm() {
    editingEmployeeId = null;
    inputId.value = '';
    employeeForm.reset();
    inputCode.disabled = false;
    formTitleDisplay.textContent = 'Thêm Nhân viên Mới';
    clearFormValidationErrors();
    hideGlobalMessage();
}

/**
 * Điền dữ liệu nhân viên lên form để sửa đổi
 */
function handleOpenEdit(e) {
    const id = e.currentTarget.getAttribute('data-id');
    editingEmployeeId = id;
    clearFormValidationErrors();
    hideGlobalMessage();

    const emp = allEmployees.find(item => String(item.id) === String(id));
    if (!emp) return;

    formTitleDisplay.textContent = 'Sửa Thông tin Nhân viên';

    // Điền dữ liệu vào form
    inputId.value = emp.id;
    inputCode.value = emp.employeeCode;
    inputFullName.value = emp.fullName;
    inputDepartment.value = emp.department;
    inputPosition.value = emp.position;
    inputBaseSalary.value = emp.baseSalary;
    inputSalaryCoefficient.value = emp.salaryCoefficient;
    inputAllowance.value = emp.allowance;
    inputDependentCount.value = emp.dependentCount;
    inputStatus.value = emp.status;

    // Khóa mã nhân viên trong chế độ sửa đổi
    inputCode.disabled = true;

    // Cuộn mượt lên form trên thiết bị di động
    formTitleDisplay.scrollIntoView({ behavior: 'smooth' });
}

/**
 * Lưu dữ liệu nhân viên (Thêm mới hoặc Cập nhật)
 */
async function handleSaveEmployee(e) {
    e.preventDefault();
    clearFormValidationErrors();
    hideGlobalMessage();

    const employeeData = {
        employeeCode: inputCode.value.trim(),
        fullName: inputFullName.value.trim(),
        department: inputDepartment.value.trim(),
        position: inputPosition.value.trim(),
        baseSalary: Number(inputBaseSalary.value),
        salaryCoefficient: Number(inputSalaryCoefficient.value),
        allowance: Number(inputAllowance.value || 0),
        dependentCount: Number(inputDependentCount.value || 0),
        status: inputStatus.value
    };

    // Kiểm tra ràng buộc qua Service nghiệp vụ
    const { isValid, errors } = validateEmployee(employeeData, allEmployees, editingEmployeeId);

    if (!isValid) {
        showFormErrors(errors);
        // Hiển thị lỗi đầu tiên trong hộp thông báo employee-message
        const firstErrorKey = Object.keys(errors)[0];
        showGlobalMessage(`Dữ liệu không hợp lệ: ${errors[firstErrorKey]}`, 'danger');
        return;
    }

    try {
        if (editingEmployeeId) {
            await updateEmployee(editingEmployeeId, employeeData);
            handleResetForm();
            showGlobalMessage(`Đã cập nhật thông tin nhân viên ${employeeData.fullName} thành công!`, 'success');
        } else {
            await createEmployee(employeeData);
            handleResetForm();
            showGlobalMessage(`Đã thêm mới nhân viên ${employeeData.fullName} thành công!`, 'success');
        }

        // Tải lại danh sách
        await loadEmployees();
    } catch (err) {
        showGlobalMessage(err.message, 'danger');
    }
}

/**
 * Ngừng hoạt động / Kích hoạt lại nhân viên
 */
async function handleToggleStatus(e) {
    const id = e.currentTarget.getAttribute('data-id');
    const newStatus = e.currentTarget.getAttribute('data-status');
    const emp = allEmployees.find(item => String(item.id) === String(id));
    if (!emp) return;

    const actionText = newStatus === 'inactive' ? 'ngừng hoạt động' : 'kích hoạt lại';
    
    const result = await Swal.fire({
        title: 'Xác nhận',
        text: `Bạn có chắc chắn muốn ${actionText} nhân viên ${emp.fullName} không?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Đồng ý',
        cancelButtonText: 'Hủy'
    });

    if (!result.isConfirmed) return;

    try {
        if (newStatus === 'inactive') {
            await deactivateEmployee(id);
        } else {
            const updatedEmp = { ...emp, status: 'active' };
            await updateEmployee(id, updatedEmp);
        }
        showGlobalMessage(`Đã chuyển trạng thái nhân viên ${emp.fullName} thành công!`, 'success');
        await loadEmployees();
    } catch (err) {
        showGlobalMessage(err.message, 'danger');
    }
}

/**
 * Hiển thị thông báo chung (SweetAlert2)
 */
function showGlobalMessage(msg, type = 'info') {
    let iconType = 'info';
    if (type === 'danger') iconType = 'error';
    if (type === 'success') iconType = 'success';
    if (type === 'warning') iconType = 'warning';

    Swal.fire({
        icon: iconType,
        text: msg,
        timer: type === 'success' ? 3000 : undefined,
        showConfirmButton: type !== 'success',
        toast: type === 'success',
        position: type === 'success' ? 'top-end' : 'center'
    });
}

/**
 * Ẩn thông báo chung (không cần nữa với Swal)
 */
function hideGlobalMessage() {
    employeeMessage.classList.add('d-none');
}

/**
 * Hiển thị các ô đỏ báo lỗi nhập liệu
 */
function showFormErrors(errors) {
    Object.keys(errors).forEach(field => {
        let inputEl;
        switch (field) {
            case 'employeeCode': inputEl = inputCode; break;
            case 'fullName': inputEl = inputFullName; break;
            case 'department': inputEl = inputDepartment; break;
            case 'position': inputEl = inputPosition; break;
            case 'baseSalary': inputEl = inputBaseSalary; break;
            case 'salaryCoefficient': inputEl = inputSalaryCoefficient; break;
            case 'allowance': inputEl = inputAllowance; break;
            case 'dependentCount': inputEl = inputDependentCount; break;
        }

        if (inputEl) {
            inputEl.classList.add('is-invalid');
        }
    });
}

/**
 * Xóa báo lỗi đỏ
 */
function clearFormValidationErrors() {
    const inputs = [
        inputCode, inputFullName, inputDepartment, inputPosition, 
        inputBaseSalary, inputSalaryCoefficient, inputAllowance, inputDependentCount
    ];
    
    inputs.forEach(input => {
        if (input) {
            input.classList.remove('is-invalid');
        }
    });
}
