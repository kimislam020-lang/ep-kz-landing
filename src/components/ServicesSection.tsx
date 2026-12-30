import React, { useEffect, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { localizeService, SERVICES_I18N } from '../data/i18n';
import { SiteLang, UI_TRANSLATIONS } from '../data/siteContent';
import { useSiteContent } from '../context/SiteContentContext';
import { ensureGsap, prefersReducedMotion } from '../motion/gsapSetup';
import { SplitRevealText } from '../motion/SplitRevealText';

interface ServicesSectionProps {
  lang: SiteLang;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({ lang }) => {
  const { cms } = useSiteContent();
  const services = cms.services.map((svc) => localizeService(svc, lang));
  const [openId, setOpenId] = useState<string>(services[0]?.id ?? '');
  const sectionRef = useRef<HTMLElement | null>(null);
  const t = UI_TRANSLATIONS[lang].sections;
  const resultLabel = SERVICES_I18N[lang].resultLabel;

  useEffect(() => {
    if (prefersReducedMotion() || !sectionRef.current) return;
    const gsap = ensureGsap();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.service-row',
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.68,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.services-ledger',
            start: 'top 86%',
            toggleActions: 'play none none reverse',
          },
        },
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="services"
      ref={sectionRef}
      className="[contain:layout_style] scroll-mt-20 border-t border-[#DCE3E6] bg-[#F0F4F5] py-14 text-[#333333] sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-6 pb-12 lg:flex-row lg:items-end">
          <SplitRevealText
            text={t.servicesTitle}
            as="h2"
            className="text-[clamp(1.9rem,3.4vw,3rem)] leading-[1.08] font-semibold tracking-[-0.025em] text-[#333333]"
          />
          <p className="max-w-[48ch] text-[15px] leading-[1.6] text-[#5C6669]">
            {t.servicesHint}
          </p>
        </div>

        {/* Smooth CSS-Grid height-animated architectural accordion */}
        <div className="services-ledger divide-y divide-[#DCE3E6] border-y border-[#DCE3E6] bg-[#FFFFFF] px-5 sm:px-8">
          {services.map((service) => {
            const isOpen = openId === service.id;
            const panelId = `service-panel-${service.id}`;
            const triggerId = `service-trigger-${service.id}`;

            return (
              <div key={service.id} className="service-row">
                <h3>
                  <button
                    id={triggerId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenId(isOpen ? '' : service.id)}
                    className="group flex w-full items-center justify-between gap-6 py-6 text-left transition-colors hover:text-[#006570] focus-visible:outline-2 focus-visible:outline-[#006570]"
                  >
                    <div className="flex flex-1 flex-col gap-1.5 sm:flex-row sm:items-baseline sm:justify-between sm:pr-8">
                      <span className="text-[clamp(1.15rem,1.9vw,1.55rem)] font-medium tracking-[-0.02em] text-[#333333] transition-all duration-200 group-hover:translate-x-1 group-hover:text-[#006570]">
                        {service.title}
                      </span>
                      <span className="font-mono text-[12px] text-[#5C6669] tabular-nums">
                        {service.duration}
                      </span>
                    </div>
                    <span
                      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center border transition-colors duration-250 ${
                        isOpen
                          ? 'border-[#006570] bg-[#006570] text-[#FFFFFF]'
                          : 'border-[#DCE3E6] text-[#333333] group-hover:border-[#006570] group-hover:text-[#006570]'
                      }`}
                      aria-hidden="true"
                    >
                      <Plus
                        className={`h-4 w-4 transition-transform duration-300 ease-out ${
                          isOpen ? 'rotate-45' : 'rotate-0'
                        }`}
                      />
                    </span>
                  </button>
                </h3>

                {/* Smooth Grid Row Accordion Transition */}
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={triggerId}
                  className="grid transition-[grid-template-rows,opacity] duration-400 ease-out"
                  style={{
                    gridTemplateRows: isOpen ? '1fr' : '0fr',
                    opacity: isOpen ? 1 : 0,
                  }}
                >
                  <div className="overflow-hidden">
                    <div className="grid grid-cols-1 gap-8 pb-8 lg:grid-cols-12">
                      <div className="lg:col-span-5">
                        <p className="max-w-[46ch] text-[15px] leading-[1.65] text-[#5C6669]">
                          {service.summary}
                        </p>
                        <p className="mt-5 font-mono text-[12px] font-medium text-[#006570]">
                          {resultLabel} {service.format}
                        </p>
                      </div>
                      <div className="lg:col-span-7">
                        <ul className="grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
                          {service.deliverables.map((item) => (
                            <li
                              key={item}
                              className="flex items-start gap-3 text-[14px] leading-[1.55] text-[#333333]"
                            >
                              <span
                                className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#006570]"
                                aria-hidden="true"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
