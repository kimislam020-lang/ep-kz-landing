import React, { useEffect, useState } from 'react';
import { HERO_I18N, localizeProject } from '../data/i18n';
import { ProjectItem, SiteLang } from '../data/siteContent';
import { prefersReducedMotion } from '../motion/gsapSetup';

interface HeroBackdropCarouselProps {
  lang: SiteLang;
  slides: ProjectItem[];
  activeIndex: number;
  paused: boolean;
  inView?: boolean;
  onChangeIndex: (nextIndex: number) => void;
}

/**
 * Full-screen architectural background image carousel:
 * - Automatic 6.0s slide cadence
 * - Smooth 2.0s GPU crossfade (no white flashes, no abrupt cuts)
 * - Restrained Ken Burns zoom/pan motion (9s alternate)
 * - Unified cool-architectural color grading (.arch-grade)
 * - Neighbor-only lazy mounting (active, previous, next only)
 */
export const HeroBackdropCarousel: React.FC<HeroBackdropCarouselProps> = ({
  lang,
  slides,
  activeIndex,
  paused,
  inView = true,
  onChangeIndex,
}) => {
  const [prevIndex, setPrevIndex] = useState<number>(activeIndex);
  const effectivePaused = paused || !inView;

  useEffect(() => {
    setPrevIndex((cur) => (cur === activeIndex ? cur : cur));
    const timer = window.setTimeout(() => {
      setPrevIndex(activeIndex);
    }, 2050);
    return () => window.clearTimeout(timer);
  }, [activeIndex]);

  useEffect(() => {
    if (effectivePaused || prefersReducedMotion() || slides.length <= 1) return;
    const interval = window.setInterval(() => {
      onChangeIndex((activeIndex + 1) % slides.length);
    }, 6000);
    return () => window.clearInterval(interval);
  }, [activeIndex, effectivePaused, slides.length, onChangeIndex]);

  const count = slides.length;
  if (count === 0) return null;

  const nextIndex = (activeIndex + 1) % count;

  return (
    <div
      className="relative h-full w-full overflow-hidden bg-[#E6ECEE]"
      aria-roledescription="carousel"
      aria-label={HERO_I18N[lang].carouselAria}
    >
      {/* Single non-animating color-grade wrapper keeps GPU filter compositing to 1 pass */}
      <div className="arch-grade absolute inset-0">
        {slides.map((slide, idx) => {
          const isActive = idx === activeIndex;
          const isPrev = idx === prevIndex && prevIndex !== activeIndex;
          const isNext = idx === nextIndex;

          // Neighbor-only mounting: never load all heavy images simultaneously
          if (!isActive && !isPrev && !isNext) return null;

          // Never animate hidden preloaded next slide off-layer
          const animateKen = isActive || isPrev;
          const kenClass = animateKen ? `hero-ken-${idx % 4}` : '';
          const zIndex = isActive ? 2 : isPrev ? 1 : 0;

          return (
            <div
              key={`${slide.id}-${slide.image}`}
              aria-hidden={!isActive}
              className="absolute inset-0 overflow-hidden transition-opacity duration-[2000ms] ease-in-out will-change-[opacity]"
              style={{
                opacity: isActive ? 1 : 0,
                zIndex,
              }}
            >
              <img
                src={slide.image}
                alt={localizeProject(slide, lang).imageAlt}
                decoding="async"
                loading={idx === 0 ? 'eager' : 'lazy'}
                className={`h-full w-full object-cover object-center select-none ${kenClass} ${
                  effectivePaused ? 'hero-ken-paused' : ''
                }`}
                draggable={false}
              />
            </div>
          );
        })}
      </div>

      {/* Balanced architectural framing: crisp unobstructed center, legible header & bottom bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-28"
        style={{
          background:
            'linear-gradient(to bottom, rgba(14,22,26,0.32) 0%, rgba(14,22,26,0) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-24"
        style={{
          background:
            'linear-gradient(to top, rgba(14,22,26,0.28) 0%, rgba(14,22,26,0) 100%)',
        }}
      />
    </div>
  );
};
