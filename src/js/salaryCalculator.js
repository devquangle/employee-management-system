/**
 * Thư viện tính toán lương sử dụng tham số đầu vào dạng Object.
 * Tất cả kết quả tiền tệ đều được làm tròn bằng Math.round().
 */

/**
 * Tính lương theo ngày công thực tế
 */
export function calculateWorkingDaySalary(input) {
    const {
        baseSalary = 0,
        salaryCoefficient = 0,
        actualWorkingDays = 26,
        standardWorkingDays = 26
    } = input || {};

    if (baseSalary <= 0 || salaryCoefficient <= 0 || actualWorkingDays < 0 || standardWorkingDays <= 0) {
        return 0;
    }
    const salary = (baseSalary * salaryCoefficient * actualWorkingDays) / standardWorkingDays;
    return Math.round(salary);
}

/**
 * Tính lương tăng ca (hệ số 1.5)
 */
export function calculateOvertimePay(input) {
    const {
        baseSalary = 0,
        salaryCoefficient = 0,
        standardWorkingDays = 26,
        overtimeHours = 0
    } = input || {};

    if (baseSalary <= 0 || salaryCoefficient <= 0 || standardWorkingDays <= 0 || overtimeHours < 0) {
        return 0;
    }
    const hourlyRate = Math.round((baseSalary * salaryCoefficient) / standardWorkingDays / 8);
    const pay = hourlyRate * overtimeHours * 1.5;
    return Math.round(pay);
}

/**
 * Tính tổng thu nhập trước thuế
 */
export function calculateGrossIncome(input) {
    const {
        workingDaySalary = 0,
        allowance = 0,
        overtimePay = 0,
        bonus = 0
    } = input || {};

    const rawAllowance = allowance >= 0 ? allowance : 0;
    const rawBonus = bonus >= 0 ? bonus : 0;
    const sum = workingDaySalary + rawAllowance + overtimePay + rawBonus;
    return Math.round(sum);
}

/**
 * Tính tiền bảo hiểm xã hội (10.5% lương đóng bảo hiểm)
 */
export function calculateInsuranceAmount(input) {
    const {
        baseSalary = 0,
        salaryCoefficient = 0
    } = input || {};

    if (baseSalary <= 0 || salaryCoefficient <= 0) {
        return 0;
    }
    const amount = baseSalary * salaryCoefficient * 0.105;
    return Math.round(amount);
}

/**
 * Tính thuế thu nhập cá nhân (5% phần thu nhập chịu thuế)
 */
export function calculatePersonalTax(input) {
    const {
        taxableIncome,
        grossIncome = 0,
        insuranceAmount = 0,
        dependentCount = 0
    } = input || {};

    let ti = taxableIncome;
    // Tự động tính taxableIncome nếu không truyền vào
    if (ti === undefined) {
        ti = grossIncome - insuranceAmount - 11000000 - dependentCount * 4400000;
    }

    if (ti <= 0) {
        return 0;
    }
    const tax = ti * 0.05;
    return Math.round(tax);
}

/**
 * Tính thực lĩnh sau khi trừ các khoản giảm trừ, tạm ứng và thuế
 */
export function calculateNetSalary(input) {
    const {
        grossIncome = 0,
        insuranceAmount = 0,
        personalTax = 0,
        deduction = 0,
        advance = 0
    } = input || {};

    const rawDeduction = deduction >= 0 ? deduction : 0;
    const rawAdvance = advance >= 0 ? advance : 0;
    const net = grossIncome - insuranceAmount - personalTax - rawDeduction - rawAdvance;
    return Math.round(net);
}

/**
 * Tính toán toàn bộ thông số lương cho một nhân viên dựa trên snapshot và inputs
 */
export function calculatePayrollItem(input) {
    const {
        employeeCode = '',
        fullName = '',
        department = '',
        position = '',
        baseSalary = 0,
        salaryCoefficient = 0,
        allowance = 0,
        dependentCount = 0,
        actualWorkingDays = 26,
        standardWorkingDays = 26,
        overtimeHours = 0,
        bonus = 0,
        deduction = 0,
        advance = 0
    } = input || {};

    const workingDaySalary = calculateWorkingDaySalary({ baseSalary, salaryCoefficient, actualWorkingDays, standardWorkingDays });
    const hourlyRate = Math.round((baseSalary * salaryCoefficient) / standardWorkingDays / 8);
    const overtimePay = calculateOvertimePay({ baseSalary, salaryCoefficient, standardWorkingDays, overtimeHours });
    const grossIncome = calculateGrossIncome({ workingDaySalary, allowance, overtimePay, bonus });
    const insuranceAmount = calculateInsuranceAmount({ baseSalary, salaryCoefficient });
    
    const taxableIncome = Math.round(grossIncome - insuranceAmount - 11000000 - dependentCount * 4400000);
    const personalTax = calculatePersonalTax({ taxableIncome });
    const netSalary = calculateNetSalary({ grossIncome, insuranceAmount, personalTax, deduction, advance });

    return {
        employeeCode,
        fullName,
        department,
        position,
        baseSalary,
        salaryCoefficient,
        allowance,
        dependentCount,
        actualWorkingDays,
        standardWorkingDays,
        overtimeHours,
        bonus,
        deduction,
        advance,
        workingDaySalary,
        hourlyRate,
        overtimePay,
        grossIncome,
        insuranceAmount,
        taxableIncome,
        personalTax,
        netSalary
    };
}
