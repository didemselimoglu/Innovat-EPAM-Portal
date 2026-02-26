/**
 * Idea Detail Page - T063
 * Displays full details of a submitted idea
 * Shows evaluation panel for admins
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import IdeaService from '../services/ideaService';

const IdeaDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [idea, setIdea] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [statusComment, setStatusComment] = useState('');

  useEffect(() => {
    const fetchIdea = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await IdeaService.getIdeaById(id);
        setIdea(data.idea || null);
      } catch (err) {
        console.error('Error fetching idea:', err);
        setError(err.error || 'Failed to load idea details');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchIdea();
    }
  }, [id]);

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Get status color
  const getStatusColor = (status) => {
    const colors = {
      submitted: 'bg-blue-100 text-blue-800',
      under_review: 'bg-yellow-100 text-yellow-800',
      accepted: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  // Handle status update
  const handleStatusUpdate = async (newStatus) => {
    if (!statusComment.trim()) {
      alert('Please provide a comment for the status change');
      return;
    }

    try {
      setUpdating(true);
      await IdeaService.updateIdeaStatus(idea.id, newStatus, statusComment);
      // Refresh the idea
      const data = await IdeaService.getIdeaById(id);
      setIdea(data.idea);
      setStatusComment('');
      alert('Idea status updated successfully');
    } catch (err) {
      console.error('Error updating status:', err);
      alert('Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading idea details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <button
            onClick={() => navigate('/ideas')}
            className="mb-4 text-blue-600 hover:text-blue-800 font-medium"
          >
            ← Back to Ideas
          </button>
          <div className="p-6 bg-red-50 border border-red-200 rounded-lg">
            <h1 className="text-xl font-semibold text-red-900 mb-2">Error</h1>
            <p className="text-red-800">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!idea) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <button
            onClick={() => navigate('/ideas')}
            className="mb-4 text-blue-600 hover:text-blue-800 font-medium"
          >
            ← Back to Ideas
          </button>
          <div className="text-center py-12">
            <p className="text-gray-600">Idea not found</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Back button */}
        <button
          onClick={() => navigate('/ideas')}
          className="mb-4 text-blue-600 hover:text-blue-800 font-medium"
        >
          ← Back to Ideas
        </button>

        {/* Main content */}
        <div className="bg-white rounded-lg shadow-sm p-8 mb-8">
          {/* Header with title and status */}
          <div className="flex justify-between items-start gap-4 mb-6">
            <h1 className="text-3xl font-bold text-gray-900 flex-1">
              {idea.title}
            </h1>
            <span
              className={`px-3 py-1 rounded-lg text-sm font-semibold whitespace-nowrap ${getStatusColor(
                idea.status
              )}`}
            >
              {idea.status.replace('_', ' ')}
            </span>
          </div>

          {/* Metadata */}
          <div className="flex flex-wrap gap-4 mb-8 pb-8 border-b border-gray-200">
            <div>
              <p className="text-gray-500 text-sm font-medium">Category</p>
              <p className="text-gray-900 font-semibold">{idea.category}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm font-medium">Submitted</p>
              <p className="text-gray-900">{formatDate(idea.submissionDate)}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm font-medium">Last Updated</p>
              <p className="text-gray-900">{formatDate(idea.updatedAt)}</p>
            </div>
            {idea.hasAttachment && (
              <div>
                <p className="text-gray-500 text-sm font-medium">Attachment</p>
                <p className="text-blue-600 font-semibold">📎 File attached</p>
              </div>
            )}
          </div>

          {/* Description */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-3">
              Description
            </h2>
            <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
              {idea.description}
            </p>
          </div>
        </div>

        {/* Admin evaluation panel */}
        {user?.role === 'admin' && (
          <div className="bg-white rounded-lg shadow-sm p-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Admin Evaluation
            </h2>

            {/* Status change buttons */}
            <div className="mb-6">
              <p className="text-gray-700 font-medium mb-3">Change Status:</p>
              <div className="flex gap-2 flex-wrap">
                {['under_review', 'accepted', 'rejected'].map((status) => (
                  <button
                    key={status}
                    onClick={() => handleStatusUpdate(status)}
                    disabled={updating || idea.status === status}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      idea.status === status
                        ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
                        : 'bg-blue-600 text-white hover:bg-blue-700 disabled:bg-gray-400'
                    }`}
                  >
                    {status.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            {/* Comment input */}
            <div className="mb-4">
              <label htmlFor="comment" className="block text-sm font-medium text-gray-700 mb-2">
                Evaluation Comment (required for status change)
              </label>
              <textarea
                id="comment"
                value={statusComment}
                onChange={(e) => setStatusComment(e.target.value)}
                placeholder="Enter your evaluation comment..."
                rows="4"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {statusComment && (
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800 mb-4">
                <p className="font-semibold mb-1">Comment Preview:</p>
                <p>{statusComment}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default IdeaDetail;
