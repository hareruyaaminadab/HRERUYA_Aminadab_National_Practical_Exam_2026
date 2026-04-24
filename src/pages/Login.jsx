import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';

const Login = () => {
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Check localStorage for demo users
    const storedUsers = JSON.parse(localStorage.getItem('demo_users') || '[]');
    const demoUsers = storedUsers.length > 0 ? storedUsers : [
      { id: 1, username: 'admin', password: 'admin123', role: 'admin', name: 'Admin User' },
      { id: 2, username: 'manager', password: 'manager123', role: 'manager', name: 'Manager User' },
      { id: 3, username: 'employee', password: 'employee123', role: 'employee', name: 'Employee User' },
    ];

    // Find matching user
    const user = demoUsers.find(u => u.username === formData.username && u.password === formData.password);
    
    if (user) {
      const demoToken = 'demo-token-' + user.id;
      sessionStorage.setItem('token', demoToken);
      sessionStorage.setItem('user', JSON.stringify(user));
      navigate('/employees');
      setLoading(false);
      return;
    }

    // Fallback to API call
    try {
      const response = await authAPI.login(formData);
      const { token, user } = response.data;
      sessionStorage.setItem('token', token);
      sessionStorage.setItem('user', JSON.stringify(user));
      navigate('/employees');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid username or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-gray-100">
      <div className="card w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-primary">SmartPark EPMS</h1>
          <p className="text-gray-600 mt-2">Employee Payroll Management System</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
              Username
            </label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
              className="input-field"
              placeholder="Enter username"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              className="input-field"
              placeholder="Enter password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-500">
          <p>Demo credentials: admin / admin123</p>
        </div>
      </div>
    </div>
  );
};

export default Login;

