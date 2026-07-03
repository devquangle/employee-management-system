import { 
    getPayrollByMonthYear, 
    createPayroll, 
    updatePayroll, 
    lockPayroll, 
    recalculatePayrollItem, 
    calculateTotalNetSalary,
    validatePayrollInput 
} from './payrollService.js';
import { formatVND } from './utils.js';

// Quản lý biến trạng thái cục bộ
let currentPayroll = null;

// Lấy các phần tử DOM theo ID bắt buộc
const monthSelect = document.getElementById('payroll-month-select');
const yearInput = document.getElementById('payroll-year-input');
const btnCreatePayroll = document.getElementById('create-payroll-button');
const btnLoadPayroll = document.getElementById('load-payroll-button');

const payrollStatus = document.getElementById('payroll-status');
const payrollTableBody = document.getElementById('payroll-table-body');
const totalNetSalaryDisplay = document.getElementById('total-net-salary');

const btnSavePayroll = document.getElementById('save-payroll-button');
const btnLockPayroll = document.getElementById('lock-payroll-button');
const payrollMessage = document.getElementById('payroll-message');

const emptyState = document.getElementById('payroll-empty-state');
const detailsContainer = document.getElementById('payroll-details-container');
const titleDisplay = document.getElementById('payroll-title-display');

// Khởi chạy ứng dụng
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

function init() {
    // 1. Khi mở trang: Set tháng/năm hiện tại cho các ô chọn
    const currentDate = new Date();
    monthSelect.value = String(currentDate.getMonth() + 1);
    yearInput.value = String(currentDate.getFullYear());

    // Đăng ký sự kiện
    btnLoadPayroll.addEventListener('click', handleLoadPayroll);
    btnCreatePayroll.addEventListener('click', handleCreatePayroll);
    btnSavePayroll.addEventListener('click', handleSavePayroll);
    btnLockPayroll.addEventListener('click', handleLockPayroll);

    // Sự kiện nhập dữ liệu biến đổi tính toán trực tiếp
    payrollTableBody.addEventListener('input', handleTableInput);
}



/**
 * Tải bảng lương đã lưu
 */
async function handleLoadPayroll() {
    hideMessage();
    const month = Number(monthSelect.value);
    const year = Number(yearInput.value);

    if (isNaN(year) || year < 2000 || year > 2100) {
        showMessage('Năm nhập vào không hợp lệ (hợp lệ từ 2000 - 2100).', 'danger');
        return;
    }

    try {
        const payroll = await getPayrollByMonthYear(month, year);
        if (!payroll) {
            showMessage(`Chưa có bảng lương tháng ${month}/${year}. Hãy bấm "Tạo bảng lương" để lập mới.`, 'info');
            hideDetails();
            return;
        }

        currentPayroll = payroll;
        displayPayroll(payroll);
        showMessage(`Đã tải thành công bảng lương tháng ${month}/${year}!`, 'success');
    } catch (err) {
        showMessage('Lỗi khi tải bảng lương: ' + err.message, 'danger');
    }
}

/**
 * Tạo bảng lương mới
 */
async function handleCreatePayroll() {
    hideMessage();
    const month = Number(monthSelect.value);
    const year = Number(yearInput.value);

    if (isNaN(year) || year < 2000 || year > 2100) {
        showMessage('Năm nhập vào không hợp lệ.', 'danger');
        return;
    }

    try {
        const savedPayroll = await createPayroll(month, year);
        currentPayroll = savedPayroll;

        displayPayroll(savedPayroll);
        showMessage(`Đã lập thành công bảng lương mới cho tháng ${month}/${year}!`, 'success');
    } catch (err) {
        showMessage('Lỗi khi tạo bảng lương: ' + err.message, 'danger');
    }
}

/**
 * Hiển thị thông tin bảng lương chi tiết
 */
function displayPayroll(payroll) {
    emptyState.classList.add('d-none');
    detailsContainer.classList.remove('d-none');

    titleDisplay.textContent = `Bảng lương Tháng ${String(payroll.month).padStart(2, '0')}/${payroll.year}`;
    
    // Đặt trạng thái bảng lương
    payrollStatus.textContent = payroll.status.toUpperCase();
    payrollStatus.className = 'badge'; // reset class
    
    const isLocked = payroll.status === 'locked';
    if (isLocked) {
        payrollStatus.classList.add('badge-locked');
        btnSavePayroll.disabled = true;
        btnLockPayroll.disabled = true;
    } else {
        payrollStatus.classList.add('badge-draft');
        btnSavePayroll.disabled = false;
        btnLockPayroll.disabled = false;
    }

    renderPayrollItems(payroll.items, isLocked);
    
    // Cập nhật tổng quỹ lương
    const total = calculateTotalNetSalary(payroll);
    totalNetSalaryDisplay.textContent = formatVND(total);
}

/**
 * Hiển thị danh sách 16 cột với data-testid theo đúng yêu cầu
 */
function renderPayrollItems(items, isLocked) {
    const disabledAttr = isLocked ? 'disabled' : '';

    payrollTableBody.innerHTML = items.map(item => {
        return `
            <tr data-employee-code="${item.employeeCode}">
                <td class="ps-4 fw-semibold text-primary">${item.employeeCode}</td>
                <td class="fw-medium">${item.fullName}</td>
                <td>${item.department || ''}</td>
                <td>${item.position || ''}</td>
                <td class="text-end text-money">${formatVND(item.baseSalary)}</td>
                <td class="text-center">${item.salaryCoefficient}</td>
                <td>
                    <input type="number" step="0.5" min="0" class="payroll-input val-days" 
                        value="${item.actualWorkingDays}" ${disabledAttr} 
                        data-testid="actual-working-days-${item.employeeCode}">
                </td>
                <td>
                    <input type="number" step="1" min="0" class="payroll-input val-ot" 
                        value="${item.overtimeHours}" ${disabledAttr} 
                        data-testid="overtime-hours-${item.employeeCode}">
                </td>
                <td class="text-end text-money">${formatVND(item.allowance)}</td>
                <td>
                    <input type="number" step="1000" min="0" class="payroll-input val-bonus" 
                        value="${item.bonus}" ${disabledAttr} 
                        data-testid="bonus-${item.employeeCode}">
                </td>
                <td>
                    <input type="number" step="1000" min="0" class="payroll-input val-deduction" 
                        value="${item.deduction}" ${disabledAttr} 
                        data-testid="deduction-${item.employeeCode}">
                </td>
                <td>
                    <input type="number" step="1000" min="0" class="payroll-input val-advance" 
                        value="${item.advance}" ${disabledAttr} 
                        data-testid="advance-${item.employeeCode}">
                </td>
                <td class="text-end text-money cell-gross">
                    ${formatVND(item.grossIncome)}
                </td>
                <td class="text-end text-money cell-insurance">
                    ${formatVND(item.insuranceAmount)}
                </td>
                <td class="text-end text-money cell-tax">
                    ${formatVND(item.personalTax)}
                </td>
                <td class="text-end text-money fw-bold text-success cell-net" data-testid="net-salary-${item.employeeCode}">
                    ${formatVND(item.netSalary)}
                </td>
            </tr>
        `;
    }).join('');
}

/**
 * Tính toán trực tiếp khi người dùng nhập dữ liệu biến đổi
 */
function handleTableInput(e) {
    if (!e.target.classList.contains('payroll-input')) return;

    const input = e.target;
    const tr = input.closest('tr');
    const employeeCode = tr.getAttribute('data-employee-code');

    // Thu thập các giá trị input từ dòng đó
    const actualWorkingDays = tr.querySelector('.val-days').value;
    const overtimeHours = tr.querySelector('.val-ot').value;
    const bonus = tr.querySelector('.val-bonus').value;
    const deduction = tr.querySelector('.val-deduction').value;
    const advance = tr.querySelector('.val-advance').value;

    const inputs = {
        actualWorkingDays: Number(actualWorkingDays),
        standardWorkingDays: 26,
        overtimeHours: Number(overtimeHours),
        bonus: Number(bonus),
        deduction: Number(deduction),
        advance: Number(advance)
    };

    // Kiểm tra tính hợp lệ qua Service
    const { isValid, errors } = validatePayrollInput(inputs);

    if (!isValid) {
        input.classList.add('is-invalid');
        return;
    } else {
        input.classList.remove('is-invalid');
    }

    // Tìm index nhân viên trong bảng lương cục bộ
    const itemIndex = currentPayroll.items.findIndex(item => item.employeeCode === employeeCode);
    if (itemIndex === -1) return;

    const snapshot = currentPayroll.items[itemIndex];
    // Tính toán lại các thông số
    const updatedCalculations = recalculatePayrollItem({
        ...snapshot,
        ...inputs
    });

    // Ghi đè vào mảng cục bộ
    currentPayroll.items[itemIndex] = { ...snapshot, ...updatedCalculations };

    // Cập nhật lại HTML hiển thị của hàng đó
    tr.querySelector('.cell-gross').textContent = formatVND(updatedCalculations.grossIncome);
    tr.querySelector('.cell-insurance').textContent = formatVND(updatedCalculations.insuranceAmount);
    tr.querySelector('.cell-tax').textContent = formatVND(updatedCalculations.personalTax);
    tr.querySelector('.cell-net').textContent = formatVND(updatedCalculations.netSalary);

    // Tính lại và hiển thị tổng quỹ lương
    const total = calculateTotalNetSalary(currentPayroll);
    totalNetSalaryDisplay.textContent = formatVND(total);
}

/**
 * Lưu cập nhật bảng lương dạng nháp (Draft)
 */
async function handleSavePayroll() {
    if (!currentPayroll) return;
    hideMessage();

    if (currentPayroll.status === 'locked') {
        showMessage('Không thể chỉnh sửa bảng lương đã khóa.', 'danger');
        return;
    }

    // Kiểm tra lỗi validation báo đỏ
    const invalidInputs = payrollTableBody.querySelectorAll('.is-invalid');
    if (invalidInputs.length > 0) {
        showMessage('Không thể lưu bảng lương. Vui lòng kiểm tra các ô báo lỗi màu đỏ.', 'danger');
        return;
    }

    try {
        await updatePayroll(currentPayroll);
        showMessage('Đã lưu bảng lương nháp thành công vào cơ sở dữ liệu!', 'success');
    } catch (err) {
        showMessage('Lỗi khi lưu bảng lương: ' + err.message, 'danger');
    }
}

/**
 * Khóa bảng lương (LOCKED)
 */
async function handleLockPayroll() {
    if (!currentPayroll) return;
    hideMessage();

    const result = await Swal.fire({
        title: 'Xác nhận khóa bảng lương',
        text: 'Bạn có chắc chắn muốn khóa bảng lương này? Sau khi đã khóa sẽ không thể chỉnh sửa dữ liệu.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Khóa',
        cancelButtonText: 'Hủy'
    });

    if (!result.isConfirmed) return;

    const invalidInputs = payrollTableBody.querySelectorAll('.is-invalid');
    if (invalidInputs.length > 0) {
        showMessage('Không thể khóa bảng lương. Hãy sửa lại các ô lỗi đỏ.', 'danger');
        return;
    }

    try {
        const lockedPayroll = await lockPayroll(currentPayroll.id);
        currentPayroll = lockedPayroll;
        
        displayPayroll(lockedPayroll);
        showMessage('Bảng lương đã được khóa thành công! Chế độ chỉnh sửa đã tắt.', 'success');
    } catch (err) {
        showMessage('Lỗi khi khóa bảng lương: ' + err.message, 'danger');
    }
}

function showMessage(msg, type = 'info') {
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

function hideMessage() {
    payrollMessage.classList.add('d-none');
}

function hideDetails() {
    detailsContainer.classList.add('d-none');
    emptyState.classList.remove('d-none');
}
