interface PrecisionLogoProps {
  className?: string;
}

export function PrecisionLogo({ className = 'w-10 h-10' }: PrecisionLogoProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Outer Precision Gold geometric molar contour matching brand guideline sheet */}
      <path
        d="M27 25C20 29 17 39 20 51C23 63 27 83 34 86C39 88 42 74 47 68C49 65.5 51 65.5 53 68C58 74 61 88 66 86C73 83 77 63 80 51C83 39 80 29 73 25C65 20.5 57 25 50 25C43 25 35 20.5 27 25Z"
        stroke="#C9A24B"
        strokeWidth="4.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Inner crown facet accent */}
      <path
        d="M32 32C38 29 44 31 50 31C56 31 62 29 68 32"
        stroke="#C9A24B"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.7"
      />
      {/* Royal Blue ascending precision swoosh / arrow */}
      <path
        d="M31 60C41 55 54 45 68 25"
        stroke="#1B3A8C"
        className="dark:stroke-[#4E7CF0]"
        strokeWidth="6.2"
        strokeLinecap="round"
      />
      <path
        d="M57 24L70 22L69 35"
        stroke="#1B3A8C"
        className="dark:stroke-[#4E7CF0]"
        strokeWidth="5.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Precision Gold focal node */}
      <circle cx="71" cy="21" r="6" fill="#C9A24B" />
      <circle cx="71" cy="21" r="2.2" fill="#FAF8F3" />
    </svg>
  );
}
