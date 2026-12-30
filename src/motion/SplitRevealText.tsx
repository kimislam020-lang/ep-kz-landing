import React, { useEffect, useRef } from 'react';
import { ensureGsap, prefersReducedMotion } from './gsapSetup';

interface SplitRevealTextProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p';
  className?: string;
  stagger?: number;
  immediate?: boolean;
  delay?: number;
}

/**
 * Masked architectural word-by-word typography reveal driven by GSAP ScrollTrigger.
 * Keeps full readability, zero layout shift, and smoothly reverses on upward scroll.
 */
export const SplitRevealText: React.FC<SplitRevealTextProps> = ({
  text,
  as: Tag = 'h2',
  className = '',
  stagger = 0.045,
  immediate = false,
  delay = 0,
}) => {
  const rootRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !rootRef.current) return;
    const gsap = ensureGsap();

    const ctx = gsap.context(() => {
      const words = rootRef.current?.querySelectorAll('.split-word-inner');
      if (!words || words.length === 0) return;

      gsap.fromTo(
        words,
        {
          yPercent: 110,
          opacity: 0,
        },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.78,
          stagger,
          delay,
          ease: 'power3.out',
          scrollTrigger: immediate
            ? undefined
            : {
                trigger: rootRef.current,
                start: 'top 88%',
                toggleActions: 'play none none reverse',
              },
        },
      );
    }, rootRef);

    return () => ctx.revert();
  }, [text, stagger, immediate, delay]);

  const words = text.split(' ');

  return (
    <Tag ref={rootRef as React.RefObject<never>} className={className}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block overflow-hidden align-bottom pb-[0.06em]"
        >
          <span className="split-word-inner inline-block will-change-transform">
            {word}
            {idx < words.length - 1 ? '\u00A0' : ''}
          </span>
        </span>
      ))}
    </Tag>
  );
};
