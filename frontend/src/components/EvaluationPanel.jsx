/**
 * Evaluation Panel Component - T075
 * Panel for admins to evaluate ideas with status changes and comments
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import ideaService from '../services/ideaService';

const EvaluationPanel = ({ idea, onEvaluationComplete }) => {
  const { user } = useAuth();
  const [selectedStatus, setSelectedStatus] = useState('');
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [allowedTransitions, setAllowedTransitions] = useState([]);

  // Only show panel for admins
  if (!user || user.role !== 'admin') {
    return null;
  }

  // Don't show if no idea
  if (!idea) {
    return null;
  }

  // Load allowed transitions when component mounts or idea changes
  useEffect(() => {
    const loadAllowedTransitions = async () => {
      try {
        const transitions = await ideaService.getAllowedStatusTransitions(idea.id);
        setAllowedTransitions(transitions);
        
        // Reset selected status if current selection is no longer valid
        if (selectedStatus && !transitions.includes(selectedStatus)) {
          setSelectedStatus('');
        }
      } catch (error) {
        console.error('Failed to load allowed transitions:', error);
        setAllowedTransitions([]);
      }
    };

    loadAllowedTransitions();
  }, [idea.id, selectedStatus]);

  // Get status display name
  const getStatusDisplayName = (status) => {
    const displayNames = {
      'under_review': 'Under Review',
      'accepted': 'Accepted',
      'rejected': 'Rejected',
    };
    return displayNames[status] || status;
  };

  // Get status color for the current idea status
  const getCurrentStatusColor = (status) => {
    const colors = {
      'submitted': 'bg-blue-100 text-blue-800',
      'under_review': 'bg-yellow-100 text-yellow-800',
      'accepted': 'bg-green-100 text-green-800',
      'rejected': 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    // Validate form
    const newErrors = {};
    if (!selectedStatus) {
      newErrors.status = 'Please select a new status';
    }
    if (!comment || comment.trim().length === 0) {
      newErrors.comment = 'Comment is required for status changes';
    }
    if (comment && comment.trim().length > 2000) {
      newErrors.comment = 'Comment must not exceed 2000 characters';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await ideaService.updateIdeaStatus(idea.id, selectedStatus, comment.trim());
      
      // Reset form
      setSelectedStatus('');
      setComment('');
      setErrors({});
      
      // Notify parent component of successful evaluation
      if (onEvaluationComplete) {
        onEvaluationComplete(result);
      }
    } catch (error) {
      console.error('Evaluation failed:', error);
      
      // Handle specific error cases
      if (error.message.includes('Comment is required')) {
        setErrors({ comment: 'Comment is required for status changes' });
      } else if (error.message.includes('Invalid status transition')) {
        setErrors({ status: error.message });
      } else if (error.message.includes('Invalid status value')) {
        setErrors({ status: 'Invalid status value' });
      } else {
        setErrors({ general: error.message || 'Failed to update idea status' });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-gray-50 border rounded-lg p-6 mt-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Evaluation Panel</h3>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">Current Status:</span>
          <span className={`px-2 py-1 rounded text-sm font-medium ${getCurrentStatusColor(idea.status)}`}>
            {getStatusDisplayName(idea.status)}
          </span>
        </div>
      </div>

      {allowedTransitions.length === 0 ? (
        <div className="text-center py-4">
          <p className="text-gray-600">No status changes available for this idea.</p>
          <p className="text-sm text-gray-500 mt-1">
            {idea.status === 'accepted' || idea.status === 'rejected' 
              ? 'This idea has reached a final state.' 
              : 'This idea cannot be transitioned at this time.'}
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* General Error Message */}
          {errors.general && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {errors.general}
            </div>
          )}

          {/* Status Selection */}
          <div>
            <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
              New Status *
            </label>
            <select
              id="status"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
                errors.status ? 'border-red-500 bg-red-50' : 'border-gray-300'
              }`}
            >
              <option value="">Select new status...</option>
              {allowedTransitions.map((status) => (
                <option key={status} value={status}>
                  {getStatusDisplayName(status)}
                </option>
              ))}
            </select>
            {errors.status && (
              <p className="mt-1 text-sm text-red-600">{errors.status}</p>
            )}
          </div>

          {/* Comment Input */}
          <div>
            <label htmlFor="comment" className="block text-sm font-medium text-gray-700 mb-2">
              Evaluation Comment *
            </label>
            <textarea
              id="comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Provide your evaluation comments for this status change..."
              rows={4}
              maxLength={2000}
              className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none ${
                errors.comment ? 'border-red-500 bg-red-50' : 'border-gray-300'
              }`}
            />
            <div className="flex justify-between mt-1">
              <div>
                {errors.comment && (
                  <p className="text-sm text-red-600">{errors.comment}</p>
                )}
              </div>
              <p className="text-sm text-gray-500">
                {comment.length}/2000 characters
              </p>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting || !selectedStatus || !comment.trim()}
              className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition duration-200"
            >
              {isSubmitting ? 'Updating...' : 'Update Status'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default EvaluationPanel;