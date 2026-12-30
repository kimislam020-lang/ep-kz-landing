import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronRight } from 'lucide-react';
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
import { SplitRevealText } from '../motion/SplitRevealText';

interface ProjectAlbumSectionProps {
  lang: SiteLang;
  onSelectProject: (project: ProjectItem, photoIndex?: number) => void;
}

/**
 * Clean 3-column architectural project album grid in EP.KZ light Swiss style.
 * Clicking any card opens ProjectDrawer with the full Drone-Orbit album, CAD X-Ray, and Floorplan.
 */
export const ProjectAlbumSection: React.FC<ProjectAlbumSectionProps> = ({
  lang,
  onSelectProject,
}) => {
  const { cms } = useSiteContent();
  const projects = cms.projects;
  const t = UI_TRANSLATIONS[lang].sections;
  const p = PROJECTS_I18N[lang];

  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('Все');
  const sectionRef = useRef<HTMLElement | null>(null);

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'Все') return projects;
    return projects.filter((item) => item.category === activeCategory);
  }, [projects, activeCategory]);

  useEffect(() => {
    if (prefersReducedMotion() || !sectionRef.current) return;
    const gsap = ensureGsap();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.album-card',
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.58,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: '.album-grid',
            start: 'top 88%',
            toggleActions: 'play none none reverse',
          },
        },
      );
    }, sectionRef);

    const refreshId = window.setTimeout(() => ScrollTrigger.refresh(), 60);
    return () => {
      window.clearTimeout(refreshId);
      ctx.revert();
    };
  }, [activeCategory, filteredProjects.length]);

  return (
    <section
      id="projects"
      ref={sectionRef}
      aria-label={p.albumAria}
      className="[contain:layout_style] scroll-mt-20 border-t border-[#DCE3E6] bg-[#FFFFFF] py-16 text-[#333333] sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Section Header + Category Filters */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-[660px]">
            <div className="mb-3 flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.06em] text-[#006570] uppercase">
              <span className="h-px w-6 bg-[#006570]" aria-hidden="true" />
              <span>
                EP.KZ · {String(filteredProjects.length).padStart(2, '0')} {t.projectsTitle}
              </span>
            </div>
            <SplitRevealText
              text={t.projectsTitle}
              as="h2"
              className="text-[clamp(1.9rem,3.4vw,3rem)] leading-[1.08] font-semibold tracking-[-0.025em] text-[#333333]"
            />
            <p className="mt-4 max-w-[60ch] text-[15px] leading-[1.6] text-[#5C6669]">
              {t.projectsSubtitle}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={p.filterAria}
            className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
          >
            {PROJECT_CATEGORIES.map((category) => {
              const isSelected = activeCategory === category;
              const catCount =
                category === 'Все'
                  ? projects.length
                  : projects.filter((item) => item.category === category).length;

              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveCategory(category)}
                  className={`min-h-[40px] shrink-0 border px-3 py-1.5 text-[12px] font-medium whitespace-nowrap transition-colors ${
                    isSelected
                      ? 'border-[#006570] bg-[#006570] text-[#FFFFFF]'
                      : 'border-[#DCE3E6] bg-[#FFFFFF] text-[#5C6669] hover:border-[#006570] hover:text-[#006570]'
                  }`}
                >
                  <span>{p.categoryLabels[category]}</span>
                  <span
                    className={`ml-1.5 font-mono text-[10px] tabular-nums ${
                      isSelected ? 'text-[#CFE4E8]' : 'text-[#8B989C]'
                    }`}
                  >
                    {catCount}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3-Column Clean Project Album Grid */}
        <div className="album-grid mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-7">
          {filteredProjects.map((rawProject) => {
            const project = localizeProject(rawProject, lang);
            return (
              <article
                key={rawProject.id}
                onClick={() => onSelectProject(rawProject, 0)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectProject(rawProject, 0);
                  }
                }}
                role="button"
                tabIndex={0}
                className="album-card group flex cursor-pointer flex-col overflow-hidden rounded-xl border border-[#DCE3E6] bg-[#FFFFFF] text-left shadow-[0_6px_22px_rgba(14,24,28,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-[#006570]/45 hover:shadow-[0_18px_40px_rgba(0,101,112,0.12)] focus-visible:outline-2 focus-visible:outline-[#006570]"
              >
                {/* Top Photo (aspect 4/3) */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#E3EBED]">
                  <img
                    src={project.image}
                    alt={project.imageAlt}
                    loading="lazy"
                    decoding="async"
                    className={`arch-grade h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045] ${
                      rawProject.code === 'EP-03' ? 'object-[50%_70%]' : 'object-center'
                    }`}
                  />
                  <span className="pointer-events-none absolute top-3 left-3 bg-[#141D22]/65 px-2.5 py-1 font-mono text-[10.5px] font-medium text-white backdrop-blur-xs">
                    {project.code}
                  </span>
                  <span className="pointer-events-none absolute top-3 right-3 bg-[#FFFFFF]/90 px-2.5 py-1 font-mono text-[10.5px] font-medium text-[#333333] tabular-nums backdrop-blur-xs">
                    {project.photos.length} {t.photosCount}
                  </span>
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col justify-between p-4 sm:p-6">
                  <div>
                    <p className="font-mono text-[11px] font-medium text-[#5C6669] tabular-nums">
                      {p.categoryLabels[rawProject.category]} · {project.year}
                    </p>
                    <h3 className="mt-2 break-words text-[17px] leading-[1.35] font-semibold tracking-[-0.015em] text-[#333333] transition-colors group-hover:text-[#006570]">
                      {project.title}
                    </h3>
                  </div>

                  {/* Thin Divider + Action Row */}
                  <div className="mt-5 flex items-center justify-between border-t border-[#DCE3E6] pt-3.5 sm:mt-7 sm:pt-4">
                    <span className="text-[13.5px] font-medium text-[#5C6669] transition-colors group-hover:text-[#006570]">
                      {p.moreDetails}
                    </span>
                    <ChevronRight
                      className="h-5 w-5 text-[#5C6669] transition-all duration-200 group-hover:translate-x-1 group-hover:text-[#006570]"
                      strokeWidth={1.4}
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
