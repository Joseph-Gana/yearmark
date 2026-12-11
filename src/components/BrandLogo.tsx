import React from 'react';

interface BrandLogoProps {
  variant?: 'forest' | 'ivory';
  size?: 'sm' | 'md';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'forest',
  size = 'md',
}) => {
  const isIvory = variant === 'ivory';
  const markSize = size === 'sm' ? 22 : 26;

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        width={markSize}
        height={markSize}
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle
          cx="14"
          cy="14"
          r="12"
          stroke={isIvory ? '#F4F1E8' : '#164B36'}
          strokeWidth="1.5"
        />
        <circle
          cx="14"
          cy="14"
          r="7.5"
          stroke={isIvory ? '#A8C3A0' : '#A8C3A0'}
          strokeWidth="1.4"
        />
        <circle
          cx="14"
          cy="14"
          r="2.6"
          fill="#C69B62"
        />
      </svg>
      <span
        className={`font-display font-semibold tracking-[-0.025em] ${
          size === 'sm' ? 'text-[17px]' : 'text-[19px]'
        } ${isIvory ? 'text-[#F4F1E8]' : 'text-[#164B36]'}`}
      >
        Yearmark
      </span>
    </span>
  );
};
