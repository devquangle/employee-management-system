import fs from 'fs';
import path from 'path';

const cleanData = {
  employees: [
    {
      id: "1",
      employeeCode: "NV001",
      fullName: "Nguyễn Văn A",
      department: "Đào tạo",
      position: "Giảng viên",
      baseSalary: 10000000,
      salaryCoefficient: 1.2,
      allowance: 1000000,
      dependentCount: 1,
      status: "active",
      createdAt: "2026-07-01T08:00:00.000Z"
    },
    {
      id: "2",
      employeeCode: "NV002",
      fullName: "Trần Thị B",
      department: "Tư vấn",
      position: "Chuyên viên tư vấn",
      baseSalary: 12000000,
      salaryCoefficient: 1.0,
      allowance: 1500000,
      dependentCount: 0,
      status: "active",
      createdAt: "2026-07-01T08:30:00.000Z"
    },
    {
      id: "3",
      employeeCode: "NV003",
      fullName: "Lê Hoàng C",
      department: "Kỹ thuật",
      position: "Kỹ thuật viên",
      baseSalary: 8000000,
      salaryCoefficient: 1.1,
      allowance: 800000,
      dependentCount: 2,
      status: "active",
      createdAt: "2026-07-02T09:00:00.000Z"
    },
    {
      id: "4",
      employeeCode: "NV004",
      fullName: "Phạm Minh D",
      department: "Đào tạo",
      position: "Trợ giảng",
      baseSalary: 6000000,
      salaryCoefficient: 1.0,
      allowance: 500000,
      dependentCount: 0,
      status: "active",
      createdAt: "2026-07-02T09:15:00.000Z"
    },
    {
      id: "5",
      employeeCode: "NV005",
      fullName: "Hoàng Văn E",
      department: "Hành chính",
      position: "Nhân viên nhân sự",
      baseSalary: 9000000,
      salaryCoefficient: 1.3,
      allowance: 1200000,
      dependentCount: 1,
      status: "inactive",
      createdAt: "2026-07-02T10:00:00.000Z"
    }
  ],
  payrolls: []
};

fs.writeFileSync(path.resolve('db.json'), JSON.stringify(cleanData, null, 2), 'utf-8');
console.log('Database db.json has been reset successfully.');
