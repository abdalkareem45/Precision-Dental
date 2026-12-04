import React from 'react';

interface BrandMarkProps {
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ className = 'w-9 h-9' }) => {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="pdGoldGrad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E6C775" />
          <stop offset="50%" stopColor="#C9A24B" />
          <stop offset="100%" stopColor="#9A7426" />
        </linearGradient>
        <linearGradient id="pdBlueGrad" x1="16" y1="16" x2="48" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2A52BE" />
          <stop offset="100%" stopColor="#0B1F4D" />
        </linearGradient>
      </defs>
      {/* Molar silhouette */}
      <path
        d="M21 12C14.5 12 10 17.5 10.5 25C11 32 14.5 38 16.5 47C17.8 52.8 21.5 54 24 50.5C26.5 47 28.5 41 32 41C35.5 41 37.5 47 40 50.5C42.5 54 46.2 52.8 47.5 47C49.5 38 53 32 53.5 25C54 17.5 49.5 12 43 12C39 12 35.5 14.5 32 14.5C28.5 14.5 25 12 21 12Z"
        fill="url(#pdBlueGrad)"
        stroke="url(#pdGoldGrad)"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Upward precision sweep arrow */}
      <path
        d="M8 31C18 35 34 30 48 16"
        stroke="url(#pdGoldGrad)"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path
        d="M41 14L51 13L49 23L41 14Z"
        fill="#1B3A8C"
        stroke="url(#pdGoldGrad)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Precision crown sphere */}
      <circle cx="53" cy="9" r="3" fill="url(#pdGoldGrad)" />
    </svg>
  );
};
