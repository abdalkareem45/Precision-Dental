import React from 'react';

interface PrecisionDentalLogoProps {
  className?: string;
  size?: number;
}

export const PrecisionDentalLogo: React.FC<PrecisionDentalLogoProps> = ({
  className = '',
  size = 40,
}) => {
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
          <stop offset="0%" stopColor="#E6C97A" />
          <stop offset="48%" stopColor="#C9A24B" />
          <stop offset="100%" stopColor="#9A7426" />
        </linearGradient>
        <linearGradient id="pdBlueGrad" x1="14" y1="12" x2="48" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#264FC2" />
          <stop offset="55%" stopColor="#1B3A8C" />
          <stop offset="100%" stopColor="#0B1F4D" />
        </linearGradient>
      </defs>
      {/* Sculpted Tooth Body in Royal Blue & Deep Navy */}
      <path
        d="M17 16C12.5 16 10 20.5 10.5 26C11.2 33.2 14.5 39 16.5 47.5C17.8 53 20.8 56 23.4 55.6C25.8 55.2 27.2 47.5 31.8 47.5C36.4 47.5 37.8 55.2 40.2 55.6C42.8 56 45.8 53 47.1 47.5C49.1 39 52.4 33.2 53.1 26C53.6 20.5 51.1 16 46.6 16C41.8 16 37.6 18.4 31.8 18.4C26 18.4 21.8 16 17 16Z"
        fill="url(#pdBlueGrad)"
        stroke="url(#pdGoldGrad)"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      {/* Rising Precision Arrow Sweep */}
      <path
        d="M8.5 34.5C18 41.5 34.5 37.5 48.5 19.5L44.5 17.5L56.5 12.5L53.5 25L49.8 22.4C35.8 41.2 19.2 45.2 8.5 34.5Z"
        fill="url(#pdBlueGrad)"
        stroke="url(#pdGoldGrad)"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      {/* Precision Gold Apex Orb */}
      <circle cx="55.5" cy="7.5" r="3.2" fill="url(#pdGoldGrad)" />
    </svg>
  );
};
