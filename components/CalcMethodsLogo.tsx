import React from 'react';

interface CalcMethodsLogoProps {
  size?: 'sm' | 'md';
}

/**
 * Unified CalcMethods curve-and-tangent brand icon across Landing, Studio, and Footer.
 */
export function CalcMethodsLogo({ size = 'md' }: CalcMethodsLogoProps) {
  const boxCls = size === 'sm' ? 'w-7 h-7 rounded-md' : 'w-8 h-8 rounded-lg';
  const svgCls = size === 'sm' ? 'w-4 h-4' : 'w-4.5 h-4.5';

  return (
    <span
      className={`inline-flex items-center justify-center ${boxCls} bg-[var(--accent)] text-[var(--accent-ink)] shadow-xs shrink-0`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={svgCls}
      >
        <path d="M3 17c4-10 10-10 18-10" />
        <path d="M7 20L19 4" strokeOpacity="0.68" />
        <circle cx="13" cy="11.5" r="2.1" fill="currentColor" stroke="none" />
      </svg>
    </span>
  );
}
