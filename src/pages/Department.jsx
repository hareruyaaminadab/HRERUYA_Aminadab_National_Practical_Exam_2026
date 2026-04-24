import React, { useState, useEffect } from 'react';
import { departmentAPI } from '../services/api';

const Department = () => {
  const [departments, setDepartments] = useState([]);
  const [filteredDepartments, setFilteredDepartments] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    departmentCode: '',
    departmentName: '',
    grossSalary: '',
  });
  const [loading, setLoading] = useState(false);
  const [tableLoading, setTableLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    setTableLoading(true);
    try {
      const response = await departmentAPI.getAll();
      setDepartments(response.data);
      setFilteredDepartments(response.data);
    } catch (error) {
      console.error('Error fetching departments:', error);
    } finally {
      setTableLoading(false);
    }
  };

  useEffect(() => {
    const filtered = departments.filter((dept) =>
      `${dept.departmentCode} ${dept.departmentName}`.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredDepartments(filtered);
  }, [searchTerm, departments]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      await departmentAPI.create({
        ...formData,
        grossSalary: parseFloat(formData.grossSalary),
      });
      setMessage({ type: 'success', text: 'Department added successfully!' });
      setFormData({ departmentCode: '', departmentName: '', grossSalary: '' });
      fetchDepartments();
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Error adding department' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="card">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Add New Department</h2>
        
        {message.text && (
          <div className={`mb-4 px-4 py-3 rounded-md text-sm ${
            message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
          }`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Department Code</label>
            <input type="text" name="departmentCode" value={formData.departmentCode} onChange={handleChange} required className="input-field" placeholder="e.g., CW" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Department Name</label>
            <input type="text" name="departmentName" value={formData.departmentName} onChange={handleChange} required className="input-field" placeholder="e.g., Carwash" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Gross Salary (RWF)</label>
            <input type="number" name="grossSalary" value={formData.grossSalary} onChange={handleChange} required className="input-field" placeholder="e.g., 300000" />
          </div>
          <div className="md:col-span-3">
            <button type="submit" disabled={loading} className="btn-primary disabled:opacity-50">
              {loading ? 'Saving...' : 'Save Department'}
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <h2 className="text-2xl font-bold text-gray-800">Department List</h2>
          <div className="relative w-full sm:w-64">
            <input
              type="text"
              placeholder="Search departments..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
            <svg className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {tableLoading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="table-header">Code</th>
                  <th className="table-header">Name</th>
                  <th className="table-header">Gross Salary (RWF)</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredDepartments.length === 0 ? (
                  <tr><td colSpan="3" className="table-cell text-center text-gray-500 py-8">No departments found</td></tr>
                ) : (
                  filteredDepartments.map((dept) => (
                    <tr key={dept.departmentCode} className="hover:bg-gray-50 transition-colors">
                      <td className="table-cell font-medium"><span className="px-2 py-1 bg-primary text-white text-xs rounded-full">{dept.departmentCode}</span></td>
                      <td className="table-cell font-medium">{dept.departmentName}</td>
                      <td className="table-cell font-semibold">{parseFloat(dept.grossSalary).toLocaleString()} RWF</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
        <p className="text-sm text-gray-500 mt-4">Total: {filteredDepartments.length} department(s)</p>
      </div>
    </div>
  );
};

export default Department;

