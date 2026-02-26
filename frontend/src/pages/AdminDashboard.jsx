/**
 * Admin Dashboard Page - T067 (Phase 5 Enhancement)
 * Admin-specific dashboard with statistics and management options
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import IdeaService from '../services/ideaService';

export const AdminDashboard = () => {
  const { user } = useAuth();
  const [ideas, setIdeas] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    submitted: 0,
    underReview: 0,
    accepted: 0,
    rejected: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await IdeaService.getIdeas(100, 0);
        setIdeas(data.ideas || []);

        // Calculate stats
        const newStats = {
          total: data.ideas?.length || 0,
          submitted: data.ideas?.filter((i) => i.status === 'submitted').length || 0,
          underReview: data.ideas?.filter((i) => i.status === 'under_review').length || 0,
          accepted: data.ideas?.filter((i) => i.status === 'accepted').length || 0,
          rejected: data.ideas?.filter((i) => i.status === 'rejected').length || 0,
        };
        setStats(newStats);
      } catch (err) {
        console.error('Error fetching stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">Welcome, {user?.email}</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
          {/* Total Ideas */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Total Ideas</p>
                <p className="text-3xl font-bold text-blue-600 mt-2">{stats.total}</p>
              </div>
              <div className="text-4xl text-blue-200">📊</div>
            </div>
          </div>

          {/* Submitted */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Submitted</p>
                <p className="text-3xl font-bold text-blue-600 mt-2">{stats.submitted}</p>
              </div>
              <div className="text-4xl text-blue-200">📝</div>
            </div>
          </div>

          {/* Under Review */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Under Review</p>
                <p className="text-3xl font-bold text-yellow-600 mt-2">{stats.underReview}</p>
              </div>
              <div className="text-4xl text-yellow-200">🔍</div>
            </div>
          </div>

          {/* Accepted */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Accepted</p>
                <p className="text-3xl font-bold text-green-600 mt-2">{stats.accepted}</p>
              </div>
              <div className="text-4xl text-green-200">✅</div>
            </div>
          </div>

          {/* Rejected */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Rejected</p>
                <p className="text-3xl font-bold text-red-600 mt-2">{stats.rejected}</p>
              </div>
              <div className="text-4xl text-red-200">❌</div>
            </div>
          </div>
        </div>

        {/* Main Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          {/* Review Ideas */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">📋 Review Ideas</h2>
            <p className="text-gray-600 mb-4">
              Browse all submitted ideas and evaluate them through the review workflow. Update status,
              add comments, and manage the idea evaluation process.
            </p>
            <Link
              to="/admin/ideas"
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition"
            >
              Go to Review Panel
            </Link>
          </div>

          {/* Workflow Info */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">📊 Idea Workflow</h2>
            <div className="space-y-3">
              <div className="flex items-start">
                <span className="text-blue-600 font-bold mr-3">1.</span>
                <div>
                  <p className="font-medium text-gray-900">Submitted</p>
                  <p className="text-sm text-gray-600">Initial state when idea is submitted</p>
                </div>
              </div>
              <div className="flex items-start">
                <span className="text-yellow-600 font-bold mr-3">2.</span>
                <div>
                  <p className="font-medium text-gray-900">Under Review</p>
                  <p className="text-sm text-gray-600">Being evaluated by admin</p>
                </div>
              </div>
              <div className="flex items-start">
                <span className="text-green-600 font-bold mr-3">3.</span>
                <div>
                  <p className="font-medium text-gray-900">Accepted</p>
                  <p className="text-sm text-gray-600">Approved for implementation</p>
                </div>
              </div>
              <div className="flex items-start">
                <span className="text-red-600 font-bold mr-3">3.</span>
                <div>
                  <p className="font-medium text-gray-900">Rejected</p>
                  <p className="text-sm text-gray-600">Not suitable for implementation</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Ideas Needing Review */}
        {stats.submitted > 0 && (
          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-gray-900">
                Ideas Pending Review ({stats.submitted})
              </h2>
              <Link
                to="/admin/ideas?status=submitted"
                className="text-blue-600 hover:text-blue-800 font-medium"
              >
                View All →
              </Link>
            </div>
            <div className="space-y-3">
              {ideas
                .filter((idea) => idea.status === 'submitted')
                .slice(0, 5)
                .map((idea) => (
                  <Link key={idea.id} to={`/ideas/${idea.id}`}>
                    <div className="p-4 border rounded-lg hover:border-blue-500 hover:bg-blue-50 transition cursor-pointer">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">{idea.title}</h3>
                          <p className="text-sm text-gray-600 mt-1">{idea.description.substring(0, 100)}...</p>
                        </div>
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                          {idea.category}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
