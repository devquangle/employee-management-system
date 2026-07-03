# 📋 Ứng dụng Quản lý Nhân viên và Lập Bảng lương

## 📝 Mô tả

Ứng dụng web quản lý nhân viên và lập bảng lương hàng tháng cho trung tâm đào tạo.\
Được xây dựng bằng **HTML, CSS, JavaScript thuần** — không sử dụng framework phức tạp.\
Dữ liệu lưu trữ qua **JSON Server**, kiểm thử tự động bằng **Vitest** (Unit Test, Business Test) và **Playwright** (E2E UI Test).

---

## 🛠 Công nghệ sử dụng

| Công nghệ | Mục đích |
| --- | --- |
| HTML + CSS | Giao diện người dùng |
| JavaScript (ES Module) | Logic xử lý nghiệp vụ |
| Bootstrap 5 | Hỗ trợ layout, responsive |
| JSON Server | Giả lập REST API (thay database) |
| Vite | Dev server cho frontend |
| Vitest | Unit Test + Business Test |
| Playwright | E2E UI Test trên trình duyệt |

---

## 📁 Cấu trúc thư mục

```
employee-management-system/
├── index.html                  # Trang chủ
├── employees.html              # Trang quản lý nhân viên
├── payroll.html                # Trang lập bảng lương
├── db.json                     # Cơ sở dữ liệu JSON Server
├── package.json                # Cấu hình project & scripts
├── playwright.config.js        # Cấu hình Playwright
├── .gitignore
│
├── src/
│   ├── css/
│   │   └── style.css           # Giao diện tùy chỉnh
│   └── js/
│       ├── api.js              # Gọi API tới JSON Server
│       ├── salaryCalculator.js # Công thức tính lương (pure functions)
│       ├── employeeService.js  # Nghiệp vụ quản lý nhân viên
│       ├── payrollService.js   # Nghiệp vụ bảng lương
│       ├── employeesPage.js    # Kết nối UI trang nhân viên
│       └── payrollPage.js      # Kết nối UI trang bảng lương
│
├── tests/
│   ├── resetDb.js              # Script reset database trước E2E
│   ├── unit/
│   │   └── salaryCalculator.test.js    # Unit Test (UT01–UT10)
│   ├── business/
│   │   └── payrollBusiness.test.js     # Business Test (BT01–BT10)
│   └── e2e/
│       ├── employees.spec.js           # E2E Test nhân viên (E2E01–E2E06)
│       └── payroll.spec.js             # E2E Test bảng lương (E2E07–E2E14)
│
└── README.md
```

---

## ⚙️ Chức năng chính

### Trang 1: Quản lý Nhân viên (`employees.html`)

- Xem danh sách nhân viên
- Thêm nhân viên mới (có validate dữ liệu)
- Sửa thông tin nhân viên
- Ngừng hoạt động / kích hoạt lại nhân viên
- Tìm kiếm theo mã NV, họ tên, phòng ban
- Lọc theo trạng thái (active / inactive)

### Trang 2: Lập Bảng lương (`payroll.html`)

- Chọn tháng/năm và tạo bảng lương mới
- Tải bảng lương đã lưu
- Nhập ngày công, tăng ca, thưởng, khấu trừ, tạm ứng
- Tự động tính lương real-time khi thay đổi input
- Lưu bảng lương nháp (draft)
- Khóa bảng lương (locked — không cho chỉnh sửa)

---

## 📐 Công thức tính lương

| Khoản mục | Công thức |
| --- | --- |
| **Lương ngày công** | `baseSalary × salaryCoefficient × actualWorkingDays / standardWorkingDays` |
| **Lương giờ** | `baseSalary × salaryCoefficient / standardWorkingDays / 8` |
| **Lương tăng ca** | `hourlyRate × overtimeHours × 1.5` |
| **Tổng thu nhập** | `workingDaySalary + allowance + overtimePay + bonus` |
| **Bảo hiểm (10.5%)** | `baseSalary × salaryCoefficient × 0.105` |
| **Thu nhập chịu thuế** | `grossIncome - insurance - 11.000.000 - (dependentCount × 4.400.000)` |
| **Thuế TNCN (5%)** | `taxableIncome × 0.05` (nếu taxableIncome &gt; 0, ngược lại = 0) |
| **Thực nhận** | `grossIncome - insurance - tax - deduction - advance` |

> Tất cả kết quả tiền tệ được làm tròn bằng `Math.round()`.

---

## 🚀 Cách cài đặt

```bash
# 1. Clone hoặc tải project về
cd employee-management-system

# 2. Cài đặt các package
npm install

# 3. Cài trình duyệt cho Playwright (chỉ cần chạy 1 lần)
npx playwright install
```

---

## ▶️ Cách chạy ứng dụng

### Bước 1: Khởi chạy JSON Server (cổng 3000)

```bash
npm run server
```

> JSON Server sẽ đọc file `db.json` và tạo REST API tại `http://localhost:3000`

### Bước 2: Khởi chạy giao diện web (cổng 5173)

```bash
npm run dev
```

> Mở trình duyệt tại `http://localhost:5173`

⚠️ **Quan trọng**: Phải chạy **cả 2 terminal** cùng lúc (JSON Server + Vite).

---

## 🧪 Cách chạy Test

### Unit Test (Vitest)

Test các hàm tính lương trong `salaryCalculator.js`:

```bash
npm run test:unit
```

### Business Test (Vitest + Mock)

Test nghiệp vụ bảng lương — mock API, không cần JSON Server:

```bash
npm run test:business
```

### Chạy tất cả Vitest (Unit + Business)

```bash
npm run test
```

### E2E UI Test (Playwright)

Test giao diện trên trình duyệt thật — **tự động khởi chạy** Vite + JSON Server:

```bash
npm run test:e2e
```

---

## 📋 Danh sách Test Case

### Unit Test — `salaryCalculator.test.js` (10 test cases)

| Mã | Mô tả |
| --- | --- |
| UT01 | Tính lương đủ 26 ngày công |
| UT02 | Tính lương 13/26 ngày công (nửa tháng) |
| UT03 | Tăng ca 0 giờ → overtimePay = 0 |
| UT04 | Tăng ca 8 giờ tính đúng công thức |
| UT05 | Gross income = lương + phụ cấp + tăng ca + thưởng |
| UT06 | Insurance = baseSalary × coefficient × 10.5% |
| UT07 | Thu nhập chưa tới mức chịu thuế → tax = 0 |
| UT08 | Thu nhập vượt mức → tax = taxableIncome × 5% |
| UT09 | Net salary = gross - insurance - tax - khấu trừ - tạm ứng |
| UT10 | calculatePayrollItem trả về đầy đủ các trường |

### Business Test — `payrollBusiness.test.js` (10 test cases)

| Mã | Mô tả |
| --- | --- |
| BT01 | Chỉ nhân viên active được đưa vào bảng lương |
| BT02 | Nhân viên inactive không có trong bảng lương |
| BT03 | Không cho tạo trùng bảng lương cùng tháng/năm |
| BT04 | Thông tin nhân viên được snapshot vào payroll item |
| BT05 | Cập nhật ngày công làm thay đổi netSalary |
| BT06 | Cập nhật thưởng làm tăng grossIncome |
| BT07 | Cập nhật khấu trừ làm giảm netSalary |
| BT08 | Tổng quỹ lương = tổng netSalary tất cả nhân viên |
| BT09 | Khóa bảng lương chuyển status thành locked |
| BT10 | Không cho sửa bảng lương đã locked |

### E2E Test — `employees.spec.js` (6 test cases)

| Mã | Mô tả |
| --- | --- |
| E2E01 | Mở trang và kiểm tra tiêu đề |
| E2E02 | Thêm nhân viên mới thành công |
| E2E03 | Không cho thêm khi thiếu họ tên |
| E2E04 | Tìm kiếm nhân viên theo tên |
| E2E05 | Cập nhật hệ số lương thành công |
| E2E06 | Ngừng hoạt động nhân viên thành công |

### E2E Test — `payroll.spec.js` (8 test cases)

| Mã | Mô tả |
| --- | --- |
| E2E07 | Mở trang và kiểm tra tiêu đề |
| E2E08 | Tạo bảng lương tháng mới thành công |
| E2E09 | Không cho tạo bảng lương trùng tháng/năm |
| E2E10 | Nhập ngày công → hệ thống tính lại lương |
| E2E11 | Nhập thưởng → lương thực nhận tăng |
| E2E12 | Nhập tạm ứng → lương thực nhận giảm |
| E2E13 | Khóa bảng lương thành công |
| E2E14 | Bảng lương đã khóa không cho chỉnh sửa |

---

## 💾 Ghi chú về dữ liệu `db.json`

- File `db.json` là **cơ sở dữ liệu giả lập** của JSON Server.
- Khi chạy E2E test, script `tests/resetDb.js` sẽ **tự động reset** dữ liệu về trạng thái ban đầu (5 nhân viên mẫu, 0 bảng lương).
- Nếu dữ liệu bị sai sau khi test, chạy lệnh:

```bash
node tests/resetDb.js
```

### Dữ liệu nhân viên mẫu

| Mã NV | Họ tên | Phòng ban | Trạng thái |
| --- | --- | --- | --- |
| NV001 | Nguyễn Văn A | Đào tạo | active |
| NV002 | Trần Thị B | Tư vấn | active |
| NV003 | Lê Hoàng C | Kỹ thuật | active |
| NV004 | Phạm Minh D | Đào tạo | active |
| NV005 | Hoàng Văn E | Hành chính | inactive |

---

## 📸 Ảnh chụp màn hình cần nộp

Khi nộp bài, sinh viên cần chụp các ảnh sau:

1. **Trang chủ** — `index.html`
2. **Trang nhân viên** — Danh sách nhân viên đã load thành công
3. **Thêm nhân viên** — Form đã điền + thông báo thành công
4. **Trang bảng lương** — Bảng lương tháng đã tạo (status: draft)
5. **Bảng lương đã khóa** — Bảng lương status: locked, input disabled
6. **Unit Test pass** — Terminal hiển thị kết quả `npm run test:unit`
7. **Business Test pass** — Terminal hiển thị kết quả `npm run test:business`
8. **E2E Test pass** — Terminal hiển thị kết quả `npm run test:e2e`

---

## 👨‍💻 Tác giả

Sinh viên thực hiện bài tập thực hành kiểm thử phần mềm.

---