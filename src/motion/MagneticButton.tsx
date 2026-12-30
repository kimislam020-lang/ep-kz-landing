import React, { useRef } from 'react';
import { isFinePointer, prefersReducedMotion } from './gsapSetup';

interface MagneticProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}

/**
 * Magnetic micro-interaction wrapper: subtly attracts the element toward pointer
 * on desktop hover with exponential return, zero layout shift.
 */
export const MagneticWrap: React.FC<MagneticProps> = ({
  children,
  className = 'inline-block',
  strength = 0.22,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion() || !isFinePointer() || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    const clampedX = Math.max(-8, Math.min(8, dx));
    const clampedY = Math.max(-6, Math.min(6, dy));
    ref.current.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0)`;
  };

  const handleLeave = () => {
    if (!ref.current) return;
    ref.current.style.transform = 'translate3d(0, 0, 0)';
  };

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`transition-transform duration-300 ease-out ${className}`}
    >
      {children}
    </div>
  );
};
