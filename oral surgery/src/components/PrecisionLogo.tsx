import React from 'react';

interface PrecisionLogoProps {
  size?: number;
  className?: string;
}

/**
 * Vector emblem faithful to the Precision Dental brand guideline:
 * Gold outer tooth silhouette, Royal Blue inner contour, sweeping upward precision arrow, and gold apex sphere.
 */
export const PrecisionLogo: React.FC<PrecisionLogoProps> = ({ size = 36, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="pdGoldGrad" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E6C775" />
          <stop offset="50%" stopColor="#C9A24B" />
          <stop offset="100%" stopColor="#9A7628" />
        </linearGradient>
        <linearGradient id="pdBlueGrad" x1="12" y1="14" x2="48" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1B3A8C" />
          <stop offset="100%" stopColor="#0B1F4D" />
        </linearGradient>
      </defs>
      {/* Outer Gold Tooth Crown & Roots */}
      <path
        d="M15 16C11 21 12 31 15 41C17.5 49.5 19.5 56 23.5 56C27 56 28.5 45 32 45C35.5 45 37 56 40.5 56C44.5 56 46.5 49.5 49 41C51.5 32.5 53 23 48 16C44.5 11.5 38.5 11.5 32 14C25.5 11.5 19 11 15 16Z"
        fill="url(#pdGoldGrad)"
      />
      {/* Inner Royal Blue Enamel Body */}
      <path
        d="M18.5 19C15.5 23 16 31.5 18.5 40C20.2 45.8 21.6 50.5 23.5 50.5C25.4 50.5 27.2 40.5 32 40.5C36.8 40.5 38.6 50.5 40.5 50.5C42.4 50.5 43.8 45.8 45.5 40C47.5 33 48.5 25 45 19.5C42.2 15.5 37.5 16 32 18.5C26.5 16 21.5 15.5 18.5 19Z"
        fill="url(#pdBlueGrad)"
      />
      {/* Sweeping Gold & Royal Blue Upward Arrow */}
      <path
        d="M8 34C18 39 36 33 48 16L43 14.5L53.5 9.5L52.5 21L49.5 18C37.5 37 18.5 43.5 7 37.5L8 34Z"
        fill="url(#pdGoldGrad)"
        stroke="#0B1F4D"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M11 35.5C20 39 36 33.5 47.5 17.5"
        stroke="#1B3A8C"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Apex Gold Sphere */}
      <circle cx="55.5" cy="7" r="3" fill="url(#pdGoldGrad)" stroke="#9A7628" strokeWidth="0.7" />
    </svg>
  );
};
