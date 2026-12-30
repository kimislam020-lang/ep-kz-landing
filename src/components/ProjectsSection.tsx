import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { localizeProject, PROJECTS_I18N } from '../data/i18n';
import {
  PROJECT_CATEGORIES,
  ProjectCategory,
  ProjectItem,
  SiteLang,
  UI_TRANSLATIONS,
} from '../data/siteContent';
import { useSiteContent } from '../context/SiteContentContext';
import { ensureGsap, prefersReducedMotion, ScrollTrigger } from '../motion/gsapSetup';
import { MagneticWrap } from '../motion/MagneticButton';

interface ProjectsSectionProps {
  lang: SiteLang;
  onSelectProject: (project: ProjectItem, photoIndex?: number) => void;
}

function circularDistance(a: number, b: number, total: number): number {
  if (total <= 1) return 0;
  const raw = Math.abs(a - b) % total;
  return Math.min(raw, total - raw);
}

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  lang,
  onSelectProject,
}) => {
  const { cms } = useSiteContent();
  const projects = cms.projects;
  const t = UI_TRANSLATIONS[lang].sections;
  const p = PROJECTS_I18N[lang];

  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('Все');
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeAngleMap, setActiveAngleMap] = useState<Record<string, number>>({});
  // Neighbor-only lazy load cache (±2 circular distance so flanking 3D cards are always sharp)
  const [loadedIndices, setLoadedIndices] = useState<Set<number>>(
    () => new Set([0, 1, 2, Math.max(0, projects.length - 1), Math.max(0, projects.length - 2)]),
  );

  const sectionRef = useRef<HTMLElement | null>(null);
  const pinStageRef = useRef<HTMLDivElement | null>(null);
  const entryFrameRef = useRef<HTMLDivElement | null>(null);
  const ringStageRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const dimOverlayRefs = useRef<(HTMLDivElement | null)[]>([]);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const degLabelRef = useRef<HTMLSpanElement | null>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const proxyRef = useRef<{ pos: number }>({ pos: 0 });
  const touchStartXRef = useRef<number | null>(null);

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'Все') return projects;
    return projects.filter((p) => p.category === activeCategory);
  }, [projects, activeCategory]);

  const count = filteredProjects.length;

  // Apply real 3D cylindrical ring transforms directly to DOM nodes at 60 FPS
  const applyRingLayout = useCallback(
    (currentPos: number) => {
      const stageW = ringStageRef.current?.clientWidth || window.innerWidth || 1280;
      const isDesktop = stageW >= 1024;
      const angleStepRad =
        count >= 3 ? (2 * Math.PI) / Math.max(count, 5) : count === 2 ? 0.72 : 0;
      const radiusX = isDesktop ? Math.min(stageW * 0.66, 840) : stageW * 0.54;
      const radiusZ = isDesktop ? Math.min(stageW * 0.44, 520) : 240;

      for (let i = 0; i < count; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        let delta = i - currentPos;
        if (count >= 3) {
          // Wrap into [-count/2, count/2] for a seamless closed 3D circle
          delta = ((delta + count * 1.5) % count) - count * 0.5;
        }

        const absDelta = Math.abs(delta);
        const theta = delta * angleStepRad;
        const x = Math.sin(theta) * radiusX;
        const z = (Math.cos(theta) - 1) * radiusZ - absDelta * (isDesktop ? 55 : 24);
        const rotY = -theta * (180 / Math.PI) * (isDesktop ? 0.72 : 0.62);
        const depthFactor = (Math.cos(theta) + 1) * 0.5;
        const scale = (isDesktop ? 0.64 : 0.7) + depthFactor * (isDesktop ? 0.36 : 0.3);

        let opacity = 0;
        if (absDelta <= 1.45) {
          opacity = 1 - absDelta * 0.22;
        } else if (absDelta <= 2.4) {
          opacity = Math.max(0, 1 - (absDelta - 1.45) / 0.95) * 0.58;
        }

        // Strict painter's order ensures zero Z-plane slicing mid-rotation
        const zIndex = Math.round((1 - Math.min(absDelta, 3) / 3) * 100);

        el.style.transform = `translate3d(${x.toFixed(1)}px, 0px, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(zIndex);
        el.style.pointerEvents = absDelta < (isDesktop ? 1.85 : 1.15) ? 'auto' : 'none';

        const dimEl = dimOverlayRefs.current[i];
        if (dimEl) {
          dimEl.style.opacity = Math.min(0.42, absDelta * 0.24).toFixed(3);
        }
      }

      if (progressBarRef.current) {
        const norm = count > 1 ? Math.max(0, Math.min(1, currentPos / (count - 1))) : 1;
        progressBarRef.current.style.width = `${Math.max(4, norm * 100)}%`;
      }

      if (degLabelRef.current) {
        const stepDeg = count >= 3 ? 360 / count : 0;
        const deg = Math.round((((currentPos * stepDeg) % 360) + 360) % 360);
        degLabelRef.current.textContent = `${deg}°`;
      }
    },
    [count],
  );

  // Reset ring position & preload ±2 circular neighbors on category switch
  useEffect(() => {
    proxyRef.current.pos = 0;
    setActiveIndex(0);
    const initSet = new Set<number>();
    for (let i = 0; i < count; i++) {
      if (circularDistance(i, 0, count) <= 2) initSet.add(i);
    }
    setLoadedIndices(initSet);
    applyRingLayout(0);
  }, [activeCategory, count, applyRingLayout]);

  // Expand lazy-load cache to circular ±2 neighbors as ring rotates
  useEffect(() => {
    setLoadedIndices((prev) => {
      const next = new Set(prev);
      for (let i = 0; i < count; i++) {
        if (circularDistance(i, activeIndex, count) <= 2) next.add(i);
      }
      return next.size === prev.size ? prev : next;
    });
  }, [activeIndex, count]);

  // Resize observer keeps 3D ring radius accurate across viewport changes
  useEffect(() => {
    const stage = ringStageRef.current;
    if (!stage) return;
    const ro = new ResizeObserver(() => {
      applyRingLayout(proxyRef.current.pos);
    });
    ro.observe(stage);
    return () => ro.disconnect();
  }, [applyRingLayout]);

  // Desktop ScrollTrigger pinned 3D ring rotation + entry handoff reveal from Hero
  useEffect(() => {
    if (!sectionRef.current || !pinStageRef.current) return;
    if (prefersReducedMotion()) {
      applyRingLayout(activeIndex);
      return;
    }

    const gsap = ensureGsap();
    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      const ctx = gsap.context(() => {
        // 1. Entry scale-up handoff as Hero shrinks above #projects
        if (entryFrameRef.current) {
          gsap.fromTo(
            entryFrameRef.current,
            { scale: 0.9, y: 36, opacity: 0.45 },
            {
              scale: 1,
              y: 0,
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: sectionRef.current,
                start: 'top 94%',
                end: 'top 14%',
                scrub: 0.65,
              },
            },
          );
        }

        // 2. Pinned 3D circular carousel rotation synced smoothly with scroll
        if (count > 1) {
          proxyRef.current.pos = 0;
          applyRingLayout(0);
          let lastIdx = 0;

          const tween = gsap.to(proxyRef.current, {
            pos: count - 1,
            ease: 'none',
            scrollTrigger: {
              trigger: pinStageRef.current,
              pin: true,
              scrub: 0.48,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              start: 'top top+=64',
              end: () =>
                `+=${Math.max(1, count - 1) * Math.round(window.innerHeight * 0.62)}`,
              onUpdate: () => {
                const pos = proxyRef.current.pos;
                applyRingLayout(pos);
                const nextIdx = Math.min(
                  count - 1,
                  Math.max(0, Math.round(pos)),
                );
                if (nextIdx !== lastIdx) {
                  lastIdx = nextIdx;
                  setActiveIndex(nextIdx);
                }
              },
            },
          });
          triggerRef.current = tween.scrollTrigger ?? null;
        } else {
          triggerRef.current = null;
          applyRingLayout(0);
        }
      }, sectionRef);

      return () => {
        triggerRef.current = null;
        ctx.revert();
      };
    });

    const refreshId = window.setTimeout(() => ScrollTrigger.refresh(), 90);
    return () => {
      window.clearTimeout(refreshId);
      triggerRef.current = null;
      mm.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, activeCategory, applyRingLayout]);

  // Smoothly rotate 3D ring to target card (via scroll position on desktop, GSAP tween on mobile)
  const jumpToSlide = useCallback(
    (rawTarget: number) => {
      if (count <= 1) return;
      const clamped = ((rawTarget % count) + count) % count;
      const st = triggerRef.current;

      if (st && window.innerWidth >= 1024) {
        const targetScroll =
          Math.round(st.start + (st.end - st.start) * (clamped / (count - 1)));
        window.scrollTo({ top: targetScroll, behavior: 'auto' });
        proxyRef.current.pos = clamped;
        applyRingLayout(clamped);
        setActiveIndex(clamped);
      } else {
        const gsap = ensureGsap();
        gsap.killTweensOf(proxyRef.current);
        gsap.to(proxyRef.current, {
          pos: clamped,
          duration: prefersReducedMotion() ? 0.01 : 0.72,
          ease: 'power3.out',
          onUpdate: () => applyRingLayout(proxyRef.current.pos),
          onComplete: () => {
            setActiveIndex(clamped);
            applyRingLayout(clamped);
          },
        });
        setActiveIndex(clamped);
      }
    },
    [count, applyRingLayout],
  );

  // Mobile touch-swipe support to spin the 3D circle
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const diff = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(diff) > 42) {
      jumpToSlide(activeIndex + (diff < 0 ? 1 : -1));
    }
  };

  const setProjectAngle = (projectId: string, angleIdx: number) => {
    setActiveAngleMap((prev) => ({ ...prev, [projectId]: angleIdx }));
  };

  const activeNum = String(activeIndex + 1).padStart(2, '0');
  const totalNum = String(count).padStart(2, '0');

  return (
    <section
      id="projects-3d"
      ref={sectionRef}
      className="relative scroll-mt-20 overflow-hidden border-t border-[#DCE3E6] bg-[#F0F4F5] text-[#333333]"
    >
      <div
        ref={pinStageRef}
        className="flex min-h-[calc(100svh-4rem)] flex-col justify-between bg-[#F0F4F5] lg:h-[calc(100svh-4rem)] lg:max-h-[860px]"
      >
        {/* Top Translucent Showcase Header Bar */}
        <div className="z-20 border-b border-[#DCE3E6] bg-[#FFFFFF]/88 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-8 lg:flex-nowrap lg:px-12">
            <div className="flex items-center gap-3.5">
              <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-[#333333] sm:text-[18px]">
                {t.projectsTitle}
              </h2>
              <span
                className="hidden h-4 w-px bg-[#DCE3E6] sm:inline-block"
                aria-hidden="true"
              />
              <span className="font-mono text-[12px] font-semibold text-[#006570] tabular-nums">
                {activeNum} / {totalNum}
              </span>
              <span className="hidden rounded-sm border border-[#DCE3E6] bg-[#F0F4F5] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#5C6669] tabular-nums sm:inline-block">
                3D · <span ref={degLabelRef}>0°</span>
              </span>
            </div>

            {/* Category Filters + 3D Spin Arrows */}
            <div className="flex flex-wrap items-center gap-2">
              <div
                role="tablist"
                aria-label={p.filterAria}
                className="hidden flex-wrap gap-1 md:flex"
              >
                {PROJECT_CATEGORIES.map((category) => {
                  const isSelected = activeCategory === category;
                  const catCount =
                    category === 'Все'
                      ? projects.length
                      : projects.filter((pr) => pr.category === category).length;

                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setActiveCategory(category)}
                      className={`border px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                        isSelected
                          ? 'border-[#006570] bg-[#006570] text-[#FFFFFF]'
                          : 'border-[#DCE3E6] bg-[#FFFFFF] text-[#5C6669] hover:border-[#006570] hover:text-[#006570]'
                      }`}
                    >
                      <span>{p.categoryLabels[category]}</span>
                      <span
                        className={`ml-1.5 font-mono text-[10px] tabular-nums ${
                          isSelected ? 'text-[#CFE4E8]' : 'text-[#5C6669]/80'
                        }`}
                      >
                        {catCount}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => jumpToSlide(activeIndex - 1)}
                  disabled={count <= 1}
                  aria-label={p.turnLeftAria}
                  className="inline-flex h-8 w-8 items-center justify-center border border-[#DCE3E6] bg-[#FFFFFF] text-[#333333] transition-colors hover:border-[#006570] hover:text-[#006570] disabled:opacity-35"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => jumpToSlide(activeIndex + 1)}
                  disabled={count <= 1}
                  aria-label={p.turnRightAria}
                  className="inline-flex h-8 w-8 items-center justify-center border border-[#DCE3E6] bg-[#FFFFFF] text-[#333333] transition-colors hover:border-[#006570] hover:text-[#006570] disabled:opacity-35"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Mobile compact filter row */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-[#DCE3E6]/70 px-4 py-2 md:hidden">
            {PROJECT_CATEGORIES.map((category) => {
              const isSelected = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`shrink-0 border px-2.5 py-1 text-[11px] font-medium ${
                    isSelected
                      ? 'border-[#006570] bg-[#006570] text-[#FFFFFF]'
                      : 'border-[#DCE3E6] bg-[#FFFFFF] text-[#5C6669]'
                  }`}
                >
                  {p.categoryLabels[category]}
                </button>
              );
            })}
          </div>
        </div>

        {/* True 3D Circular Ring Stage */}
        <div
          ref={entryFrameRef}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative flex flex-1 items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_58%,rgba(0,101,112,0.06)_0%,rgba(240,244,245,0)_64%)] will-change-transform"
        >
          {/* Subtle architectural ground shadow grounding the 3D cylinder */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 left-1/2 h-14 w-[min(78vw,960px)] -translate-x-1/2 rounded-[100%]"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(16,28,34,0.16) 0%, rgba(16,28,34,0.05) 52%, rgba(16,28,34,0) 76%)',
            }}
          />

          {/* 3D Perspective Viewport (no preserve-3d wrapper so CSS z-index enforces clean painter's order) */}
          <div
            ref={ringStageRef}
            className="relative flex h-[430px] w-full items-center justify-center sm:h-[490px] lg:h-[calc(100%-24px)]"
            style={{ perspective: '1850px' }}
          >
            <div className="relative flex h-full w-full items-center justify-center">
              {filteredProjects.map((rawProject, idx) => {
                const project = localizeProject(rawProject, lang);
                const isCurrent = idx === activeIndex;
                const shouldLoad = loadedIndices.has(idx);
                const angleIdx = activeAngleMap[project.id] ?? 0;
                const activeSrc = project.photos[angleIdx] ?? project.image;

                return (
                  <article
                    key={project.id}
                    ref={(el) => {
                      cardRefs.current[idx] = el;
                    }}
                    onClick={() => {
                      if (!isCurrent) jumpToSlide(idx);
                    }}
                    aria-hidden={!isCurrent}
                    className={`absolute h-[calc(100%-28px)] w-[min(84vw,520px)] overflow-hidden border bg-[#E3EBED] will-change-[transform,opacity] sm:w-[min(76vw,660px)] lg:w-[min(66vw,840px)] xl:w-[min(68vw,880px)] ${
                      isCurrent
                        ? 'border-[#006570]/45 shadow-[0_28px_68px_rgba(12,24,30,0.22)]'
                        : 'cursor-pointer border-[#DCE3E6] shadow-[0_18px_42px_rgba(12,24,30,0.14)]'
                    }`}
                    style={{
                      backfaceVisibility: 'hidden',
                    }}
                  >
                    {/* Monumental Architectural Photograph */}
                    {shouldLoad ? (
                      <img
                        key={activeSrc}
                        src={activeSrc}
                        alt={project.imageAlt}
                        decoding="async"
                        loading={circularDistance(idx, 0, count) <= 1 ? 'eager' : 'lazy'}
                        draggable={false}
                        className={`arch-grade h-full w-full object-cover select-none ${
                          project.code === 'EP-03' && angleIdx === 0
                            ? 'object-[50%_72%]'
                            : 'object-center'
                        } ${isCurrent ? `hero-ken-${idx % 4}` : 'scale-[1.03]'}`}
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[#E3EBED] font-mono text-[12px] text-[#5C6669]">
                        {project.code}
                      </div>
                    )}

                    {/* Depth darkening scrim on angled side cards */}
                    <div
                      ref={(el) => {
                        dimOverlayRefs.current[idx] = el;
                      }}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-[#0F1B22]"
                      style={{ opacity: isCurrent ? 0 : 0.24 }}
                    />

                    {/* Subtle lower readability gradient */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(to top, rgba(14,24,28,0.36) 0%, rgba(14,24,28,0.04) 42%, rgba(14,24,28,0) 70%)',
                      }}
                    />

                    {/* Minimal Corner Code Badge visible on angled side cards */}
                    <div
                      className="pointer-events-none absolute top-4 left-4 border border-white/25 bg-[#141D22]/65 px-2.5 py-1 font-mono text-[10.5px] font-semibold text-white backdrop-blur-sm transition-opacity duration-300"
                      style={{ opacity: isCurrent ? 0 : 1 }}
                    >
                      {project.code} · {project.year}
                    </div>

                    {/* Synchronized Floating Translucent Info Card (front active project only) */}
                    <div
                      className="absolute bottom-4 left-4 z-10 w-[min(92%,420px)] border border-[#DCE3E6] bg-[#FFFFFF]/90 p-4 shadow-[0_12px_36px_rgba(14,24,28,0.16)] backdrop-blur-md transition-all duration-500 ease-out sm:bottom-5 sm:left-5 sm:p-5"
                      style={{
                        opacity: isCurrent ? 1 : 0,
                        transform: isCurrent ? 'translateY(0)' : 'translateY(18px)',
                        pointerEvents: isCurrent ? 'auto' : 'none',
                      }}
                    >
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-mono text-[10.5px] text-[#5C6669] tabular-nums">
                        <span className="font-semibold text-[#006570]">{project.code}</span>
                        <span>·</span>
                        <span>{p.categoryLabels[rawProject.category]}</span>
                        <span>·</span>
                        <span>{project.year}</span>
                        <span className="hidden sm:inline">· {project.city}</span>
                      </div>

                      <h3 className="mt-1.5 text-[clamp(1.15rem,1.8vw,1.55rem)] leading-[1.15] font-semibold tracking-[-0.02em] text-[#333333]">
                        {project.title}
                      </h3>

                      <p className="mt-1.5 line-clamp-2 text-[13px] leading-[1.48] text-[#5C6669]">
                        {project.summary}
                      </p>

                      <div className="mt-3.5 flex items-center justify-between gap-3">
                        <MagneticWrap strength={0.16}>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectProject(rawProject, angleIdx);
                            }}
                            className="group inline-flex items-center gap-2 bg-[#006570] px-4 py-2 text-[12.5px] font-medium text-[#FFFFFF] transition-colors hover:bg-[#00505A] active:scale-[0.98] sm:px-5 sm:py-2.5 sm:text-[13px]"
                          >
                            <span>{p.exploreProject}</span>
                            <ArrowRight
                              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                              aria-hidden="true"
                            />
                          </button>
                        </MagneticWrap>

                        <span className="font-mono text-[11px] text-[#5C6669] tabular-nums">
                          {project.photos.length} {t.photosCount}
                        </span>
                      </div>
                    </div>

                    {/* Minimal Angle Switcher Pills (front active card only) */}
                    {project.photos.length > 1 && (
                      <div
                        className="absolute right-4 bottom-4 z-10 hidden items-center gap-1 border border-white/25 bg-[#141D22]/65 p-1 backdrop-blur-md transition-opacity duration-300 sm:right-5 sm:bottom-5 sm:flex"
                        style={{
                          opacity: isCurrent ? 1 : 0,
                          pointerEvents: isCurrent ? 'auto' : 'none',
                        }}
                        role="group"
                        aria-label={`${p.anglesAriaPrefix} ${project.title}`}
                      >
                        {project.photos.map((_, pIdx) => {
                          const active = pIdx === angleIdx;
                          return (
                            <button
                              key={pIdx}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setProjectAngle(project.id, pIdx);
                              }}
                              aria-label={`${p.angleAriaPrefix} ${pIdx + 1}`}
                              aria-pressed={active}
                              className={`h-7 min-w-[28px] px-1.5 font-mono text-[10.5px] font-medium tabular-nums transition-colors ${
                                active
                                  ? 'bg-[#006570] text-white'
                                  : 'text-white/75 hover:bg-white/15 hover:text-white'
                              }`}
                            >
                              {String(pIdx + 1).padStart(2, '0')}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Interactive Progress & Project Code Strip */}
        <div className="z-20 border-t border-[#DCE3E6] bg-[#FFFFFF]/90 backdrop-blur-md">
          <div className="h-[2px] w-full bg-[#DCE3E6]/70" aria-hidden="true">
            <div
              ref={progressBarRef}
              className="h-full bg-[#006570]"
              style={{ width: `${count > 1 ? 4 : 100}%` }}
            />
          </div>
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-2 sm:px-8 lg:px-12 lg:pr-[168px]">
            <div className="flex items-center gap-1 overflow-x-auto">
              {filteredProjects.map((project, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => jumpToSlide(idx)}
                    className={`shrink-0 border px-2.5 py-1 font-mono text-[10.5px] font-medium tabular-nums transition-colors ${
                      isActive
                        ? 'border-[#006570] bg-[#006570] text-[#FFFFFF]'
                        : 'border-[#DCE3E6] bg-[#FFFFFF] text-[#5C6669] hover:border-[#006570] hover:text-[#006570]'
                    }`}
                    title={localizeProject(project, lang).title}
                  >
                    {project.code}
                  </button>
                );
              })}
            </div>

            <span className="hidden shrink-0 font-mono text-[10.5px] text-[#5C6669] sm:inline">
              {p.carouselHint}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
