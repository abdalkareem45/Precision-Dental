import React from 'react';

interface BrandMarkProps {
  className?: string;
}

/**
 * Vector emblem modeled directly after the uploaded Precision Dental brand guideline:
 * Precision Gold (#C9A24B) anatomical molar silhouette with a sweeping Royal Blue (#1B3A8C)
 * ascending arrow and golden accent sphere.
 */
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
        <linearGradient id="pdGoldGrad" x1="8" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E6C675" />
          <stop offset="50%" stopColor="#C9A24B" />
          <stop offset="100%" stopColor="#9D7728" />
        </linearGradient>
        <linearGradient id="pdBlueGrad" x1="12" y1="48" x2="50" y2="14" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0B1F4D" />
          <stop offset="60%" stopColor="#1B3A8C" />
          <stop offset="100%" stopColor="#2F59C8" />
        </linearGradient>
      </defs>
      {/* Molar silhouette */}
      <path
        d="M21 12C15.5 12 11 16.4 11 22.4C11 28.1 13.4 33.4 15.6 39.2C17.4 44.1 18.6 51.5 22.4 51.5C25.2 51.5 26.8 44.8 31.5 44.8C36.2 44.8 37.8 51.5 40.6 51.5C44.4 51.5 45.6 44.1 47.4 39.2C49.6 33.4 51.6 28.5 51.6 22.8C51.6 16.6 47.2 12 41.6 12C37.5 12 34.4 14.2 31.5 14.2C28.6 14.2 25.4 12 21 12Z"
        fill="url(#pdBlueGrad)"
        stroke="url(#pdGoldGrad)"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      {/* Inner crown contour */}
      <path
        d="M21.5 17.5C24.5 17.5 27.6 19.2 31.5 19.2C35.4 19.2 38.2 17.5 41.2 17.5"
        stroke="url(#pdGoldGrad)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Ascending precision arrow */}
      <path
        d="M9 36C20 35 33 27 45 14.5"
        stroke="url(#pdGoldGrad)"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path
        d="M10.5 35.8C21.5 34.8 34 26.8 45.2 14.8"
        stroke="#1B3A8C"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M40.5 13.5L49.5 11.2L47.2 20.2L44.2 16.6L40.5 13.5Z"
        fill="#1B3A8C"
        stroke="url(#pdGoldGrad)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Golden sphere accent */}
      <circle cx="53.5" cy="8.5" r="3" fill="url(#pdGoldGrad)" />
    </svg>
  );
};
