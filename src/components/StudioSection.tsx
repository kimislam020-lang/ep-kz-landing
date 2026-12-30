import React, { useEffect, useRef } from 'react';
import { STUDIO_COPY_BY_LANG } from '../data/i18n';
import { SiteLang } from '../data/siteContent';
import { ensureGsap, prefersReducedMotion } from '../motion/gsapSetup';
import { SplitRevealText } from '../motion/SplitRevealText';

interface StudioSectionProps {
  lang: SiteLang;
}

export const StudioSection: React.FC<StudioSectionProps> = ({ lang }) => {
  const studioCopy = STUDIO_COPY_BY_LANG[lang];
  const sectionRef = useRef<HTMLElement | null>(null);
  const yearRef = useRef<HTMLParagraphElement | null>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !sectionRef.current) return;
    const gsap = ensureGsap();

    const ctx = gsap.context(() => {
      // Staggered pillar rows
      gsap.fromTo(
        '.studio-pillar',
        { opacity: 0, x: -24 },
        {
          opacity: 1,
          x: 0,
          duration: 0.72,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.studio-pillars-wrap',
            start: 'top 86%',
            toggleActions: 'play none none reverse',
          },
        },
      );

      // Right teal manifesto block depth slide
      gsap.fromTo(
        '.studio-manifesto',
        { opacity: 0.25, y: 28 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.studio-manifesto',
            start: 'top 88%',
            toggleActions: 'play none none reverse',
          },
        },
      );

      // Scroll-scrubbed subtle parallax on monumental "2013"
      if (yearRef.current) {
        gsap.fromTo(
          yearRef.current,
          { yPercent: 12 },
          {
            yPercent: -12,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.8,
            },
          },
        );
      }

      // Staggered manifesto tags
      gsap.fromTo(
        '.studio-tag',
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          stagger: 0.08,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.studio-tags-list',
            start: 'top 90%',
            toggleActions: 'play none none reverse',
          },
        },
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="[contain:layout_style] scroll-mt-20 overflow-hidden border-t border-[#DCE3E6] bg-[#FFFFFF] text-[#333333]"
    >
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 lg:grid-cols-12">
        {/* Left Editorial Column */}
        <div className="px-5 py-14 sm:px-8 sm:py-16 lg:col-span-7 lg:px-12 lg:py-20">
          <SplitRevealText
            text={studioCopy.heading}
            as="h2"
            className="max-w-[20ch] text-[clamp(1.9rem,3.3vw,2.9rem)] leading-[1.08] font-semibold tracking-[-0.025em] text-[#333333]"
          />

          <p className="mt-6 max-w-[60ch] text-[16px] leading-[1.65] text-[#5C6669]">
            {studioCopy.lead}
          </p>

          <div className="studio-pillars-wrap mt-12 divide-y divide-[#DCE3E6] border-y border-[#DCE3E6]">
            {studioCopy.pillars.map((pillar) => (
              <div
                key={pillar.title}
                className="studio-pillar grid grid-cols-1 gap-3 py-6 sm:grid-cols-12 sm:items-baseline"
              >
                <h3 className="text-[16px] font-semibold text-[#333333] sm:col-span-5">
                  {pillar.title}
                </h3>
                <p className="max-w-[46ch] text-[14px] leading-[1.6] text-[#5C6669] sm:col-span-7">
                  {pillar.text}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right Brand Teal Manifesto Column */}
        <div className="studio-manifesto flex flex-col justify-between bg-[#006570] px-5 py-14 text-[#FFFFFF] sm:px-8 sm:py-16 lg:col-span-5 lg:px-12 lg:py-20">
          <div>
            <p
              ref={yearRef}
              className="font-mono text-[clamp(2.5rem,4.5vw,3.75rem)] leading-none font-medium tracking-[-0.03em] text-[#FFFFFF] tabular-nums will-change-transform"
            >
              2013
            </p>
            <p className="mt-3 text-[15px] font-medium text-[#D5E9EC]">
              {studioCopy.manifestoTitle}
            </p>
            <p className="mt-8 max-w-[42ch] text-[15px] leading-[1.65] text-[#EAF4F5]">
              {studioCopy.manifestoText}
            </p>
          </div>

          <div className="studio-tags-list mt-14 border-t border-[#FFFFFF]/22 pt-8">
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {studioCopy.manifestoTags.map((tag) => (
                <li
                  key={tag}
                  className="studio-tag flex items-center gap-2.5 text-[14px] font-medium text-[#FFFFFF]"
                >
                  <span className="h-1.5 w-1.5 shrink-0 bg-[#FFFFFF]" aria-hidden="true" />
                  <span>{tag}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};
