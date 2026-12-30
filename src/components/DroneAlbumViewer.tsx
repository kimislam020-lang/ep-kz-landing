import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { PROJECTS_I18N } from '../data/i18n';
import { SiteLang } from '../data/siteContent';
import { ensureGsap, prefersReducedMotion } from '../motion/gsapSetup';

interface DroneAlbumViewerProps {
  lang?: SiteLang;
  photos: string[];
  altBase: string;
  activeIndex: number;
  onChangeIndex: (nextIndex: number) => void;
  aspectClassName?: string;
  onOpenFull?: (index: number) => void;
  autoOrbit?: boolean;
}

/**
 * High-Craft 3D Drone-Orbit Photo Transition Engine:
 * - Preloads ALL album photos simultaneously in DOM (zero decode flash)
 * - useLayoutEffect + GSAP 3D banking arc (~980ms, power4.inOut):
 *   outgoing frame sweeps ±55% with 3D perspective bank (rotationY ±18deg),
 *   zoom (scale 1.18) and optical motion blur (6px) while incoming angle
 *   flies smoothly into focus from the opposite side and continues a gentle
 *   living drone hover drift.
 * - Clicking left/right side of any photo smoothly flies the drone to the adjacent angle.
 */
export const DroneAlbumViewer: React.FC<DroneAlbumViewerProps> = ({
  lang = 'RU',
  photos,
  altBase,
  activeIndex,
  onChangeIndex,
  aspectClassName = 'aspect-[16/10]',
  onOpenFull,
  autoOrbit = false,
}) => {
  const v = PROJECTS_I18N[lang].viewer;
  const safeTarget = Math.max(0, Math.min(activeIndex, photos.length - 1));
  const prevIndexRef = useRef<number>(safeTarget);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sheenRef = useRef<HTMLDivElement | null>(null);
  const touchStartX = useRef<number | null>(null);

  const [hoverZone, setHoverZone] = useState<'left' | 'right' | 'center' | null>(null);
  const [isAutoPlaying, setIsAutoPlaying] = useState(autoOrbit);
  const [isFlying, setIsFlying] = useState(false);

  // Optional auto-orbit drone tour
  useEffect(() => {
    if (!isAutoPlaying || prefersReducedMotion() || photos.length <= 1) return;
    const id = window.setInterval(() => {
      onChangeIndex((safeTarget + 1) % photos.length);
    }, 2600);
    return () => window.clearInterval(id);
  }, [isAutoPlaying, photos.length, safeTarget, onChangeIndex]);

  // Initial layout setup: active slide visible, all others hidden off-stage
  useLayoutEffect(() => {
    const gsap = ensureGsap();
    slideRefs.current.forEach((el, idx) => {
      if (!el) return;
      if (idx === safeTarget) {
        gsap.set(el, {
          autoAlpha: 1,
          xPercent: 0,
          scale: 1.04,
          rotationY: 0,
          filter: 'blur(0px)',
          zIndex: 2,
        });
      } else {
        gsap.set(el, {
          autoAlpha: 0,
          xPercent: 0,
          scale: 1.12,
          rotationY: 0,
          filter: 'blur(0px)',
          zIndex: 1,
        });
      }
    });
    // Only on mount or photos array change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photos]);

  // Synchronized 3D Drone Bank & Orbit Transition whenever activeIndex changes
  useLayoutEffect(() => {
    const prevIdx = prevIndexRef.current;
    if (prevIdx === safeTarget) return;
    prevIndexRef.current = safeTarget;

    const gsap = ensureGsap();
    const outEl = slideRefs.current[prevIdx];
    const inEl = slideRefs.current[safeTarget];

    if (!outEl || !inEl) return;

    // Shortest circular direction so clicking right/left always flies naturally
    const n = photos.length;
    const forwardDist = (safeTarget - prevIdx + n) % n;
    const backwardDist = (prevIdx - safeTarget + n) % n;
    const dir: 1 | -1 = forwardDist <= backwardDist ? 1 : -1;

    gsap.killTweensOf([outEl, inEl, sheenRef.current]);

    if (prefersReducedMotion()) {
      gsap.set(outEl, { autoAlpha: 0, zIndex: 1 });
      gsap.set(inEl, { autoAlpha: 1, xPercent: 0, scale: 1, rotationY: 0, filter: 'blur(0px)', zIndex: 2 });
      return;
    }

    setIsFlying(true);

    // Hide any other stray slides
    slideRefs.current.forEach((el, idx) => {
      if (el && idx !== prevIdx && idx !== safeTarget) {
        gsap.set(el, { autoAlpha: 0, zIndex: 0 });
      }
    });

    gsap.set(outEl, { zIndex: 2 });
    gsap.set(inEl, {
      zIndex: 3,
      autoAlpha: 1,
      xPercent: 52 * dir,
      scale: 1.2,
      rotationY: 16 * dir,
      filter: 'blur(5px)',
    });

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(outEl, { autoAlpha: 0, zIndex: 1, xPercent: 0, rotationY: 0, filter: 'blur(0px)' });
        gsap.set(inEl, { zIndex: 2 });
        setIsFlying(false);
      },
    });

    // Outgoing facade banks away in 3D space
    tl.to(
      outEl,
      {
        xPercent: -48 * dir,
        scale: 1.16,
        rotationY: -16 * dir,
        autoAlpha: 0,
        filter: 'blur(6px)',
        duration: 0.46,
        ease: 'power3.inOut',
      },
      0,
    );

    // Incoming side elevation flies smoothly around the corner into sharp focus
    tl.to(
      inEl,
      {
        xPercent: 0,
        scale: 1.04,
        rotationY: 0,
        filter: 'blur(0px)',
        duration: 0.5,
        ease: 'power3.out',
      },
      0,
    );

    // Directional architectural light sweep across the camera lens
    if (sheenRef.current) {
      tl.fromTo(
        sheenRef.current,
        {
          xPercent: dir === 1 ? -120 : 220,
          opacity: 0,
        },
        {
          xPercent: dir === 1 ? 220 : -120,
          opacity: 0.38,
          duration: 0.44,
          ease: 'power2.inOut',
          onComplete: () => {
            if (sheenRef.current) gsap.set(sheenRef.current, { opacity: 0 });
          },
        },
        0.02,
      );
    }

    return () => {
      tl.kill();
    };
  }, [safeTarget, photos.length]);

  const goPrev = () => {
    onChangeIndex((safeTarget - 1 + photos.length) % photos.length);
  };
  const goNext = () => {
    onChangeIndex((safeTarget + 1) % photos.length);
  };

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
    if (Math.abs(dx) > 40) {
      if (dx < 0) goNext();
      else goPrev();
    }
    touchStartX.current = null;
  };

  const orbitRatio = safeTarget + 1;

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#E6ECEE] select-none ${aspectClassName}`}
      style={{ perspective: '1100px' }}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      onPointerLeave={() => setHoverZone(null)}
    >
      {/* All Album Slides Preloaded for Zero-Flash Drone Transitions */}
      {photos.map((src, idx) => {
        const isCurrent = idx === safeTarget;
        return (
          <div
            key={src}
            ref={(el) => {
              slideRefs.current[idx] = el;
            }}
            className="absolute inset-0 will-change-transform"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <img
              src={src}
              alt={`${altBase} — ${v.angleWord} ${idx + 1}`}
              className={`h-full w-full object-cover object-center ${
                isCurrent && !isFlying ? 'living-cam-0' : ''
              }`}
            />
          </div>
        );
      })}

      {/* Directional Camera Lens Light Sheen during Drone Flight */}
      <div
        ref={sheenRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-[5] w-1/3 opacity-0 will-change-transform"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.65) 50%, transparent 100%)',
          transform: 'skewX(-16deg)',
        }}
      />

      {/* Interactive Left / Center / Right Drone Flight Hotspots */}
      {photos.length > 1 && (
        <div className="absolute inset-0 z-10 grid grid-cols-3">
          {/* Left 1/3: Click to glide left to previous elevation */}
          <button
            type="button"
            onClick={goPrev}
            onPointerEnter={() => setHoverZone('left')}
            aria-label={v.prevAngle}
            className="group relative flex items-center justify-start pl-3 text-left focus-visible:outline-2 focus-visible:outline-[#006570] sm:pl-4"
          >
            <span
              className={`inline-flex h-9 w-9 items-center justify-center border border-[#DCE3E6] bg-[#FFFFFF]/90 text-[#333333] shadow-sm backdrop-blur-xs transition-opacity duration-200 ${
                hoverZone === 'left'
                  ? 'opacity-100'
                  : 'opacity-0 sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100'
              }`}
            >
              <ChevronLeft className="h-4 w-4 text-[#006570]" aria-hidden="true" />
            </span>
          </button>

          {/* Center 1/3: Open Full Album */}
          {onOpenFull ? (
            <button
              type="button"
              onClick={() => onOpenFull(safeTarget)}
              onPointerEnter={() => setHoverZone('center')}
              aria-label={`${v.openAlbum}: ${altBase}`}
              className="focus-visible:outline-2 focus-visible:outline-[#006570]"
            />
          ) : (
            <div onPointerEnter={() => setHoverZone('center')} />
          )}

          {/* Right 1/3: Click to glide right to side elevation */}
          <button
            type="button"
            onClick={goNext}
            onPointerEnter={() => setHoverZone('right')}
            aria-label={v.nextAngle}
            className="group relative flex items-center justify-end pr-3 text-right focus-visible:outline-2 focus-visible:outline-[#006570] sm:pr-4"
          >
            <span
              className={`inline-flex h-9 w-9 items-center justify-center border border-[#DCE3E6] bg-[#FFFFFF]/90 text-[#333333] shadow-sm backdrop-blur-xs transition-opacity duration-200 ${
                hoverZone === 'right'
                  ? 'opacity-100'
                  : 'opacity-0 sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100'
              }`}
            >
              <ChevronRight className="h-4 w-4 text-[#006570]" aria-hidden="true" />
            </span>
          </button>
        </div>
      )}

      {/* Clean minimal slide counter & play/pause icon */}
      <div className="pointer-events-none absolute right-3 bottom-3 left-3 z-20 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="border border-[#DCE3E6] bg-[#FFFFFF]/90 px-2.5 py-1 font-mono text-[10px] font-medium text-[#333333] tabular-nums backdrop-blur-xs">
            {String(orbitRatio).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
          </span>

          {photos.length > 1 && (
            <button
              type="button"
              onClick={() => setIsAutoPlaying((p) => !p)}
              aria-label={isAutoPlaying ? v.pause : v.autoplay}
              title={isAutoPlaying ? v.pause : v.autoplay}
              className="pointer-events-auto inline-flex h-[26px] w-[26px] items-center justify-center border border-[#DCE3E6] bg-[#FFFFFF]/90 text-[#006570] backdrop-blur-xs transition-colors hover:border-[#006570] hover:bg-[#006570] hover:text-[#FFFFFF]"
            >
              {isAutoPlaying ? (
                <Pause className="h-3 w-3" aria-hidden="true" />
              ) : (
                <Play className="h-3 w-3" aria-hidden="true" />
              )}
            </button>
          )}
        </div>

        {/* Orbit Progress Dots */}
        <div className="flex items-center gap-1 bg-[#FFFFFF]/88 px-2 py-1.5 backdrop-blur-xs">
          {photos.map((_, idx) => (
            <span
              key={idx}
              className={`block h-1 transition-all duration-200 ${
                idx === safeTarget ? 'w-5 bg-[#006570]' : 'w-1.5 bg-[#B8C5C9]'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
