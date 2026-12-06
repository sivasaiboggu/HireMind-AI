import React from 'react';

/**
 * Marker: the pink marker stroke that sits under the number that
 * matters on a screen. A hand-drawn line that draws itself once on
 * load, then stays still. Decorative: the number beside it carries
 * the meaning, so this is aria-hidden.
 */
export const Marker: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    className={className ? `marker-stroke ${className}` : 'marker-stroke'}
    viewBox="0 0 120 10"
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    <path d="M2 7 C 20 4, 40 8, 60 6 S 100 4, 118 6" />
  </svg>
);
