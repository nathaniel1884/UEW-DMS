import React from 'react';

const LoadingSpinner = ({ size = 'medium', color = 'uew-blue' }) => {
  const sizeClasses = {
    small: 'w-6 h-6',
    medium: 'w-12 h-12',
    large: 'w-16 h-16'
  };

  const colorClasses = {
    'uew-blue': 'text-uew-blue',
    'uew-red': 'text-uew-red',
    white: 'text-white',
    gray: 'text-gray-600'
  };

  return (
    <div className="flex items-center justify-center">
      <div className={`${sizeClasses[size]} ${colorClasses[color]}`}>
        <div className="animate-spin rounded-full h-full w-full border-t-2 border-b-2 border-current"></div>
      </div>
    </div>
  );
};

export default LoadingSpinner;