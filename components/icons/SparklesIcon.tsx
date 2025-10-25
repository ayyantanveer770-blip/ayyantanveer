
import React from 'react';

export const SparklesIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path
      fillRule="evenodd"
      d="M9.315 7.584C12.195 3.883 16.695 1.5 21.75 1.5a.75.75 0 01.75.75c0 5.056-2.383 9.555-6.084 12.436A6.75 6.75 0 019.75 22.5a.75.75 0 01-.75-.75v-7.19c0-.68.279-1.32.734-1.785A6.75 6.75 0 019.315 7.584zM11.25 10.5a.75.75 0 00-1.5 0v4.819A5.25 5.25 0 006.75 21a.75.75 0 01-1.5 0 6.75 6.75 0 016-6.681V10.5z"
      clipRule="evenodd"
    />
    <path
      d="M14.25 10.5a.75.75 0 00-1.5 0v.681a6.75 6.75 0 01-5.928 6.208.75.75 0 01.218-1.484A5.25 5.25 0 0013.5 15.319V10.5z"
    />
  </svg>
);
