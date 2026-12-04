import React from 'react';

interface PrecisionLogoProps {
  className?: string;
}

/**
 * Custom vector emblem faithful to the Precision Dental brand guideline:
 * Royal Blue (#1B3A8C) & Deep Navy (#0B1F4D) tooth silhouette framed in
 * Precision Gold (#C9A24B) with an ascending arrow swoosh and gold sphere.
 */
export const PrecisionToothEmblem: React.FC<PrecisionLogoProps> = ({ className = 'w-9 h-9' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="pd-gold-grad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#E6C97A" />
        <stop offset="50%" stopColor="#C9A24B" />
        <stop offset="100%" stopColor="#9A7627" />
      </linearGradient>
      <linearGradient id="pd-blue-grad" x1="16" y1="12" x2="48" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#1B3A8C" />
        <stop offset="100%" stopColor="#0B1F4D" />
      </linearGradient>
    </defs>

    {/* Tooth Body */}
    <path
      d="M15 21C15 13.5 21 10 27 12.2C29.6 13.1 31.8 13.1 34.4 12.2C40.5 10 46.5 13.5 46.5 21C46.5 28 43.2 33 41.8 41.5C40.7 48.2 38.6 53.5 35.8 53.5C33.4 53.5 32.3 46.5 30.8 46.5C29.3 46.5 28.1 53.5 25.7 53.5C22.9 53.5 20.8 48.2 19.7 41.5C18.3 33 15 28 15 21Z"
      fill="url(#pd-blue-grad)"
      stroke="url(#pd-gold-grad)"
      strokeWidth="2.8"
      strokeLinejoin="round"
    />

    {/* Inner crown highlight */}
    <path
      d="M21 18.5C23.5 16.3 27 16.8 29.5 17.6"
      stroke="url(#pd-gold-grad)"
      strokeWidth="1.8"
      strokeLinecap="round"
    />

    {/* Upward sweeping precision arrow */}
    <path
      d="M9 36.5C17 44.5 36.5 39.5 47.5 21.5"
      stroke="url(#pd-gold-grad)"
      strokeWidth="4.6"
      strokeLinecap="round"
    />
    <path
      d="M9.5 36.5C17.5 44 36.2 39 47.2 21.8"
      stroke="#1B3A8C"
      strokeWidth="2.2"
      strokeLinecap="round"
    />

    {/* Arrowhead */}
    <path
      d="M42.5 20.2L51.5 15.8L49.5 25.6L46.7 22.3L42.5 20.2Z"
      fill="#1B3A8C"
      stroke="url(#pd-gold-grad)"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />

    {/* Precision Gold sphere */}
    <circle cx="54.5" cy="11.5" r="2.7" fill="url(#pd-gold-grad)" />
  </svg>
);
