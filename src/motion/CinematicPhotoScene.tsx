import React, { useEffect, useRef } from 'react';
import { Maximize2 } from 'lucide-react';
import { ensureGsap, isFinePointer, prefersReducedMotion } from './gsapSetup';

export type CameraTrajectory =
  | 'dolly-in'
  | 'dolly-out'
  | 'pan-left'
  | 'pan-right'
  | 'diagonal-ne'
  | 'diagonal-nw'
  | 'vertical-rise'
  | 'perspective-zoom';

export const TRAJECTORY_SEQUENCE: CameraTrajectory[] = [
  'dolly-in',
  'pan-right',
  'diagonal-ne',
  'dolly-out',
  'vertical-rise',
  'pan-left',
  'perspective-zoom',
  'diagonal-nw',
];

interface CinematicPhotoSceneProps {
  src: string;
  alt: string;
  index: number;
  total: number;
  trajectory: CameraTrajectory;
  className?: string;
  onClick: () => void;
  ariaLabel: string;
}

/**
 * Turns EVERY individual photograph into a distinct cinematic camera shot:
 * 1. Scroll-triggered architectural clip-path reveal on entry (reverses cleanly on scroll-up)
 * 2. Scroll-scrubbed virtual camera movement (unique per trajectory: dolly, pan, diagonal, rise, perspective)
 * 3. Tactile 3D subtle hover perspective tilt on fine-pointer desktops
 */
export const CinematicPhotoScene: React.FC<CinematicPhotoSceneProps> = ({
  src,
  alt,
  index,
  trajectory,
  className = '',
  onClick,
  ariaLabel,
}) => {
  const frameRef = useRef<HTMLButtonElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !frameRef.current || !imgRef.current) return;
    const gsap = ensureGsap();

    const ctx = gsap.context(() => {
      // 1. Composition mask reveal on enter
      gsap.fromTo(
        frameRef.current,
        {
          clipPath: 'inset(10% 0% 0% 0%)',
          opacity: 0.35,
          y: 18,
        },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          opacity: 1,
          y: 0,
          duration: 0.38,
          delay: (index % 3) * 0.03,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: frameRef.current,
            start: 'top 92%',
            toggleActions: 'play none none reverse',
          },
        },
      );

      // 2. Scroll-scrubbed virtual camera trajectory (unmistakable cinematic parallax)
      const motionMap: Record<
        CameraTrajectory,
        { from: gsap.TweenVars; to: gsap.TweenVars }
      > = {
        'dolly-in': {
          from: { scale: 1.04, xPercent: 0, yPercent: 3 },
          to: { scale: 1.2, xPercent: 0, yPercent: -4 },
        },
        'dolly-out': {
          from: { scale: 1.22, xPercent: 0, yPercent: 3 },
          to: { scale: 1.05, xPercent: 0, yPercent: -3 },
        },
        'pan-left': {
          from: { scale: 1.18, xPercent: 5.5, yPercent: 0 },
          to: { scale: 1.18, xPercent: -5.5, yPercent: 0 },
        },
        'pan-right': {
          from: { scale: 1.18, xPercent: -5.5, yPercent: 0 },
          to: { scale: 1.18, xPercent: 5.5, yPercent: 0 },
        },
        'diagonal-ne': {
          from: { scale: 1.14, xPercent: -4.5, yPercent: 4.5 },
          to: { scale: 1.22, xPercent: 4.5, yPercent: -4.5 },
        },
        'diagonal-nw': {
          from: { scale: 1.2, xPercent: 4.5, yPercent: 4 },
          to: { scale: 1.1, xPercent: -4.5, yPercent: -4 },
        },
        'vertical-rise': {
          from: { scale: 1.18, xPercent: 0, yPercent: 6 },
          to: { scale: 1.18, xPercent: 0, yPercent: -6 },
        },
        'perspective-zoom': {
          from: { scale: 1.08, rotation: -1.1, yPercent: 4 },
          to: { scale: 1.2, rotation: 0.8, yPercent: -4 },
        },
      };

      const { from, to } = motionMap[trajectory];

      gsap.fromTo(imgRef.current, from, {
        ...to,
        ease: 'none',
        scrollTrigger: {
          trigger: frameRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.35,
        },
      });
    }, frameRef);

    return () => ctx.revert();
  }, [trajectory, index]);

  // Subtle 3D perspective hover tilt
  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (prefersReducedMotion() || !isFinePointer() || !frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -4;
    const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 4;
    frameRef.current.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
  };

  const handlePointerLeave = () => {
    if (!frameRef.current) return;
    frameRef.current.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
  };

  return (
    <button
      ref={frameRef}
      type="button"
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label={ariaLabel}
      className={`group relative overflow-hidden border border-[#DCE3E6] bg-[#F0F4F5] text-left transition-transform duration-150 ease-out focus-visible:outline-2 focus-visible:outline-[#006570] ${className}`}
    >
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading="lazy"
        className="h-full w-full object-cover object-center will-change-transform"
      />

      {/* Crisp architectural frame index + hover zoom affordance */}
      <span className="pointer-events-none absolute top-2.5 left-2.5 bg-[#FFFFFF]/90 px-2 py-0.5 font-mono text-[10px] font-medium text-[#333333] tabular-nums">
        {String(index + 1).padStart(2, '0')}
      </span>
      <span
        className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex h-7 w-7 items-center justify-center bg-[#006570] text-[#FFFFFF] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
        aria-hidden="true"
      >
        <Maximize2 className="h-3.5 w-3.5" />
      </span>
    </button>
  );
};
