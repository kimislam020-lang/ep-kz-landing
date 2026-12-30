import React, { useEffect, useRef } from 'react';
import { ensureGsap } from './gsapSetup';

/**
 * Crisp 2px top scroll-progress hairline synced directly to scroll position.
 */
export const ScrollProgressRail: React.FC = () => {
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const gsap = ensureGsap();
    if (!barRef.current) return;

    const ctx = gsap.context(() => {
      gsap.to(barRef.current, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.15,
        },
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 right-0 left-0 z-50 h-[2px] bg-transparent"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-[#006570]"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  );
};
