import React, { useState } from 'react';
import { reportAPI } from '../services/api';

const Reports = () => {
  const [selectedMonth, setSelectedMonth] = useState('');
  const [payrollData, setPayrollData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [summary, setSummary] = useState({ totalGross: 0, totalDeduction: 0, totalNet: 0 });

  const generateReport = async () => {
    if (!selectedMonth) {
      setMessage('Please select a month');
      return;
    }
    setLoading(true);
    setMessage('');
    try {
      const response = await reportAPI.getMonthlyPayroll(selectedMonth);
      const data = response.data;
      setPayrollData(data);
      const totalGross = data.reduce((sum, item) => sum + parseFloat(item.grossSalary || 0), 0);
      const totalDeduction = data.reduce((sum, item) => sum + parseFloat(item.totalDeduction || 0), 0);
      const totalNet = data.reduce((sum, item) => sum + parseFloat(item.netSalary || 0), 0);
      setSummary({ totalGross, totalDeduction, totalNet });
    } catch (error) {
      setMessage(error.response?.data?.message || 'Error generating report');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8">
      <div className="card">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Monthly Payroll Report</h2>
        
        <div className="flex flex-col sm:flex-row gap-4 items-end mb-6">
          <div className="w-full sm:w-auto">
            <label className="block text-sm font-medium text-gray-700 mb-1">Select Month</label>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="input-field"
            />
          </div>
          <button
            onClick={generateReport}
            disabled={loading}
            className="btn-primary disabled:opacity-50"
          >
            {loading ? 'Generating...' : 'Generate Report'}
          </button>
          {payrollData.length > 0 && (
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-md font-medium transition"
            >
              Print Report
            </button>
          )}
        </div>

        {message && (
          <div className="mb-4 px-4 py-3 rounded-md text-sm bg-red-50 text-red-700 border border-red-200">
            {message}
          </div>
        )}
      </div>

      {payrollData.length > 0 && (
        <div className="card print:shadow-none">
          <div className="text-center mb-6 print:mb-4">
            <h3 className="text-xl font-bold text-primary">SmartPark Ltd</h3>
            <p className="text-gray-600">Rubavu District, Western Province, Rwanda</p>
            <p className="text-gray-600 mt-1">Monthly Payroll Report - {selectedMonth}</p>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 border">
              <thead className="bg-gray-100">
                <tr>
                  <th className="table-header border">#</th>
                  <th className="table-header border">First Name</th>
                  <th className="table-header border">Last Name</th>
                  <th className="table-header border">Position</th>
                  <th className="table-header border">Department</th>
                  <th className="table-header border text-right">Gross Salary</th>
                  <th className="table-header border text-right">Deduction</th>
                  <th className="table-header border text-right">Net Salary</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {payrollData.map((item, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="table-cell border">{index + 1}</td>
                    <td className="table-cell border">{item.firstName}</td>
                    <td className="table-cell border">{item.lastName}</td>
                    <td className="table-cell border">{item.position}</td>
                    <td className="table-cell border">{item.departmentName}</td>
                    <td className="table-cell border text-right">{parseFloat(item.grossSalary).toLocaleString()} RWF</td>
                    <td className="table-cell border text-right">{parseFloat(item.totalDeduction).toLocaleString()} RWF</td>
                    <td className="table-cell border text-right font-semibold">{parseFloat(item.netSalary).toLocaleString()} RWF</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-gray-50 font-semibold">
                <tr>
                  <td colSpan="5" className="table-cell border text-right">TOTALS:</td>
                  <td className="table-cell border text-right">{summary.totalGross.toLocaleString()} RWF</td>
                  <td className="table-cell border text-right">{summary.totalDeduction.toLocaleString()} RWF</td>
                  <td className="table-cell border text-right text-green-700">{summary.totalNet.toLocaleString()} RWF</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 print:hidden">
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <p className="text-sm text-blue-600 font-medium">Total Gross Salary</p>
              <p className="text-2xl font-bold text-blue-800">{summary.totalGross.toLocaleString()} RWF</p>
            </div>
            <div className="bg-red-50 p-4 rounded-lg border border-red-200">
              <p className="text-sm text-red-600 font-medium">Total Deductions</p>
              <p className="text-2xl font-bold text-red-800">{summary.totalDeduction.toLocaleString()} RWF</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <p className="text-sm text-green-600 font-medium">Total Net Salary</p>
              <p className="text-2xl font-bold text-green-800">{summary.totalNet.toLocaleString()} RWF</p>
            </div>
          </div>

          <div className="mt-8 text-sm text-gray-500 print:mt-4">
            <p>Generated on: {new Date().toLocaleString()}</p>
            <p className="mt-4">_________________________</p>
            <p>HR Manager Signature</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;

