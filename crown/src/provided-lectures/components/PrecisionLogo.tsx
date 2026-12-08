import React from 'react';

interface PrecisionLogoProps {
  className?: string;
  showSubtext?: boolean;
}

export const PrecisionLogo: React.FC<PrecisionLogoProps> = ({
  className = 'w-9 h-9',
}) => {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="pdGoldGrad" x1="12" y1="10" x2="88" y2="90" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E6C675" />
          <stop offset="50%" stopColor="#C9A24B" />
          <stop offset="100%" stopColor="#9D7826" />
        </linearGradient>
        <linearGradient id="pdBlueGrad" x1="15" y1="75" x2="82" y2="18" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0B1F4D" />
          <stop offset="60%" stopColor="#1B3A8C" />
          <stop offset="100%" stopColor="#2852BD" />
        </linearGradient>
      </defs>

      {/* Outer stylized anatomical tooth silhouette in Precision Gold */}
      <path
        d="M27 22C20 22 15 29 15 39C15 51 22 61 25 75C27 83 31 87 35 87C39 87 42 80 45 71C47 65 53 65 55 71C58 80 61 87 65 87C69 87 73 83 75 75C78 61 85 51 85 39C85 29 79 22 71 22C63 22 57 26 50 26C43 26 35 22 27 22Z"
        fill="url(#pdBlueGrad)"
        fillOpacity="0.12"
        stroke="url(#pdGoldGrad)"
        strokeWidth="4.5"
        strokeLinejoin="round"
      />

      {/* Inner royal blue enamel core */}
      <path
        d="M30 28C24 28 21 33 21 40C21 49 27 58 29 70C30.5 76 33 79 35 79C37.5 79 39.5 73 42 66C44.5 59 55.5 59 58 66C60.5 73 62.5 79 65 79C67 79 69.5 76 71 70C73 58 79 49 79 40C79 33 75 28 70 28C63 28 57 32 50 32C43 32 36 28 30 28Z"
        fill="url(#pdBlueGrad)"
      />

      {/* Sweeping royal blue & gold upward precision arrow */}
      <path
        d="M12 63C28 65 52 55 72 28L64 25L84 15L80 37L75 31C55 61 29 72 12 63Z"
        fill="url(#pdBlueGrad)"
        stroke="url(#pdGoldGrad)"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />

      {/* Precision Gold apex sphere */}
      <circle cx="88" cy="12" r="5" fill="url(#pdGoldGrad)" />
    </svg>
  );
};
