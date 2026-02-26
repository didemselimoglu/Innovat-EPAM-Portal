/**
 * Ideas List Page - T061
 * Displays list of submitted ideas with role-based filtering
 * Submitters see only their own ideas
 * Admins see all ideas
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import IdeaService from '../services/ideaService';
import IdeaCard from '../components/IdeaCard';

const IdeasList = () => {
  const { user } = useAuth();
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const fetchIdeas = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await IdeaService.getIdeas();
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

  // Filter ideas by status if admin
  const filteredIdeas =
    filter === 'all'
      ? ideas
      : ideas.filter((idea) => idea.status === filter);

  // Get filter options based on user's ideas
  const statuses = ['all', ...new Set(ideas.map((idea) => idea.status))];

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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {user?.role === 'admin'
              ? 'All Submitted Ideas'
              : 'My Ideas'}
          </h1>
          <p className="text-gray-600">
            {user?.role === 'admin'
              ? `Viewing all ${filteredIdeas.length} submitted ideas`
              : `You have ${filteredIdeas.length} submitted idea${
                  filteredIdeas.length !== 1 ? 's' : ''
                }`}
          </p>
        </div>

        {/* Error message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800 font-medium">Error: {error}</p>
          </div>
        )}

        {/* Filter buttons (admin only) */}
        {user?.role === 'admin' && statuses.length > 1 && (
          <div className="mb-6 flex gap-2 flex-wrap">
            {statuses.map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filter === status
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-300 hover:border-blue-500'
                }`}
              >
                {status === 'all' ? 'All Ideas' : status.replace('_', ' ')}
                {status !== 'all' && (
                  <span className="ml-2 font-semibold">
                    ({ideas.filter((i) => i.status === status).length})
                  </span>
                )}
              </button>
            ))}
          </div>
        )}

        {/* Ideas grid */}
        {filteredIdeas.length === 0 ? (
          <div className="text-center py-12">
            <div className="inline-block p-4 bg-gray-100 rounded-lg mb-4">
              <span className="text-4xl">💡</span>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              {user?.role === 'admin'
                ? 'No ideas found'
                : 'You haven\'t submitted any ideas yet'}
            </h2>
            <p className="text-gray-600">
              {user?.role === 'admin'
                ? 'Check back later when ideas are submitted'
                : 'Share your innovation ideas to get started!'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredIdeas.map((idea) => (
              <IdeaCard key={idea.id} idea={idea} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default IdeasList;
