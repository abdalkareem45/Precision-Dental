interface BrandLogoProps {
  className?: string;
  showWordmark?: boolean;
  compact?: boolean;
}

export function BrandLogo({ className = '', showWordmark = true, compact = false }: BrandLogoProps) {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        viewBox="0 0 120 112"
        className={compact ? 'h-9 w-9 shrink-0' : 'h-11 w-11 shrink-0'}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="pd-gold-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E6C775" />
            <stop offset="45%" stopColor="#C9A24B" />
            <stop offset="100%" stopColor="#9A7426" />
          </linearGradient>
          <linearGradient id="pd-blue-grad" x1="15%" y1="15%" x2="90%" y2="95%">
            <stop offset="0%" stopColor="#264FC2" />
            <stop offset="55%" stopColor="#1B3A8C" />
            <stop offset="100%" stopColor="#0B1F4D" />
          </linearGradient>
        </defs>

        {/* Outer Gold Molar Silhouette */}
        <path
          d="M27 25C15 26 11 40 16 58C20 74 26 95 36 101C43 105 47 93 52 84C55 79 58 77 61 77C64 77 67 79 70 84C75 93 79 105 86 101C96 95 102 74 105 57C109 39 103 24 90 23C79 22 72 28 62 28C51 28 41 24 27 25Z"
          fill="none"
          stroke="url(#pd-gold-grad)"
          strokeWidth="6.5"
          strokeLinejoin="round"
        />

        {/* Deep Royal Blue Lower Molar Fill */}
        <path
          d="M22 65C26 78 31 94 37 97C42 99 46 88 51 80C54 75 58 73 61 73C64 73 68 75 71 80C76 88 80 99 85 97C92 94 97 74 100 58C101 51 101 44 99 39C82 54 55 66 22 65Z"
          fill="url(#pd-blue-grad)"
        />

        {/* Upper Gold Crown Wave Accent */}
        <path
          d="M42 29C53 33 67 34 80 28C70 37 54 36 42 29Z"
          fill="url(#pd-gold-grad)"
        />

        {/* Sweeping Upward Royal Blue Arrow Ribbon */}
        <path
          d="M7 59C20 77 56 72 93 34L84 28L107 20L102 44L95 38C60 77 18 82 7 59Z"
          fill="url(#pd-blue-grad)"
          stroke="url(#pd-gold-grad)"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Precision Gold Sphere Accent */}
        <circle cx="111" cy="11" r="5.5" fill="url(#pd-gold-grad)" />
      </svg>

      {showWordmark && (
        <div className="flex flex-col leading-none">
          <span className="text-sm sm:text-base font-extrabold tracking-[0.14em] text-[#0B1F4D] dark:text-[#FAF8F3] whitespace-nowrap">
            PRECISION <span className="text-[#C9A24B]">DENTAL</span>
          </span>
          <div className="mt-0.5 flex items-center gap-2 text-[10px] sm:text-[11px] font-semibold tracking-wider text-[#1B3A8C] dark:text-[#C9A24B] whitespace-nowrap">
            <span>ORAL MEDICINE</span>
            <span aria-hidden="true" className="opacity-50">·</span>
            <span className="font-arabic font-bold text-[11px]">دقة الأسنان</span>
          </div>
        </div>
      )}
    </div>
  );
}
