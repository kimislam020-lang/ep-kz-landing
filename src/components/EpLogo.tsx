import React from 'react';

/**
 * Exact mathematical vector geometry reconstructed from
 * public/brand/ep-logo-original.png (transparent background, unchanged proportions).
 */
export const EP_LOGO_VIEWBOX = '0 0 704 340';

export const EP_PATHS = {
  eBracket:
    'M 265 0 L 107.5 0 A 107.5 107.5 0 0 0 107.5 215 L 265 215 L 265 171 L 107.5 171 A 63.5 63.5 0 0 1 107.5 44 L 265 44 Z',
  pLoop:
    'M 124 75 L 341 75 A 100 100 0 0 1 341 275 L 255 275 L 255 333 L 206 333 L 206 230 L 341 230 A 55 55 0 0 0 341 120 L 79 120 Z',
  dot: { cx: 469, cy: 205.5, r: 15 },
  kGlyph:
    'M 498 131 L 519 131 L 519 170 L 561 131 L 589 131 L 543 174 L 590 220 L 562 220 L 528 184 L 519 192 L 519 220 L 498 220 Z',
  zGlyph:
    'M 600 131 L 689 131 L 689 147 L 628 204 L 690 204 L 690 220 L 600 220 L 600 204 L 661 147 L 600 147 Z',
} as const;

export const EP_COLORS = {
  light: {
    teal: '#006570',
    tealSolid: '#006570',
    kz: '#333333',
  },
  dark: {
    teal: '#1898AA',
    tealSolid: '#12899A',
    kz: '#FFFFFF',
  },
} as const;

interface EpLogoProps {
  variant?: 'light' | 'dark';
  className?: string;
  showAriaLabel?: boolean;
}

export const EpLogo: React.FC<EpLogoProps> = ({
  variant = 'light',
  className = 'h-9 w-auto',
  showAriaLabel = true,
}) => {
  const palette = EP_COLORS[variant];

  return (
    <svg
      viewBox={EP_LOGO_VIEWBOX}
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role={showAriaLabel ? 'img' : undefined}
      aria-label={showAriaLabel ? 'EP.KZ' : undefined}
      aria-hidden={showAriaLabel ? undefined : true}
    >
      <path d={EP_PATHS.eBracket} fill={palette.tealSolid} />
      <path d={EP_PATHS.pLoop} fill={palette.tealSolid} />
      <circle
        cx={EP_PATHS.dot.cx}
        cy={EP_PATHS.dot.cy}
        r={EP_PATHS.dot.r}
        fill={palette.kz}
      />
      <path d={EP_PATHS.kGlyph} fill={palette.kz} />
      <path d={EP_PATHS.zGlyph} fill={palette.kz} />
    </svg>
  );
};
