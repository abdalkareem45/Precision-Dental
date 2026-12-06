interface PrecisionLogoProps {
  className?: string;
  size?: number;
}

/**
 * Custom vector emblem faithful to the Precision Dental brand sheet:
 * Gold-framed deep-navy/royal-blue tooth silhouette with an ascending diagonal
 * gold-and-ivory sweeping ribbon and top-right gold sphere accent.
 */
export function PrecisionLogo({ className = '', size = 38 }: PrecisionLogoProps) {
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
        <linearGradient id="pd-gold-grad" x1="10" y1="10" x2="54" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E6C875" />
          <stop offset="50%" stopColor="#C9A24B" />
          <stop offset="100%" stopColor="#9E7929" />
        </linearGradient>
        <linearGradient id="pd-navy-grad" x1="14" y1="12" x2="48" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1B3A8C" />
          <stop offset="100%" stopColor="#0B1F4D" />
        </linearGradient>
      </defs>

      {/* Tooth silhouette */}
      <path
        d="M19 14C13.5 14 10 18.8 10 25.5C10 31.8 13.4 37.6 15.2 44.2C16.6 49.4 17.8 55 21.5 55C24.8 55 26.2 46.8 31 46.8C35.8 46.8 37.2 55 40.5 55C44.2 55 45.4 49.4 46.8 44.2C48.6 37.6 52 31.8 52 25.5C52 18.8 48.5 14 43 14C38.4 14 35.1 16.5 31 16.5C26.9 16.5 23.6 14 19 14Z"
        fill="url(#pd-navy-grad)"
        stroke="url(#pd-gold-grad)"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />

      {/* Ascending precision ribbon across the tooth */}
      <path
        d="M12 40.5C22.5 36.2 35.5 27.8 47.5 14.5L51.5 18.2C41.2 30.8 27.5 40.2 14.2 44.2Z"
        fill="url(#pd-gold-grad)"
      />
      <path
        d="M42.2 13.5L53.2 12.2L51.8 23.2"
        stroke="url(#pd-gold-grad)"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Top-right gold sphere accent */}
      <circle cx="53.5" cy="9.5" r="3.4" fill="url(#pd-gold-grad)" />
    </svg>
  );
}
