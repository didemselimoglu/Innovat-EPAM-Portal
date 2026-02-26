/**
 * Dashboard Page - T067
 * User dashboard after authentication
 * Shows quick links to submit ideas and view ideas list
 */

import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

export const Dashboard = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900">
            Welcome, {user?.email}!
          </h1>
          <p className="text-gray-600 mt-2">Role: {user?.role}</p>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* My Ideas Section */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              {user?.role === 'admin' ? 'Idea Management' : 'My Ideas'}
            </h2>
            <p className="text-gray-600 mb-4">
              {user?.role === 'admin'
                ? 'Review and manage all submitted ideas'
                : 'View and manage your submitted ideas'}
            </p>
            <Link
              to="/ideas"
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition"
            >
              {user?.role === 'admin' ? 'View All Ideas' : 'View My Ideas'}
            </Link>
          </div>

          {/* Submit Idea Section */}
          {user?.role !== 'admin' && (
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Submit a New Idea
              </h2>
              <p className="text-gray-600 mb-4">
                Do you have an innovative idea? Share it with the EPAM community
                and get valuable feedback.
              </p>
              <Link
                to="/submit-idea"
                className="inline-block bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition"
              >
                Submit Idea
              </Link>
            </div>
          )}

          {/* Quick Stats */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Quick Stats
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Total Ideas</span>
                <span className="text-2xl font-bold text-blue-600">0</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Under Review</span>
                <span className="text-2xl font-bold text-yellow-600">0</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Accepted</span>
                <span className="text-2xl font-bold text-green-600">0</span>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Recent Activity
            </h2>
            <p className="text-gray-500 text-center py-8">
              No recent activity yet. Get started by{' '}
              {user?.role === 'admin' ? 'reviewing ideas' : 'submitting an idea'}!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
