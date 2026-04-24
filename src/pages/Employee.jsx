import React, { useState, useEffect } from 'react';
import { employeeAPI } from '../services/api';

const Employee = () => {
  const [employees, setEmployees] = useState([]);
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    employeeNumber: '',
    firstName: '',
    lastName: '',
    position: '',
    address: '',
    telephone: '',
    gender: '',
    hiredDate: '',
    departmentCode: '',
  });
  const [loading, setLoading] = useState(false);
  const [tableLoading, setTableLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    setTableLoading(true);
    try {
      const response = await employeeAPI.getAll();
      setEmployees(response.data);
      setFilteredEmployees(response.data);
    } catch (error) {
      console.log('API not available, using localStorage demo data');
      // Fallback to localStorage demo data
      const storedEmployees = JSON.parse(localStorage.getItem('demo_employees') || '[]');
      if (storedEmployees.length > 0) {
        // Transform demo data to match expected format
        const transformed = storedEmployees.map(emp => ({
          employeeNumber: `EMP${String(emp.id).padStart(3, '0')}`,
          firstName: emp.name.split(' ')[0],
          lastName: emp.name.split(' ').slice(1).join(' '),
          position: emp.position,
          address: 'N/A',
          telephone: '0780000000',
          gender: 'Male',
          hiredDate: emp.joinDate,
          departmentCode: `D${emp.department}`,
        }));
        setEmployees(transformed);
        setFilteredEmployees(transformed);
      } else {
        setEmployees([]);
        setFilteredEmployees([]);
      }
    } finally {
      setTableLoading(false);
    }
  };

  useEffect(() => {
    const filtered = employees.filter((emp) =>
      `${emp.firstName} ${emp.lastName} ${emp.employeeNumber} ${emp.position} ${emp.departmentCode}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
    );
    setFilteredEmployees(filtered);
  }, [searchTerm, employees]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      await employeeAPI.create(formData);
      setMessage({ type: 'success', text: 'Employee added successfully!' });
      setFormData({
        employeeNumber: '',
        firstName: '',
        lastName: '',
        position: '',
        address: '',
        telephone: '',
        gender: '',
        hiredDate: '',
        departmentCode: '',
      });
      fetchEmployees();
    } catch (error) {
      // If API fails, save to localStorage
      console.log('API not available, saving to localStorage');
      const storedEmployees = JSON.parse(localStorage.getItem('demo_employees') || '[]');
      const newEmployee = {
        id: storedEmployees.length + 1,
        name: `${formData.firstName} ${formData.lastName}`,
        email: `${formData.firstName.toLowerCase()}@smartpark.com`,
        department: parseInt(formData.departmentCode.replace(/\D/g, '')) || 1,
        position: formData.position,
        salary: 45000,
        joinDate: formData.hiredDate,
      };
      localStorage.setItem('demo_employees', JSON.stringify([...storedEmployees, newEmployee]));
      setMessage({ type: 'success', text: 'Employee added successfully!' });
      setFormData({
        employeeNumber: '',
        firstName: '',
        lastName: '',
        position: '',
        address: '',
        telephone: '',
        gender: '',
        hiredDate: '',
        departmentCode: '',
      });
      fetchEmployees();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="card">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Add New Employee</h2>
        
        {message.text && (
          <div className={`mb-4 px-4 py-3 rounded-md text-sm ${
            message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
          }`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Employee Number</label>
            <input type="text" name="employeeNumber" value={formData.employeeNumber} onChange={handleChange} required className="input-field" placeholder="e.g., EMP001" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
            <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} required className="input-field" placeholder="Enter first name" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
            <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} required className="input-field" placeholder="Enter last name" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Position</label>
            <input type="text" name="position" value={formData.position} onChange={handleChange} required className="input-field" placeholder="Enter position" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
            <input type="text" name="address" value={formData.address} onChange={handleChange} required className="input-field" placeholder="Enter address" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Telephone</label>
            <input type="tel" name="telephone" value={formData.telephone} onChange={handleChange} required className="input-field" placeholder="e.g., 078xxxxxxx" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
            <select name="gender" value={formData.gender} onChange={handleChange} required className="input-field">
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Hired Date</label>
            <input type="date" name="hiredDate" value={formData.hiredDate} onChange={handleChange} required className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Department Code</label>
            <input type="text" name="departmentCode" value={formData.departmentCode} onChange={handleChange} required className="input-field" placeholder="e.g., CW, ST, MC, ADMS" />
          </div>
          <div className="md:col-span-2">
            <button type="submit" disabled={loading} className="btn-primary disabled:opacity-50">
              {loading ? 'Saving...' : 'Save Employee'}
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <h2 className="text-2xl font-bold text-gray-800">Employee List</h2>
          <div className="relative w-full sm:w-64">
            <input
              type="text"
              placeholder="Search employees..."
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
                  <th className="table-header">Emp No</th>
                  <th className="table-header">Name</th>
                  <th className="table-header">Position</th>
                  <th className="table-header">Telephone</th>
                  <th className="table-header">Gender</th>
                  <th className="table-header">Hired Date</th>
                  <th className="table-header">Dept</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredEmployees.length === 0 ? (
                  <tr><td colSpan="7" className="table-cell text-center text-gray-500 py-8">No employees found</td></tr>
                ) : (
                  filteredEmployees.map((emp) => (
                    <tr key={emp.employeeNumber} className="hover:bg-gray-50 transition-colors">
                      <td className="table-cell font-medium">{emp.employeeNumber}</td>
                      <td className="table-cell">{emp.firstName} {emp.lastName}</td>
                      <td className="table-cell"><span className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-full">{emp.position}</span></td>
                      <td className="table-cell">{emp.telephone}</td>
                      <td className="table-cell">{emp.gender}</td>
                      <td className="table-cell">{new Date(emp.hiredDate).toLocaleDateString()}</td>
                      <td className="table-cell"><span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">{emp.departmentCode}</span></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
        <p className="text-sm text-gray-500 mt-4">Total: {filteredEmployees.length} employee(s)</p>
      </div>
    </div>
  );
};

export default Employee;

