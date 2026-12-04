import React from 'react';

interface PrecisionLogoProps {
  className?: string;
}

export const PrecisionLogoMark: React.FC<PrecisionLogoProps> = ({ className = 'w-9 h-9' }) => (
  <svg
    viewBox="0 0 120 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="pdGoldGrad" x1="18" y1="12" x2="104" y2="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#E6C775" />
        <stop offset="50%" stopColor="#C9A24B" />
        <stop offset="100%" stopColor="#9B7523" />
      </linearGradient>
      <linearGradient id="pdRoyalGrad" x1="28" y1="22" x2="90" y2="96" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#2650BD" />
        <stop offset="55%" stopColor="#1B3A8C" />
        <stop offset="100%" stopColor="#0B1F4D" />
      </linearGradient>
    </defs>

    {/* Sculpted tooth body in Royal Blue */}
    <path
      d="M36 22C24 22 18 33 19 46C20 60 27 72 30 88C32 98 37 104 42 104C47 104 50 93 53 84C55 78 57 75 60 75C63 75 65 78 67 84C70 93 73 104 78 104C83 104 88 98 90 88C93 72 100 60 101 46C102 33 96 22 84 22C75 22 69 27 60 27C51 27 45 22 36 22Z"
      fill="url(#pdRoyalGrad)"
      stroke="url(#pdGoldGrad)"
      strokeWidth="5.5"
      strokeLinejoin="round"
    />

    {/* Subtle enamel highlight */}
    <path
      d="M32 34C32 31 36 29 41 30C47 31 53 34 60 34C67 34 73 31 79 30"
      stroke="#E6C775"
      strokeWidth="2.5"
      strokeLinecap="round"
      opacity="0.7"
    />

    {/* Sweeping orbital arrow around tooth */}
    <path
      d="M15 62C12 73 21 82 37 78C59 73 82 54 96 31"
      stroke="url(#pdGoldGrad)"
      strokeWidth="7"
      strokeLinecap="round"
    />
    <path
      d="M16 64C15 73 23 79 38 75C58 70 80 53 93 33"
      stroke="#1B3A8C"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    {/* Arrowhead */}
    <path
      d="M84 31L101 22L99 41L92 34L84 31Z"
      fill="url(#pdRoyalGrad)"
      stroke="url(#pdGoldGrad)"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    {/* Precision Gold Apex Orb */}
    <circle cx="106" cy="14" r="5" fill="url(#pdGoldGrad)" />
  </svg>
);
