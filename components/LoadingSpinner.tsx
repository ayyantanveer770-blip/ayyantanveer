
import React from 'react';

export const LoadingSpinner: React.FC = () => {
  return (
    <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center rounded-2xl z-10">
      <div className="w-16 h-16 border-4 border-t-indigo-500 border-gray-600 rounded-full animate-spin"></div>
      <p className="mt-4 text-gray-300 text-lg">Styling your image...</p>
    </div>
  );
};
