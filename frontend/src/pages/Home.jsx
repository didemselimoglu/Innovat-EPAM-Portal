/**
 * Home Page - Frontend
 * Landing page for unauthenticated users
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const Home = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-12 sm:py-16 lg:py-20">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold text-gray-900 mb-4">
              InnovatEPAM Portal
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Share your innovative ideas with the EPAM community
            </p>

            {!isAuthenticated ? (
              <div className="flex gap-4 justify-center">
                <Link
                  to="/login"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="bg-white hover:bg-gray-50 text-blue-600 font-bold py-3 px-8 rounded-lg border-2 border-blue-600 transition"
                >
                  Create Account
                </Link>
              </div>
            ) : (
              <Link
                to="/dashboard"
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg transition inline-block"
              >
                Go to Dashboard
              </Link>
            )}
          </div>

          {/* Features Section */}
          <div className="grid md:grid-cols-3 gap-8 mt-16">
            <div className="bg-white rounded-lg shadow-lg p-8">
              <div className="text-4xl mb-4">💡</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Share Ideas
              </h3>
              <p className="text-gray-600">
                Submit your innovative ideas and get feedback from the community
              </p>
            </div>

            <div className="bg-white rounded-lg shadow-lg p-8">
              <div className="text-4xl mb-4">👥</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Collaborate
              </h3>
              <p className="text-gray-600">
                Work with other innovators to develop and improve ideas
              </p>
            </div>

            <div className="bg-white rounded-lg shadow-lg p-8">
              <div className="text-4xl mb-4">🏆</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Get Recognized
              </h3>
              <p className="text-gray-600">
                Have your ideas reviewed and potentially implemented
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
