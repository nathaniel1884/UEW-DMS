// src/pages/NotFoundPage.jsx 
import React from 'react';
import { Link } from 'react-router-dom';

const NotFoundPage = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-uew-blue mb-4">404</h1>
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Page Not Found</h2>
        <p className="text-gray-600 mb-8 max-w-md mx-auto">
          The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
        </p>
        <div className="space-x-4">
          <Link
            to="/"
            className="bg-uew-blue text-white px-6 py-3 rounded-lg font-semibold hover:bg-uew-light-blue transition-colors inline-block"
          >
            Go to Homepage
          </Link>
          <Link
            to="/dashboard"
            className="bg-white text-uew-blue border border-uew-blue px-6 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors inline-block"
          >
            Go to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;