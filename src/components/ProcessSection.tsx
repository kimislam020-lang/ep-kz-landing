import React, { Suspense, useEffect, useRef, useState } from 'react';
import { PROCESS_I18N } from '../data/i18n';
import { PROCESS_STAGES, SiteLang, UI_TRANSLATIONS } from '../data/siteContent';
import { ensureGsap, prefersReducedMotion } from '../motion/gsapSetup';
import { SplitRevealText } from '../motion/SplitRevealText';

const LazyProcessAssembly3D = React.lazy(() =>
  import('./ProcessAssembly3D').then((m) => ({ default: m.ProcessAssembly3D })),
);

interface ProcessSectionProps {
  lang: SiteLang;
}

export const ProcessSection: React.FC<ProcessSectionProps> = ({ lang }) => {
  const t = UI_TRANSLATIONS[lang].sections;
  const p = PROCESS_I18N[lang];
  const stages = p.stages.length > 0 ? p.stages : PROCESS_STAGES;
  const sectionRef = useRef<HTMLElement | null>(null);
  const assemblyProgressRef = useRef<number>(0.18);
  const manualOverrideRef = useRef<boolean>(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [shouldLoad3D, setShouldLoad3D] = useState(false);

  // Lazy-load the ProcessAssembly3D chunk only when user approaches #process
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldLoad3D(true);
          io.disconnect();
        }
      },
      { rootMargin: '320px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (prefersReducedMotion() || !sectionRef.current) {
      assemblyProgressRef.current = 1;
      setActiveIndex(stages.length - 1);
      return;
    }
    const gsap = ensureGsap();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.process-stage-item',
        { opacity: 0.3, x: -16 },
        {
          opacity: 1,
          x: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        },
      );

      // Drive 3D building construction continuously with ScrollTrigger (zero React re-renders per pixel)
      gsap.to(
        { p: 0.08 },
        {
          p: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 65%',
            end: 'bottom 70%',
            scrub: 0.45,
            onUpdate: (self) => {
              if (!manualOverrideRef.current) {
                const nextP = Math.max(0.08, self.progress);
                assemblyProgressRef.current = nextP;
                const nextIdx = Math.min(
                  stages.length - 1,
                  Math.max(0, Math.floor(nextP * stages.length * 0.99)),
                );
                setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
              }
            },
          },
        },
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [stages.length]);

  const handleSelectStage = (idx: number) => {
    manualOverrideRef.current = true;
    assemblyProgressRef.current = (idx + 1) / stages.length;
    setActiveIndex(idx);
  };

  return (
    <section
      id="process"
      ref={sectionRef}
      className="scroll-mt-20 border-t border-[#DCE3E6] bg-[#F0F4F5] py-16 text-[#333333] sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-4 pb-10 lg:flex-row lg:items-end">
          <SplitRevealText
            text={t.processTitle}
            as="h2"
            className="text-[clamp(1.9rem,3.4vw,3rem)] leading-[1.08] font-semibold tracking-[-0.025em] text-[#333333]"
          />
          <p className="max-w-[44ch] text-[15px] leading-[1.6] text-[#5C6669]">
            {p.hint}
          </p>
        </div>

        {/* 2-Column Split: Interactive Stage List + Sticky 3D Construction Assembly */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <ol className="divide-y divide-[#DCE3E6] border-y border-[#DCE3E6] bg-[#FFFFFF] lg:col-span-5">
            {stages.map((stage, idx) => {
              const isActive = idx === activeIndex;
              const isBuilt = idx <= activeIndex;

              return (
                <li key={stage.step} className="process-stage-item">
                  <button
                    type="button"
                    onClick={() => handleSelectStage(idx)}
                    className={`flex w-full items-start gap-4 px-5 py-5 text-left transition-colors ${
                      isActive ? 'bg-[#F0F4F5]' : 'hover:bg-[#F0F4F5]/55'
                    }`}
                  >
                    <span
                      className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center border font-mono text-[11px] font-semibold tabular-nums transition-colors ${
                        isBuilt
                          ? 'border-[#006570] bg-[#006570] text-[#FFFFFF]'
                          : 'border-[#DCE3E6] text-[#5C6669]'
                      }`}
                    >
                      {stage.step}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-2">
                        <h3 className="text-[16px] font-semibold text-[#333333]">
                          {stage.title}
                        </h3>
                        <span className="font-mono text-[10px] text-[#006570]">
                          {stage.output}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[#5C6669]">
                        {stage.description}
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="lg:sticky lg:top-24 lg:col-span-7">
            {shouldLoad3D ? (
              <Suspense
                fallback={
                  <div className="aspect-[4/3] w-full border border-[#DCE3E6] bg-[#EEF3F4] sm:aspect-[16/11]" />
                }
              >
                <LazyProcessAssembly3D lang={lang} progressRef={assemblyProgressRef} />
              </Suspense>
            ) : (
              <div className="aspect-[4/3] w-full border border-[#DCE3E6] bg-[#EEF3F4] sm:aspect-[16/11]" />
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
