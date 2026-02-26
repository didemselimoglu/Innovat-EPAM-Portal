/**
 * Submit Idea Page - Frontend T050
 * Form for submitting innovation ideas with optional file attachment
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ideaService from '../services/ideaService';

const VALID_CATEGORIES = [
  'Process Improvement',
  'Cost Reduction',
  'Innovation',
  'Quality Enhancement',
  'Customer Experience',
  'Sustainability',
  'Technology',
  'Other',
];

export const SubmitIdea = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Process Improvement',
    file: null,
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Redirect if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4">
        <div className="bg-white rounded-lg shadow-md p-8 max-w-md w-full text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Access Denied</h2>
          <p className="text-gray-600 mb-6">You must be logged in to submit ideas.</p>
          <button
            onClick={() => navigate('/login')}
            className="w-full bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-700 transition"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    } else if (formData.title.length > 200) {
      newErrors.title = 'Title must not exceed 200 characters';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    } else if (formData.description.length > 5000) {
      newErrors.description = 'Description must not exceed 5000 characters';
    }

    if (!formData.category.trim()) {
      newErrors.category = 'Category is required';
    } else if (!VALID_CATEGORIES.includes(formData.category)) {
      newErrors.category = 'Invalid category selected';
    }

    // File validation only if file selected
    if (formData.file) {
      if (formData.file.size > 10 * 1024 * 1024) {
        newErrors.file = 'File size must not exceed 10MB';
      }

      const allowedTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'text/plain',
        'image/jpeg',
        'image/png',
      ];

      if (!allowedTypes.includes(formData.file.type)) {
        newErrors.file = 'File type not allowed. Allowed: PDF, Word, Excel, TXT, JPG, PNG';
      }
    }

    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    setFormData((prev) => ({
      ...prev,
      file,
    }));
    // Clear file error
    if (errors.file) {
      setErrors((prev) => ({
        ...prev,
        file: '',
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
    setSuccessMessage('');

    try {
      console.log('📝 Submitting idea:', formData.title);

      const formDataToSubmit = new FormData();
      formDataToSubmit.append('title', formData.title);
      formDataToSubmit.append('description', formData.description);
      formDataToSubmit.append('category', formData.category);

      if (formData.file) {
        formDataToSubmit.append('file', formData.file);
      }

      const result = await ideaService.submitIdea(formDataToSubmit);

      console.log('✅ Idea submitted successfully:', result);

      setSuccessMessage(`Idea "${formData.title}" submitted successfully!`);

      // Reset form
      setFormData({
        title: '',
        description: '',
        category: 'Process Improvement',
        file: null,
      });
      setErrors({});

      // Redirect after 2 seconds
      setTimeout(() => {
        navigate('/ideas');
      }, 2000);
    } catch (err) {
      console.error('❌ Submission failed:', err);
      setErrors({
        submit: err.error || err.message || 'Failed to submit idea. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-8">Submit Your Idea</h1>

          {successMessage && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-green-800 font-medium">✅ {successMessage}</p>
            </div>
          )}

          {errors.submit && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-800 font-medium">❌ {errors.submit}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div>
              <label htmlFor="title" className="block text-sm font-semibold text-gray-700 mb-2">
                Idea Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter your idea title (max 200 characters)"
                maxLength={200}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition ${
                  errors.title
                    ? 'border-red-500 focus:ring-red-300 bg-red-50'
                    : 'border-gray-300 focus:ring-indigo-300 bg-white'
                }`}
              />
              <div className="flex justify-between mt-1">
                <p className="text-sm text-red-500">{errors.title}</p>
                <span className="text-xs text-gray-500">{formData.title.length}/200</span>
              </div>
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-sm font-semibold text-gray-700 mb-2">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe your idea in detail (max 5000 characters)"
                maxLength={5000}
                rows={6}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition ${
                  errors.description
                    ? 'border-red-500 focus:ring-red-300 bg-red-50'
                    : 'border-gray-300 focus:ring-indigo-300 bg-white'
                }`}
              />
              <div className="flex justify-between mt-1">
                <p className="text-sm text-red-500">{errors.description}</p>
                <span className="text-xs text-gray-500">{formData.description.length}/5000</span>
              </div>
            </div>

            {/* Category */}
            <div>
              <label htmlFor="category" className="block text-sm font-semibold text-gray-700 mb-2">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition ${
                  errors.category
                    ? 'border-red-500 focus:ring-red-300 bg-red-50'
                    : 'border-gray-300 focus:ring-indigo-300 bg-white'
                }`}
              >
                {VALID_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {errors.category && <p className="text-sm text-red-500 mt-1">{errors.category}</p>}
            </div>

            {/* File Upload (Optional) */}
            <div>
              <label htmlFor="file" className="block text-sm font-semibold text-gray-700 mb-2">
                Attachment (Optional) 📎
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-indigo-400 transition">
                <input
                  type="file"
                  id="file"
                  name="file"
                  onChange={handleFileChange}
                  className="hidden"
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.jpg,.jpeg,.png"
                />
                <label htmlFor="file" className="cursor-pointer">
                  <p className="text-gray-600 font-medium">
                    🔗 Click to upload or drag and drop
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    PDF, Word, Excel, TXT, JPG, PNG (max 10MB)
                  </p>
                  {formData.file && (
                    <p className="text-sm text-green-600 mt-2 font-medium">
                      ✓ {formData.file.name}
                    </p>
                  )}
                </label>
              </div>
              {errors.file && <p className="text-sm text-red-500 mt-2">{errors.file}</p>}
            </div>

            {/* Submitter Info */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-gray-700">
                <strong>Submitting as:</strong> {user?.email}
              </p>
            </div>

            {/* Buttons */}
            <div className="flex gap-4 pt-6">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 bg-indigo-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                {isSubmitting ? '💾 Submitting...' : '✨ Submit Idea'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/ideas')}
                disabled={isSubmitting}
                className="flex-1 bg-gray-300 text-gray-800 py-3 px-6 rounded-lg font-semibold hover:bg-gray-400 disabled:opacity-50 transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SubmitIdea;
