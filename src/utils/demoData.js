// Demo data for localStorage
// Run this once to populate localStorage with demo data

const initializeDemoData = () => {
  // Demo users
  const users = [
    { id: 1, username: 'admin', password: 'admin123', role: 'admin', name: 'Admin User', email: 'admin@smartpark.com' },
    { id: 2, username: 'manager', password: 'manager123', role: 'manager', name: 'Manager User', email: 'manager@smartpark.com' },
    { id: 3, username: 'employee', password: 'employee123', role: 'employee', name: 'Employee User', email: 'employee@smartpark.com' },
  ];

  // Demo departments
  const departments = [
    { id: 1, name: 'Engineering', code: 'ENG', head: 'John Smith' },
    { id: 2, name: 'Human Resources', code: 'HR', head: 'Sarah Johnson' },
    { id: 3, name: 'Finance', code: 'FIN', head: 'Mike Brown' },
    { id: 4, name: 'Marketing', code: 'MKT', head: 'Emily Davis' },
    { id: 5, name: 'Operations', code: 'OPS', head: 'Robert Wilson' },
  ];

  // Demo employees
  const employees = [
    { id: 1, name: 'John Smith', email: 'john@smartpark.com', department: 1, position: 'Senior Developer', salary: 75000, joinDate: '2023-01-15' },
    { id: 2, name: 'Sarah Johnson', email: 'sarah@smartpark.com', department: 2, position: 'HR Manager', salary: 65000, joinDate: '2022-06-20' },
    { id: 3, name: 'Mike Brown', email: 'mike@smartpark.com', department: 3, position: 'Financial Analyst', salary: 55000, joinDate: '2023-03-10' },
    { id: 4, name: 'Emily Davis', email: 'emily@smartpark.com', department: 4, position: 'Marketing Lead', salary: 60000, joinDate: '2022-11-05' },
    { id: 5, name: 'Robert Wilson', email: 'robert@smartpark.com', department: 5, position: 'Operations Manager', salary: 70000, joinDate: '2021-08-12' },
    { id: 6, name: 'Lisa Anderson', email: 'lisa@smartpark.com', department: 1, position: 'Junior Developer', salary: 45000, joinDate: '2024-01-08' },
    { id: 7, name: 'David Martinez', email: 'david@smartpark.com', department: 3, position: 'Accountant', salary: 50000, joinDate: '2023-07-22' },
    { id: 8, name: 'Jennifer Lee', email: 'jennifer@smartpark.com', department: 4, position: 'Content Writer', salary: 42000, joinDate: '2024-02-14' },
  ];

  // Demo salary records
  const salaryRecords = [
    { id: 1, employeeId: 1, month: '2026-04', basicSalary: 75000, allowances: 5000, deductions: 8000, netSalary: 72000 },
    { id: 2, employeeId: 2, month: '2026-04', basicSalary: 65000, allowances: 4000, deductions: 6500, netSalary: 61500 },
    { id: 3, employeeId: 3, month: '2026-04', basicSalary: 55000, allowances: 3500, deductions: 5500, netSalary: 52000 },
    { id: 4, employeeId: 4, month: '2026-04', basicSalary: 60000, allowances: 4000, deductions: 6000, netSalary: 58000 },
    { id: 5, employeeId: 5, month: '2026-04', basicSalary: 70000, allowances: 4500, deductions: 7500, netSalary: 67000 },
  ];

  // Save to localStorage
  localStorage.setItem('demo_users', JSON.stringify(users));
  localStorage.setItem('demo_departments', JSON.stringify(departments));
  localStorage.setItem('demo_employees', JSON.stringify(employees));
  localStorage.setItem('demo_salary_records', JSON.stringify(salaryRecords));

  console.log('✅ Demo data initialized in localStorage');
  console.log('📋 Demo login credentials:');
  console.log('   - Admin: admin / admin123');
  console.log('   - Manager: manager / manager123');
  console.log('   - Employee: employee / employee123');
};

// Auto-initialize on import
initializeDemoData();

export default initializeDemoData;