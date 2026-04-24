import React, { useState, useEffect } from 'react';
import { salaryAPI, employeeAPI } from '../services/api';

const Salary = () => {
  const [salaries, setSalaries] = useState([]);
  const [filteredSalaries, setFilteredSalaries] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    employeeNumber: '',
    grossSalary: '',
    totalDeduction: '',
    netSalary: '',
    month: '',
  });
  const [loading, setLoading] = useState(false);
  const [tableLoading, setTableLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchSalaries();
    fetchEmployees();
  }, []);

  const fetchSalaries = async () => {
    setTableLoading(true);
    try {
      const response = await salaryAPI.getAll();
      setSalaries(response.data);
      setFilteredSalaries(response.data);
    } catch (error) {
      console.error('Error fetching salaries:', error);
    } finally {
      setTableLoading(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await employeeAPI.getAll();
      setEmployees(response.data);
    } catch (error) {
      console.error('Error fetching employees:', error);
    }
  };

  useEffect(() => {
    const filtered = salaries.filter((sal) =>
      (sal.employeeName + ' ' + sal.employeeNumber + ' ' + sal.month).toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredSalaries(filtered);
  }, [searchTerm, salaries]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updated = { ...prev, [name]: value };
      if (name === 'grossSalary' || name === 'totalDeduction') {
        const gross = parseFloat(updated.grossSalary) || 0;
        const deduction = parseFloat(updated.totalDeduction) || 0;
        updated.netSalary = (gross - deduction).toString();
      }
      return updated;
    });
  };

  const resetForm = () => {
    setFormData({ employeeNumber: '', grossSalary: '', totalDeduction: '', netSalary: '', month: '' });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });
    try {
      const payload = {
        ...formData,
        grossSalary: parseFloat(formData.grossSalary),
        totalDeduction: parseFloat(formData.totalDeduction),
        netSalary: parseFloat(formData.netSalary),
      };
      if (editingId) {
        await salaryAPI.update(editingId, payload);
        setMessage({ type: 'success', text: 'Salary updated successfully!' });
      } else {
        await salaryAPI.create(payload);
        setMessage({ type: 'success', text: 'Salary added successfully!' });
      }
      resetForm();
      fetchSalaries();
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Error saving salary' });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (salary) => {
    setEditingId(salary.id);
    setFormData({
      employeeNumber: salary.employeeNumber,
      grossSalary: salary.grossSalary.toString(),
      totalDeduction: salary.totalDeduction.toString(),
      netSalary: salary.netSalary.toString(),
      month: salary.month,
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this salary record?')) return;
    try {
      await salaryAPI.delete(id);
      setMessage({ type: 'success', text: 'Salary deleted successfully!' });
      fetchSalaries();
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Error deleting salary' });
    }
  };

  const totalGross = filteredSalaries.reduce((sum, s) => sum + parseFloat(s.grossSalary || 0), 0);
  const totalDeduction = filteredSalaries.reduce((sum, s) => sum + parseFloat(s.totalDeduction || 0), 0);
  const totalNet = filteredSalaries.reduce((sum, s) => sum + parseFloat(s.netSalary || 0), 0);

  const msgClass = message.type === 'success'
    ? 'mb-4 px-4 py-3 rounded-md text-sm bg-green-50 text-green-700 border border-green-200'
    : 'mb-4 px-4 py-3 rounded-md text-sm bg-red-50 text-red-700 border border-red-200';

  return (
    <div className="space-y-8">
      <div className="card">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">
          {editingId ? 'Edit Salary' : 'Add New Salary'}
        </h2>
        {message.text && (
          <div className={msgClass}>
            {message.text}
          </div>
        )}
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Employee</label>
            <select name="employeeNumber" value={formData.employeeNumber} onChange={handleChange} required className="input-field">
              <option value="">Select Employee</option>
              {employees.map((emp) => (
                <option key={emp.employeeNumber} value={emp.employeeNumber}>
                  {emp.firstName} {emp.lastName} ({emp.employeeNumber})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Gross Salary (RWF)</label>
            <input type="number" name="grossSalary" value={formData.grossSalary} onChange={handleChange} required className="input-field" placeholder="e.g., 300000" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Total Deduction (RWF)</label>
            <input type="number" name="totalDeduction" value={formData.totalDeduction} onChange={handleChange} required className="input-field" placeholder="e.g., 20000" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Net Salary (RWF)</label>
            <input type="number" name="netSalary" value={formData.netSalary} readOnly className="input-field bg-gray-100" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Month</label>
            <input type="month" name="month" value={formData.month} onChange={handleChange} required className="input-field" />
          </div>
          <div className="flex items-end space-x-2">
            <button type="submit" disabled={loading} className="btn-primary disabled:opacity-50">
              {loading ? 'Saving...' : editingId ? 'Update Salary' : 'Save Salary'}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-md text-gray-700 font-medium transition">
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="card">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <h2 className="text-2xl font-bold text-gray-800">Salary Records</h2>
          <div className="relative w-full sm:w-64">
            <input
              type="text"
              placeholder="Search salaries..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
            <span className="absolute left-3 top-2.5 text-gray-400 text-sm">🔍</span>
          </div>
        </div>

        {filteredSalaries.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <p className="text-sm text-blue-600 font-medium">Total Gross</p>
              <p className="text-xl font-bold text-blue-800">{totalGross.toLocaleString()} RWF</p>
            </div>
            <div className="bg-red-50 p-4 rounded-lg border border-red-200">
              <p className="text-sm text-red-600 font-medium">Total Deductions</p>
              <p className="text-xl font-bold text-red-800">{totalDeduction.toLocaleString()} RWF</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <p className="text-sm text-green-600 font-medium">Total Net</p>
              <p className="text-xl font-bold text-green-800">{totalNet.toLocaleString()} RWF</p>
            </div>
          </div>
        )}

        {tableLoading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="table-header">Employee</th>
                  <th className="table-header">Gross Salary</th>
                  <th className="table-header">Deduction</th>
                  <th className="table-header">Net Salary</th>
                  <th className="table-header">Month</th>
                  <th className="table-header">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredSalaries.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="table-cell text-center text-gray-500 py-8">No salary records found</td>
                  </tr>
                ) : (
                  filteredSalaries.map((sal) => (
                    <tr key={sal.id} className="hover:bg-gray-50 transition-colors">
                      <td className="table-cell font-medium">{sal.employeeName || sal.employeeNumber}</td>
                      <td className="table-cell">{parseFloat(sal.grossSalary).toLocaleString()} RWF</td>
                      <td className="table-cell text-red-600">{parseFloat(sal.totalDeduction).toLocaleString()} RWF</td>
                      <td className="table-cell font-semibold text-green-700">{parseFloat(sal.netSalary).toLocaleString()} RWF</td>
                      <td className="table-cell">
                        <span className="px-2 py-1 bg-purple-50 text-purple-700 text-xs rounded-full">{sal.month}</span>
                      </td>
                      <td className="table-cell">
                        <div className="flex space-x-2">
                          <button onClick={() => handleEdit(sal)} className="px-3 py-1 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded text-sm font-medium transition">Edit</button>
                          <button onClick={() => handleDelete(sal.id)} className="px-3 py-1 bg-red-50 text-red-600 hover:bg-red-100 rounded text-sm font-medium transition">Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
        <p className="text-sm text-gray-500 mt-4">Total: {filteredSalaries.length} record(s)</p>
      </div>
    </div>
  );
};

export default Salary;
