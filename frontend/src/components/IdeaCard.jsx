/**
 * Idea Card Component - T062
 * Displays a single idea in card format with key metadata
 */

import React from 'react';
import { Link } from 'react-router-dom';

const IdeaCard = ({ idea }) => {
  if (!idea) return null;

  // Format the submission date
  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  // Get status badge color
  const getStatusColor = (status) => {
    const colors = {
      submitted: 'bg-blue-100 text-blue-800',
      under_review: 'bg-yellow-100 text-yellow-800',
      accepted: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <Link to={`/ideas/${idea.id}`}>
      <div className="p-4 border rounded-lg border-gray-200 hover:border-blue-500 hover:shadow-md transition-all duration-200 cursor-pointer bg-white hover:bg-blue-50">
        {/* Header: Title and Status */}
        <div className="flex justify-between items-start gap-3 mb-2">
          <h3 className="text-lg font-semibold text-gray-900 flex-1 line-clamp-2">
            {idea.title}
          </h3>
          <span
            className={`px-2 py-1 rounded text-sm font-medium whitespace-nowrap ${getStatusColor(
              idea.status
            )}`}
          >
            {idea.status.replace('_', ' ')}
          </span>
        </div>

        {/* Description preview */}
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">
          {idea.description}
        </p>

        {/* Footer: Category and Date */}
        <div className="flex justify-between items-center text-xs text-gray-500">
          <span className="bg-gray-100 px-2 py-1 rounded text-gray-700">
            {idea.category}
          </span>
          <span>{formatDate(idea.submissionDate)}</span>
        </div>

        {/* File attachment indicator */}
        {idea.hasAttachment && (
          <div className="mt-2 pt-2 border-t border-gray-200">
            <span className="text-xs text-blue-600 font-medium">
              📎 Has file attachment
            </span>
          </div>
        )}
      </div>
    </Link>
  );
};

export default IdeaCard;
