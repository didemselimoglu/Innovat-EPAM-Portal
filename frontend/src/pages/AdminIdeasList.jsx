/**
 * Admin Ideas List Page - T075 (Phase 6 Enhancement - Admin Evaluation Panel)
 * Allows admins to filter, view, and manage all submitted ideas
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSearchParams, Link } from 'react-router-dom';
import IdeaService from '../services/ideaService';
import IdeaCard from '../components/IdeaCard';

const AdminIdeasList = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState(searchParams.get('status') || 'all');

  useEffect(() => {
    const fetchIdeas = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await IdeaService.getIdeas(100, 0);
        setIdeas(data.ideas || []);
      } catch (err) {
        console.error('Error fetching ideas:', err);
        setError(err.error || 'Failed to load ideas');
      } finally {
        setLoading(false);
      }
    };

    fetchIdeas();
  }, []);

  const filteredIdeas =
    filter === 'all'
      ? ideas
      : ideas.filter((idea) => idea.status === filter);

  const statuses = ['all', 'submitted', 'under_review', 'accepted', 'rejected'];

  const getStatusCount = (status) => {
    if (status === 'all') return ideas.length;
    return ideas.filter((idea) => idea.status === status).length;
  };

  const getStatusColor = (status) => {
    const colors = {
      all: 'bg-gray-100 text-gray-800',
      submitted: 'bg-blue-100 text-blue-800',
      under_review: 'bg-yellow-100 text-yellow-800',
      accepted: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading ideas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Idea Review Panel</h1>
              <p className="text-gray-600 mt-2">
                Manage and evaluate all submitted ideas
              </p>
            </div>
            <Link
              to="/admin"
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              ← Back to Dashboard
            </Link>
          </div>
        </div>

        {/* Error message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800 font-medium">Error: {error}</p>
          </div>
        )}

        {/* Status Filter Tabs */}
        <div className="mb-8 flex flex-wrap gap-2">
          {statuses.map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-full font-medium transition ${
                filter === status
                  ? `${getStatusColor(status)} ring-2 ring-offset-2 ring-gray-400`
                  : `${getStatusColor(status)} opacity-60 hover:opacity-100`
              }`}
            >
              {status === 'all' ? 'All Ideas' : status.replace(/_/g, ' ')}
              <span className="ml-2 font-bold">({getStatusCount(status)})</span>
            </button>
          ))}
        </div>

        {/* Ideas Grid */}
        {filteredIdeas.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg">
            <p className="text-gray-500 text-lg">
              No ideas found with status: {filter === 'all' ? 'any' : filter.replace(/_/g, ' ')}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredIdeas.map((idea) => (
              <IdeaCard key={idea.id} idea={idea} />
            ))}
          </div>
        )}

        {/* Summary */}
        <div className="mt-12 p-6 bg-white rounded-lg border border-gray-200">
          <h3 className="font-bold text-gray-900 mb-4">Summary</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-gray-600">Total</p>
              <p className="text-2xl font-bold text-gray-900">{ideas.length}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Submitted</p>
              <p className="text-2xl font-bold text-blue-600">
                {ideas.filter((i) => i.status === 'submitted').length}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Accepted</p>
              <p className="text-2xl font-bold text-green-600">
                {ideas.filter((i) => i.status === 'accepted').length}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Rejected</p>
              <p className="text-2xl font-bold text-red-600">
                {ideas.filter((i) => i.status === 'rejected').length}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminIdeasList;
