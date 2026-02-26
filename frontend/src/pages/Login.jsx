/**
 * Login Page - Frontend T033
 * User login form with email and password validation
 */

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const Login = () => {
  const navigate = useNavigate();
  const { login, loading, error: authError } = useAuth();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [selectedRole, setSelectedRole] = useState('submitter');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [roleWarning, setRoleWarning] = useState(null);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);
    setRoleWarning(null);

    try {
      const result = await login(formData.email, formData.password);
      
      // Check if actual role matches selected role
      if (result.user.role !== selectedRole) {
        setRoleWarning(
          `Note: Your account is registered as a ${result.user.role}. Redirecting to ${result.user.role} dashboard.`
        );
      }

      // Redirect based on actual user role from database
      setTimeout(() => {
        if (result.user.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/dashboard');
        }
      }, roleWarning ? 1500 : 0);
    } catch (err) {
      setErrors({
        submit: err.error || 'Login failed. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">InnovatEPAM</h1>
          <p className="text-gray-600">Innovation Portal</p>
        </div>

        <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Sign In</h2>

        {/* Role Selector */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <p className="text-sm font-medium text-gray-700 mb-3 text-center">Select Role:</p>
          <div className="flex gap-3">
            {/* Submitter Button */}
            <button
              type="button"
              onClick={() => {
                setSelectedRole('submitter');
                setRoleWarning(null);
              }}
              className={`flex-1 py-2 px-3 rounded-lg font-medium transition ${
                selectedRole === 'submitter'
                  ? 'bg-blue-600 text-white ring-2 ring-blue-300'
                  : 'bg-white text-gray-700 border border-gray-300 hover:border-gray-400'
              }`}
            >
              👤 Submitter
            </button>

            {/* Admin Button */}
            <button
              type="button"
              onClick={() => {
                setSelectedRole('admin');
                setRoleWarning(null);
              }}
              className={`flex-1 py-2 px-3 rounded-lg font-medium transition ${
                selectedRole === 'admin'
                  ? 'bg-purple-600 text-white ring-2 ring-purple-300'
                  : 'bg-white text-gray-700 border border-gray-300 hover:border-gray-400'
              }`}
            >
              👨‍💼 Admin
            </button>
          </div>
          <p className="text-xs text-gray-600 mt-2 text-center">
            {selectedRole === 'admin'
              ? '⚠️ Login with an admin account'
              : '✓ Standard innovation submitter account'}
          </p>
        </div>

        {/* Role Warning */}
        {roleWarning && (
          <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-yellow-800 text-sm">{roleWarning}</p>
          </div>
        )}

        {(errors.submit || authError) && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700 text-sm">{errors.submit || authError}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.email ? 'border-red-500' : 'border-gray-300'
              }`}
              disabled={isSubmitting || loading}
            />
            {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.password ? 'border-red-500' : 'border-gray-300'
              }`}
              disabled={isSubmitting || loading}
            />
            {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password}</p>}
          </div>

          <button
            type="submit"
            disabled={isSubmitting || loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded-lg transition duration-200"
          >
            {isSubmitting || loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        {/* Test Accounts Info */}
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-700">
          <p className="font-medium mb-2">💡 Testing:</p>
          <ul className="space-y-1">
            <li>• New accounts default to <strong>Submitter</strong> role</li>
            <li>• To test <strong>Admin</strong>, ask your administrator to promote you</li>
            <li>• Select your role above before signing in</li>
          </ul>
        </div>

        <p className="mt-6 text-center text-gray-600">
          Don't have an account?{' '}
          <Link to="/register" className="text-blue-600 hover:text-blue-800 font-medium">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
