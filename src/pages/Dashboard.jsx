import React, { useState, useEffect } from 'react';
import { employeeAPI, departmentAPI, salaryAPI } from '../services/api';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    totalDepartments: 0,
    totalSalaries: 0,
    totalNetPaid: 0,
  });
  const [recentEmployees, setRecentEmployees] = useState([]);
  const [recentSalaries, setRecentSalaries] = useState([]);
  const [departmentStats, setDepartmentStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [empRes, deptRes, salRes] = await Promise.all([
        employeeAPI.getAll(),
        departmentAPI.getAll(),
        salaryAPI.getAll(),
      ]);

      const employees = empRes.data || [];
      const departments = deptRes.data || [];
      const salaries = salRes.data || [];

      const totalNetPaid = salaries.reduce((sum, s) => sum + parseFloat(s.netSalary || 0), 0);

      setStats({
        totalEmployees: employees.length,
        totalDepartments: departments.length,
        totalSalaries: salaries.length,
        totalNetPaid,
      });

      setRecentEmployees(employees.slice(-5).reverse());
      setRecentSalaries(salaries.slice(-5).reverse());

      const deptMap = {};
      employees.forEach((emp) => {
        deptMap[emp.departmentCode] = (deptMap[emp.departmentCode] || 0) + 1;
      });
      const deptStats = Object.entries(deptMap).map(([code, count]) => {
        const dept = departments.find((d) => d.departmentCode === code);
        return { code, name: dept?.departmentName || code, count };
      });
      setDepartmentStats(deptStats);
    } catch (error) {
      console.error('Dashboard error:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon, color, link }) => (
    <Link to={link} className="card hover:shadow-lg transition-shadow cursor-pointer">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className={`text-3xl font-bold ${color} mt-1`}>{value}</p>
        </div>
        <div className={`p-3 rounded-full ${color.replace('text-', 'bg-').replace('600', '100')}`}>
          <span className="text-2xl">{icon}</span>
        </div>
      </div>
    </Link>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Employees" value={stats.totalEmployees} icon="👥" color="text-blue-600" link="/employees" />
        <StatCard title="Departments" value={stats.totalDepartments} icon="🏢" color="text-purple-600" link="/departments" />
        <StatCard title="Salary Records" value={stats.totalSalaries} icon="💰" color="text-green-600" link="/salaries" />
        <StatCard title="Total Net Paid" value={`${stats.totalNetPaid.toLocaleString()} RWF`} icon="💵" color="text-orange-600" link="/reports" />
      </div>

      {/* Department Distribution */}
      <div className="card">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Department Distribution</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {departmentStats.map((dept) => (
            <div key={dept.code} className="bg-gray-50 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-primary">{dept.count}</p>
              <p className="text-sm text-gray-600 mt-1">{dept.name}</p>
              <p className="text-xs text-gray-400">{dept.code}</p>
            </div>
          ))}
          {departmentStats.length === 0 && (
            <p className="text-gray-500 col-span-full text-center py-4">No department data available</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Employees */}
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-800">Recent Employees</h2>
            <Link to="/employees" className="text-sm text-primary hover:underline">View All</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="table-header">Name</th>
                  <th className="table-header">Position</th>
                  <th className="table-header">Dept</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {recentEmployees.length === 0 ? (
                  <tr><td colSpan="3" className="table-cell text-center text-gray-500 py-4">No employees</td></tr>
                ) : (
                  recentEmployees.map((emp) => (
                    <tr key={emp.employeeNumber} className="hover:bg-gray-50">
                      <td className="table-cell">{emp.firstName} {emp.lastName}</td>
                      <td className="table-cell">{emp.position}</td>
                      <td className="table-cell"><span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">{emp.departmentCode}</span></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Salaries */}
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-800">Recent Salaries</h2>
            <Link to="/salaries" className="text-sm text-primary hover:underline">View All</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="table-header">Employee</th>
                  <th className="table-header">Month</th>
                  <th className="table-header">Net Salary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {recentSalaries.length === 0 ? (
                  <tr><td colSpan="3" className="table-cell text-center text-gray-500 py-4">No salary records</td></tr>
                ) : (
                  recentSalaries.map((sal) => (
                    <tr key={sal.id} className="hover:bg-gray-50">
                      <td className="table-cell">{sal.employeeName || sal.employeeNumber}</td>
                      <td className="table-cell">{sal.month}</td>
                      <td className="table-cell font-semibold text-green-700">{parseFloat(sal.netSalary).toLocaleString()} RWF</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

