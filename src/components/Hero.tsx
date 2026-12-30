import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Layers,
  Moon,
  Mouse,
  Network,
  Pause,
  Play,
  Sun,
} from 'lucide-react';
import { HERO_I18N, localizeProject, PROJECTS_I18N } from '../data/i18n';
import {
  HERO_FEATURED_IDS,
  ProjectItem,
  SiteLang,
  UI_TRANSLATIONS,
} from '../data/siteContent';
import { useSiteContent } from '../context/SiteContentContext';
import { ensureGsap, prefersReducedMotion } from '../motion/gsapSetup';
import {
  LayerVisibility,
  MODEL_CONFIGS,
  ModelKey,
  ModelRenderMode,
} from '../data/modelConfigs';
import { HeroBackdropCarousel } from './HeroBackdropCarousel';

const LazyArchitecturalModel3D = React.lazy(() =>
  import('./ArchitecturalModel3D').then((m) => ({ default: m.ArchitecturalModel3D })),
);

type CollageTab = 'layers' | 'schemes' | 'explode';

interface HeroProps {
  lang: SiteLang;
  logoDocked: boolean;
  suspend3D?: boolean;
  onSelectProject: (project: ProjectItem, photoIndex?: number) => void;
  onNavigateSection: (href: string) => void;
}

const BUILT_IN_KEYS: ModelKey[] = ['ep00', 'ep01', 'ep05', 'ep03'];

export const Hero: React.FC<HeroProps> = ({
  lang,
  logoDocked,
  suspend3D = false,
  onSelectProject,
  onNavigateSection,
}) => {
  const { cms, activeHeroModelId, setActiveHeroModelId } = useSiteContent();
  const baseT = UI_TRANSLATIONS[lang].hero;
  const heroOverride = cms.heroOverrides[lang];
  const t = { ...baseT, ...heroOverride };
  const h = HERO_I18N[lang];
  const layerItems: { key: keyof LayerVisibility; label: string }[] = [
    { key: 'architecture', label: h.layers.architecture },
    { key: 'networks', label: h.layers.networks },
    { key: 'equipment', label: h.layers.equipment },
    { key: 'landscape', label: h.layers.landscape },
  ];

  // Controlled strictly from Admin Panel (default: 'carousel' — zero WebGL mounted!)
  const heroMode = cms.heroDisplayMode;

  const sectionRef = useRef<HTMLElement | null>(null);
  const stageParallaxRef = useRef<HTMLDivElement | null>(null);
  const overlayParallaxRef = useRef<HTMLDivElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  // Featured projects for Motion Carousel & bottom-left thumbnail card
  const slides = useMemo(() => {
    const featured = HERO_FEATURED_IDS.map((id) =>
      cms.projects.find((p) => p.id === id),
    ).filter((p): p is ProjectItem => Boolean(p));
    const featuredIds = new Set(featured.map((p) => p.id));
    const rest = cms.projects.filter((p) => !featuredIds.has(p.id));
    const ordered = [...featured, ...rest];
    return ordered.length > 0 ? ordered : cms.projects;
  }, [cms.projects]);

  const [carouselPaused, setCarouselPaused] = useState(false);
  const [heroInView, setHeroInView] = useState(true);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);

  // Pause Hero carousel / animations cleanly when scrolled out of viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => setHeroInView(entries.some((e) => e.isIntersecting)),
      { threshold: 0 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // 3D mode state (active only when switched to '3d' inside Admin Panel)
  const [collageTab, setCollageTab] = useState<CollageTab>('layers');
  const [layerVis, setLayerVis] = useState<LayerVisibility>({
    architecture: true,
    networks: true,
    equipment: true,
    landscape: true,
  });
  const [renderMode, setRenderMode] = useState<ModelRenderMode>('presentation');
  const [explodePct, setExplodePct] = useState(0);
  const [sunHour, setSunHour] = useState(11.5);
  const [presetTrigger, setPresetTrigger] = useState<{ id: string; seq: number } | null>(null);

  const isNight = sunHour >= 19 || sunHour < 7;

  // Gentle 6s thumbnail cycling when 3D mode is active
  useEffect(() => {
    if (heroMode !== '3d' || prefersReducedMotion() || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveSlideIdx((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [heroMode, slides.length]);

  // Smooth scroll-driven exit handoff straight into the 3D Circular Project Carousel (#projects)
  useEffect(() => {
    if (prefersReducedMotion() || !sectionRef.current) return;
    const gsap = ensureGsap();

    const ctx = gsap.context(() => {
      if (stageParallaxRef.current) {
        gsap.to(stageParallaxRef.current, {
          scale: 0.9,
          yPercent: 6,
          opacity: 0.35,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.75,
          },
        });
      }
      if (overlayParallaxRef.current) {
        gsap.to(overlayParallaxRef.current, {
          yPercent: -8,
          opacity: 0.1,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.65,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const currentModelKey: ModelKey =
    activeHeroModelId === 'ep00' ||
    activeHeroModelId === 'ep01' ||
    activeHeroModelId === 'ep05' ||
    activeHeroModelId === 'ep03'
      ? activeHeroModelId
      : 'ep00';
  const currentConfig = MODEL_CONFIGS[currentModelKey];
  const activeSlide = slides[activeSlideIdx] ?? cms.projects[0];
  const localizedActiveSlide = activeSlide ? localizeProject(activeSlide, lang) : undefined;
  const slideNum = String(activeSlideIdx + 1).padStart(2, '0');
  const slideTotal = String(slides.length).padStart(2, '0');

  const handleToggleLayer = (key: keyof LayerVisibility) => {
    setLayerVis((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleCycleModel = () => {
    const idx = BUILT_IN_KEYS.indexOf(currentModelKey);
    const nextKey = BUILT_IN_KEYS[(idx + 1) % BUILT_IN_KEYS.length];
    setActiveHeroModelId(nextKey);
  };

  const handleResetView = () => {
    setExplodePct(0);
    setPresetTrigger((prev) => ({ id: 'reset', seq: (prev?.seq ?? 0) + 1 }));
  };

  const handlePrevSlide = () => {
    setActiveSlideIdx((p) => (p - 1 + slides.length) % slides.length);
  };
  const handleNextSlide = () => {
    setActiveSlideIdx((p) => (p + 1) % slides.length);
  };

  // Keyboard ArrowLeft / ArrowRight switching when Hero carousel is visible
  useEffect(() => {
    if (heroMode !== 'carousel' || !heroInView || slides.length <= 1) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key === 'ArrowLeft') setActiveSlideIdx((p) => (p - 1 + slides.length) % slides.length);
      else if (e.key === 'ArrowRight') setActiveSlideIdx((p) => (p + 1) % slides.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [heroMode, heroInView, slides.length]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (heroMode !== 'carousel') return;
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (heroMode !== 'carousel' || touchStartXRef.current === null) return;
    const dx = (e.changedTouches[0]?.clientX ?? touchStartXRef.current) - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(dx) > 42) {
      if (dx < 0) handleNextSlide();
      else handlePrevSlide();
    }
  };

  const categoryLabels = PROJECTS_I18N[lang].categoryLabels;

  return (
    <section
      id="top"
      ref={sectionRef}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative h-[100svh] min-h-[520px] overflow-hidden bg-[#DCE3E7] text-white sm:min-h-[600px] lg:min-h-[640px]"
    >
      {/* Full-Bleed Visual Stage: Motion Carousel (default) OR Live 3D Model (via Admin Panel) */}
      <div
        ref={stageParallaxRef}
        className="absolute inset-0 origin-center will-change-transform"
      >
        {heroMode === '3d' && !suspend3D ? (
          <React.Suspense fallback={<div className="h-full w-full bg-[#DCE3E7]" />}>
            <LazyArchitecturalModel3D
              initialModel={activeHeroModelId}
              onModelChange={setActiveHeroModelId}
              hideBuiltInHud={true}
              showPins={false}
              externalMode={renderMode}
              externalExplode={explodePct}
              externalSunHour={sunHour}
              externalLayerVis={layerVis}
              externalPresetTrigger={presetTrigger}
            />
          </React.Suspense>
        ) : (
          <HeroBackdropCarousel
            lang={lang}
            slides={slides}
            activeIndex={activeSlideIdx}
            paused={carouselPaused}
            inView={heroInView}
            onChangeIndex={setActiveSlideIdx}
          />
        )}
      </div>

      {heroMode === 'carousel' ? (
        /* ===== CLEAN ARCHITECTURAL CAROUSEL (Tall Side Chevrons + Centered Frosted Card) ===== */
        <div
          ref={overlayParallaxRef}
          className="pointer-events-none relative z-20 flex h-full items-center justify-center pt-16 pb-16"
        >
          {/* Tall Translucent Left Edge Arrow Strip */}
          <button
            type="button"
            onClick={handlePrevSlide}
            aria-label={t.prev}
            className="pointer-events-auto absolute top-16 bottom-0 left-0 z-20 flex w-9 items-center justify-center bg-white/14 text-[#222A2F]/75 backdrop-blur-[2px] transition-colors duration-200 hover:bg-white/32 hover:text-[#006570] focus-visible:outline-2 focus-visible:outline-[#006570] sm:w-16 lg:w-20"
          >
            <ChevronLeft className="h-7 w-7 sm:h-10 sm:w-10" strokeWidth={1.35} aria-hidden="true" />
          </button>

          {/* Centered Frosted Glass Card with Active Project Title & Brand Petrol-Teal CTA */}
          {activeSlide && localizedActiveSlide && (
            <div
              className="pointer-events-auto relative z-20 mx-auto w-[min(calc(100%-5rem),640px)] border border-white/60 bg-white/76 px-4 py-5 text-center shadow-[0_24px_64px_rgba(12,24,30,0.16)] backdrop-blur-md transition-all duration-500 ease-out sm:w-[min(calc(100%-9rem),640px)] sm:px-12 sm:py-10"
              style={{
                opacity: logoDocked ? 1 : 0,
                transform: logoDocked ? 'translateY(0)' : 'translateY(14px)',
              }}
            >
              <div key={activeSlide.id} className="animate-backdrop-fade">
                <h1 className="font-mono text-[10.5px] font-semibold tracking-[0.12em] text-[#006570] uppercase">
                  EP.KZ · {t.subtitleLine1}
                </h1>

                <p className="mt-2 font-mono text-[11px] font-medium tracking-[0.08em] text-[#5C6669] uppercase tabular-nums">
                  <span className="font-semibold text-[#006570]">{activeSlide.code}</span>
                  <span className="mx-2 text-[#B8C5C9]">·</span>
                  <span>{categoryLabels[activeSlide.category] ?? activeSlide.category}</span>
                  <span className="mx-2 text-[#B8C5C9]">·</span>
                  <span>{activeSlide.year}</span>
                </p>

                <h2 className="mt-2 break-words text-[clamp(1.25rem,2.7vw,2.2rem)] leading-[1.18] font-medium tracking-[-0.02em] text-[#222A2F]">
                  {localizedActiveSlide.title}
                </h2>

                <button
                  type="button"
                  onClick={() => onSelectProject(activeSlide, 0)}
                  className="mt-4 inline-flex min-h-[44px] items-center justify-center bg-[#006570] px-7 py-3 text-[12px] font-semibold tracking-[0.12em] text-[#FFFFFF] uppercase shadow-[0_8px_24px_rgba(0,101,112,0.28)] transition-all duration-200 hover:bg-[#00505A] active:scale-[0.98] sm:mt-6 sm:px-9 sm:py-3.5"
                >
                  {h.moreDetails}
                </button>
              </div>
            </div>
          )}

          {/* Tall Translucent Right Edge Arrow Strip */}
          <button
            type="button"
            onClick={handleNextSlide}
            aria-label={t.next}
            className="pointer-events-auto absolute top-16 right-0 bottom-0 z-20 flex w-9 items-center justify-center bg-white/14 text-[#222A2F]/75 backdrop-blur-[2px] transition-colors duration-200 hover:bg-white/32 hover:text-[#006570] focus-visible:outline-2 focus-visible:outline-[#006570] sm:w-16 lg:w-20"
          >
            <ChevronRight className="h-7 w-7 sm:h-10 sm:w-10" strokeWidth={1.35} aria-hidden="true" />
          </button>

          {/* Minimal Bottom Pagination Pill */}
          <div
            className="pointer-events-auto absolute bottom-4 left-1/2 z-20 inline-flex max-w-[calc(100vw-1.5rem)] -translate-x-1/2 items-center gap-2 rounded-full border border-white/25 bg-[#1B242B]/65 px-3 py-1.5 text-white shadow-[0_10px_28px_rgba(8,14,18,0.24)] backdrop-blur-md sm:bottom-6 sm:gap-3 sm:px-4 sm:py-2"
            role="group"
            aria-label={h.carouselToolbarAria}
          >
            <div className="flex items-center">
              {slides.map((s, idx) => {
                const isActive = idx === activeSlideIdx;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveSlideIdx(idx)}
                    aria-label={`${h.slideAriaPrefix} ${s.code}`}
                    aria-pressed={isActive}
                    className="group inline-flex h-6 min-w-[24px] items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-[#1AD1BE]"
                  >
                    <span
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        isActive ? 'w-5 bg-[#1AD1BE]' : 'w-1.5 bg-white/45 group-hover:bg-white/80'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
            <span className="h-3.5 w-px bg-white/20" aria-hidden="true" />
            <span className="font-mono text-[11px] font-medium text-white/90 tabular-nums">
              {slideNum} / {slideTotal}
            </span>
            <button
              type="button"
              onClick={() => setCarouselPaused((p) => !p)}
              aria-pressed={carouselPaused}
              aria-label={carouselPaused ? h.startAutoTitle : h.pauseAutoTitle}
              title={carouselPaused ? h.startAutoTitle : h.pauseAutoTitle}
              className="inline-flex h-5 w-5 items-center justify-center rounded-full text-[#1AD1BE] transition-colors hover:bg-white/15"
            >
              {carouselPaused ? (
                <Play className="h-3 w-3" aria-hidden="true" />
              ) : (
                <Pause className="h-3 w-3" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Subtle atmospheric left mist vignette so floating 3D typography reads crisply */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10"
            style={{
              background:
                'linear-gradient(95deg, rgba(16,25,31,0.68) 0%, rgba(16,25,31,0.34) 34%, rgba(16,25,31,0) 60%)',
            }}
          />

          {/* ===== FLOATING SMOKED-GLASS COLLAGE (3D Mode Only — 5 Zones) ===== */}
          <div
            ref={overlayParallaxRef}
            className="pointer-events-none relative z-20 mx-auto h-full max-w-[1440px] px-5 pt-20 pb-6 sm:px-8 lg:px-12"
          >
        {/* ZONE 1: Top-Left Floating Typography & Pill CTA */}
        <div className="pointer-events-auto absolute top-[96px] left-5 max-w-[min(calc(100vw-2.5rem),390px)] sm:left-8 lg:top-[118px] lg:left-12">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#1B242B]/56 px-3.5 py-1.5 font-mono text-[10.5px] font-medium tracking-[0.06em] text-white/90 uppercase backdrop-blur-md">
            <span
              className="h-2 w-2 rounded-full bg-[#1AD1BE] shadow-[0_0_8px_#1AD1BE]"
              aria-hidden="true"
            />
            <span>{h.badge3d}</span>
          </div>

          <h1 className="text-[clamp(2rem,3.6vw,3.35rem)] leading-[1.03] font-bold tracking-[-0.025em] drop-shadow-[0_4px_24px_rgba(8,14,18,0.35)]">
            <span className="block overflow-hidden">
              <span
                className="block text-white transition-transform duration-700 ease-out"
                style={{ transform: logoDocked ? 'translateY(0%)' : 'translateY(105%)' }}
              >
                {t.line1}
              </span>
            </span>
            <span className="block overflow-hidden">
              <span
                className="block text-[#1AD1BE] transition-transform duration-700 ease-out"
                style={{
                  transitionDelay: '90ms',
                  transform: logoDocked ? 'translateY(0%)' : 'translateY(105%)',
                }}
              >
                {t.line2}
              </span>
            </span>
          </h1>

          <p
            className="mt-4 max-w-[320px] text-[14px] leading-[1.58] text-white/85 drop-shadow-[0_2px_12px_rgba(8,14,18,0.45)] transition-all duration-700 ease-out sm:text-[15px]"
            style={{
              transitionDelay: '180ms',
              opacity: logoDocked ? 1 : 0,
              transform: logoDocked ? 'translateY(0)' : 'translateY(12px)',
            }}
          >
            <span className="block font-medium text-white">{t.subtitleLine1}</span>
            <span className="block">{t.subtitleLine2}</span>
          </p>

          <button
            type="button"
            onClick={() => {
              if (cms.showProjectsCarousel) {
                onNavigateSection('#projects');
              } else if (activeSlide) {
                onSelectProject(activeSlide, 0);
              }
            }}
            className="group mt-6 inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-[#1B242B]/55 px-5 py-2.5 text-[13px] font-medium text-white shadow-[0_10px_28px_rgba(8,14,18,0.22)] backdrop-blur-md transition-all duration-200 hover:border-[#1AD1BE]/70 hover:bg-[#006570]/80 active:scale-[0.98]"
          >
            <Box className="h-4 w-4 text-[#1AD1BE]" aria-hidden="true" />
            <span>{t.cta}</span>
            <ChevronRight
              className="h-4 w-4 text-white/75 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>
        </div>

        {/* ZONE 2: Top-Right Floating Smoked-Glass 3D Panel */}
          <aside className="pointer-events-auto absolute top-[104px] right-5 hidden w-[276px] rounded-2xl border border-white/15 bg-[#1B242B]/72 p-4 text-white shadow-[0_18px_48px_rgba(8,14,18,0.32)] backdrop-blur-xl sm:block lg:right-12">
            {/* 3 Icon Tabs */}
            <div className="mb-3.5 grid grid-cols-3 border-b border-white/12 pb-2.5">
              {(
                [
                  { id: 'layers', label: h.tabLayers, Icon: Layers },
                  { id: 'schemes', label: h.tabSchemes, Icon: Network },
                  { id: 'explode', label: h.tabExplode, Icon: Box },
                ] as const
              ).map(({ id, label, Icon }) => {
                const active = collageTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setCollageTab(id)}
                    className={`relative flex flex-col items-center gap-1 pb-1.5 text-[10.5px] font-medium transition-colors ${
                      active ? 'text-[#1AD1BE]' : 'text-white/65 hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span className="whitespace-nowrap">{label}</span>
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute right-2 -bottom-[11px] left-2 h-[2px] rounded-full bg-[#1AD1BE]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {collageTab === 'layers' && (
              <div className="flex flex-col gap-2.5">
                {layerItems.map(({ key, label }) => {
                  const enabled = layerVis[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleToggleLayer(key)}
                      aria-pressed={enabled}
                      className="flex items-center justify-between gap-3 py-0.5 text-left text-[12.5px] transition-colors hover:text-white"
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          className={`h-3.5 w-3.5 rounded-full border transition-colors ${
                            enabled
                              ? 'border-[#1AD1BE] bg-[#1AD1BE]/25'
                              : 'border-white/35 bg-transparent'
                          }`}
                          aria-hidden="true"
                        />
                        <span className={enabled ? 'text-white/95' : 'text-white/55'}>
                          {label}
                        </span>
                      </span>
                      <span
                        className={`relative inline-flex h-[18px] w-[34px] shrink-0 items-center rounded-full transition-colors ${
                          enabled ? 'bg-[#15B8A6]' : 'bg-white/20'
                        }`}
                      >
                        <span
                          className={`h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform ${
                            enabled ? 'translate-x-[17px]' : 'translate-x-[2px]'
                          }`}
                        />
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {collageTab === 'schemes' && (
              <div className="flex flex-col gap-3">
                <div>
                  <p className="mb-1.5 font-mono text-[10px] tracking-[0.06em] text-white/55 uppercase">
                    {h.displayMode}
                  </p>
                  <div className="grid grid-cols-3 gap-1">
                    {(
                      [
                        { id: 'wireframe', label: h.modeWireframe },
                        { id: 'volume', label: h.modeVolume },
                        { id: 'presentation', label: h.modeRender },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setRenderMode(m.id)}
                        className={`rounded-lg border px-2 py-1.5 text-[11px] font-medium transition-colors ${
                          renderMode === m.id
                            ? 'border-[#1AD1BE]/60 bg-[#15B8A6]/25 text-[#1AD1BE]'
                            : 'border-white/12 bg-white/5 text-white/75 hover:bg-white/12'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-1.5 font-mono text-[10px] tracking-[0.06em] text-white/55 uppercase">
                    {h.objectsLabel}
                  </p>
                  <div className="grid grid-cols-2 gap-1">
                    {BUILT_IN_KEYS.map((key) => {
                      const active = activeHeroModelId === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setActiveHeroModelId(key)}
                          className={`truncate rounded-lg border px-2 py-1.5 text-left font-mono text-[10px] transition-colors ${
                            active
                              ? 'border-[#1AD1BE]/60 bg-[#15B8A6]/25 text-[#1AD1BE]'
                              : 'border-white/12 bg-white/5 text-white/75 hover:bg-white/12'
                          }`}
                        >
                          {h.modelShortLabels[key] ?? MODEL_CONFIGS[key].shortLabel}
                        </button>
                      );
                    })}
                    {cms.customModels.map((cm) => (
                      <button
                        key={cm.id}
                        type="button"
                        onClick={() => setActiveHeroModelId(cm.id)}
                        className={`truncate rounded-lg border px-2 py-1.5 text-left font-mono text-[10px] transition-colors ${
                          activeHeroModelId === cm.id
                            ? 'border-[#1AD1BE]/60 bg-[#15B8A6]/25 text-[#1AD1BE]'
                            : 'border-white/12 bg-white/5 text-white/75 hover:bg-white/12'
                        }`}
                      >
                        {cm.shortLabel}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {collageTab === 'explode' && (
              <div className="flex flex-col gap-3">
                <div>
                  <div className="mb-1.5 flex items-center justify-between font-mono text-[10.5px]">
                    <span className="text-white/70">{h.explodeLabel}</span>
                    <span className="font-semibold text-[#1AD1BE] tabular-nums">{explodePct}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={explodePct}
                    onChange={(e) => setExplodePct(Number(e.target.value))}
                    aria-label={h.explodeAria}
                    className="h-1.5 w-full cursor-pointer accent-[#1AD1BE]"
                  />
                </div>

                <div>
                  <p className="mb-1.5 font-mono text-[10px] tracking-[0.06em] text-white/55 uppercase">
                    {h.cameraPresets}
                  </p>
                  <div className="grid grid-cols-2 gap-1">
                    {currentConfig.presets.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() =>
                          setPresetTrigger((prev) => ({ id: p.id, seq: (prev?.seq ?? 0) + 1 }))
                        }
                        className="rounded-lg border border-white/12 bg-white/5 px-2 py-1.5 text-[11px] text-white/80 transition-colors hover:border-[#1AD1BE]/50 hover:bg-white/12 hover:text-white"
                      >
                        {h.presetLabels[p.id] ?? p.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </aside>

        {/* ZONE 3: Bottom-Left Day/Night Pill + Compact Project Thumbnail Card */}
        <div className="pointer-events-auto absolute bottom-6 left-5 flex flex-col gap-2.5 sm:left-8 lg:left-12">
            <div className="inline-flex items-center gap-3 rounded-full border border-white/15 bg-[#1B242B]/76 px-4 py-2 text-white shadow-[0_14px_36px_rgba(8,14,18,0.28)] backdrop-blur-xl">
              <button
                type="button"
                onClick={() => setSunHour(11.5)}
                className={`inline-flex items-center gap-1.5 text-[12px] font-medium transition-colors ${
                  !isNight ? 'text-[#1AD1BE]' : 'text-white/65 hover:text-white'
                }`}
              >
                <Sun className="h-4 w-4" aria-hidden="true" />
                <span>{h.dayLabel}</span>
              </button>
              <button
                type="button"
                onClick={() => setSunHour(22)}
                className={`inline-flex items-center gap-1.5 text-[12px] font-medium transition-colors ${
                  isNight ? 'text-[#1AD1BE]' : 'text-white/65 hover:text-white'
                }`}
              >
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{h.nightLabel}</span>
              </button>
              <span className="h-4 w-px bg-white/15" aria-hidden="true" />
              <input
                type="range"
                min={6}
                max={23.5}
                step={0.5}
                value={sunHour}
                onChange={(e) => setSunHour(Number(e.target.value))}
                aria-label={h.sunAria}
                className="h-1 w-24 cursor-pointer accent-[#1AD1BE] sm:w-28"
              />
            </div>

          {/* Compact Project Thumbnail Card */}
          {activeSlide && localizedActiveSlide && (
            <button
              type="button"
              onClick={() => onSelectProject(activeSlide, 0)}
              className="group flex w-[min(calc(100vw-5.5rem),286px)] items-center gap-3 rounded-2xl border border-white/15 bg-[#1B242B]/76 p-2 pr-3.5 text-left text-white shadow-[0_14px_36px_rgba(8,14,18,0.28)] backdrop-blur-xl transition-all hover:border-[#1AD1BE]/55 hover:bg-[#1B242B]/86"
            >
              <img
                src={activeSlide.image}
                alt={localizedActiveSlide.imageAlt}
                className="h-12 w-[72px] shrink-0 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12.5px] font-semibold text-white">
                  {localizedActiveSlide.title}
                </p>
                <p className="mt-0.5 truncate font-mono text-[10.5px] text-white/65 tabular-nums">
                  {activeSlide.code} · {activeSlide.year} · {activeSlide.photos.length} {h.photosWord}
                </p>
              </div>
              <ChevronRight
                className="h-4 w-4 shrink-0 text-white/60 transition-transform group-hover:translate-x-0.5 group-hover:text-[#1AD1BE]"
                aria-hidden="true"
              />
            </button>
          )}
        </div>

        {/* ZONE 4: Bottom-Center Scroll Cue */}
        <button
          type="button"
          onClick={() => onNavigateSection(cms.showProjectsCarousel ? '#projects' : '#about')}
          className="pointer-events-auto absolute bottom-6 left-1/2 hidden -translate-x-1/2 items-center gap-2.5 rounded-full border border-white/15 bg-[#1B242B]/56 px-4 py-1.5 text-[11.5px] text-white/85 backdrop-blur-md transition-colors hover:border-[#1AD1BE]/60 hover:text-white md:inline-flex"
        >
          <span className="h-px w-6 bg-white/30" aria-hidden="true" />
          <Mouse className="h-3.5 w-3.5 text-[#1AD1BE]" aria-hidden="true" />
          <span>{h.scrollDown}</span>
          <span className="h-px w-6 bg-white/30" aria-hidden="true" />
        </button>

        {/* ZONE 5: Bottom-Right Vertical 3D Toolbar */}
          <div
            className="pointer-events-auto absolute right-5 bottom-6 flex flex-col gap-1.5 rounded-2xl border border-white/15 bg-[#1B242B]/76 p-1.5 shadow-[0_14px_36px_rgba(8,14,18,0.28)] backdrop-blur-xl lg:right-12"
            role="toolbar"
            aria-label={h.sceneToolbarAria}
          >
            <button
              type="button"
              onClick={handleResetView}
              title={h.centerCameraTitle}
              aria-label={h.centerCameraTitle}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-white/85 transition-colors hover:bg-white/12 hover:text-[#1AD1BE]"
            >
              <Crosshair className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleCycleModel}
              title={h.nextModelTitle}
              aria-label={h.nextModelTitle}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-white/85 transition-colors hover:bg-white/12 hover:text-[#1AD1BE]"
            >
              <Layers className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          </div>
        </>
      )}
    </section>
  );
};
