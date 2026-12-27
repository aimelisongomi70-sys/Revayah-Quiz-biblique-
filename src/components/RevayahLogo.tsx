import React from 'react';

interface RevayahLogoProps {
  size?: number;
  className?: string;
}

export const RevayahLogo: React.FC<RevayahLogoProps> = ({size = 44, className = ''}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Logo REVAYAH"
      className={className}
    >
      <defs>
        <linearGradient id="rev-ember" x1="16" y1="16" x2="80" y2="80" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="52%" stopColor="#F97316" />
          <stop offset="100%" stopColor="#DC2626" />
        </linearGradient>
        <linearGradient id="rev-gold" x1="48" y1="14" x2="48" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="100%" stopColor="#CA8A04" />
        </linearGradient>
      </defs>
      <rect width="96" height="96" rx="22" fill="#131318" />
      <circle cx="48" cy="48" r="34" stroke="url(#rev-ember)" strokeWidth="2.5" strokeOpacity="0.65" />
      {/* Open Word */}
      <path
        d="M23 58 C31 53, 40 54, 48 61 C56 54, 65 53, 73 58 L73 65 C65 61, 56 61, 48 68 C40 61, 31 61, 23 65 Z"
        fill="url(#rev-ember)"
      />
      <path
        d="M26 51 C33 47, 41 48, 48 55 C55 48, 63 47, 70 51 L70 55 C63 51, 55 52, 48 59 C41 52, 33 51, 26 55 Z"
        fill="url(#rev-gold)"
      />
      {/* Rising cross */}
      <path
        d="M45.5 23 L50.5 23 L50.5 32 L59 32 L59 37 L50.5 37 L50.5 51 L45.5 51 L45.5 37 L37 37 L37 32 L45.5 32 Z"
        fill="url(#rev-gold)"
      />
      <circle cx="48" cy="17.5" r="2.2" fill="#FDE047" />
    </svg>
  );
};
