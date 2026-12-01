import React from 'react';

/**
 * Custom VenueVista brand mark: an architectural pavilion arch framing
 * a stylized "VV" vista monogram with a gold celebration star at the apex.
 */
export default function BrandLogo({ className = 'w-8 h-8', accentColor = '#C6A675' }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Architectural arch frame */}
      <path
        d="M6 34V18C6 10.268 12.268 4 20 4C27.732 4 34 10.268 34 18V34"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Base plinth */}
      <path
        d="M4 34H36"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Outer V (Venue) */}
      <path
        d="M11.5 17L20 29.5L28.5 17"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Inner V (Vista) in gold accent */}
      <path
        d="M15.5 17L20 23.8L24.5 17"
        stroke={accentColor}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Apex celebration star */}
      <path
        d="M20 7.5L21.05 10.45L24 11.5L21.05 12.55L20 15.5L18.95 12.55L16 11.5L18.95 10.45L20 7.5Z"
        fill={accentColor}
      />
    </svg>
  );
}
