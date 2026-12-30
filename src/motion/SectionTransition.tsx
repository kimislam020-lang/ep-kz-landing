import React from 'react';

interface SectionTransitionProps {
  active: boolean;
}

/**
 * Subtle mask-based veil used when navigating between major sections via header links.
 * Preserves spatial continuity without harsh jumps or white flashes.
 */
export const SectionTransition: React.FC<SectionTransitionProps> = ({ active }) => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[45] overflow-hidden"
      style={{
        opacity: active ? 1 : 0,
        transition: 'opacity 220ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      <div className="absolute inset-0 bg-[#F0F4F5]/70 backdrop-blur-[3px]" />
      <div
        className="absolute top-0 right-0 left-0 h-[2px] bg-[#006570]"
        style={{
          transform: active ? 'scaleX(1)' : 'scaleX(0)',
          transformOrigin: 'left center',
          transition: 'transform 320ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      />
    </div>
  );
};
