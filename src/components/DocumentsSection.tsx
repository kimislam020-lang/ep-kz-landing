import React, { useEffect, useRef } from 'react';
import { ArrowUpRight, Download, ExternalLink, FileText, ShieldCheck } from 'lucide-react';
import { DOCUMENTS_I18N } from '../data/i18n';
import {
  DOCUMENTS_LIST,
  SiteLang,
  STUDIO_INFO,
  UI_TRANSLATIONS,
} from '../data/siteContent';
import { ensureGsap, prefersReducedMotion } from '../motion/gsapSetup';
import { MagneticWrap } from '../motion/MagneticButton';
import { SplitRevealText } from '../motion/SplitRevealText';

interface DocumentsSectionProps {
  lang: SiteLang;
}

export const DocumentsSection: React.FC<DocumentsSectionProps> = ({ lang }) => {
  const t = UI_TRANSLATIONS[lang].sections;
  const d = DOCUMENTS_I18N[lang];
  const docs = DOCUMENTS_LIST.map((doc) => ({ ...doc, ...(d.items[doc.id] ?? {}) }));
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !sectionRef.current) return;
    const gsap = ensureGsap();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.doc-row',
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          stagger: 0.09,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.doc-ledger',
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
      id="documents"
      ref={sectionRef}
      className="[contain:layout_style] scroll-mt-20 border-t border-[#DCE3E6] bg-[#FFFFFF] py-14 text-[#333333] sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-6 pb-12 lg:flex-row lg:items-end">
          <div className="max-w-[660px]">
            <SplitRevealText
              text={t.documentsTitle}
              as="h2"
              className="text-[clamp(1.9rem,3.4vw,3rem)] leading-[1.08] font-semibold tracking-[-0.025em] text-[#333333]"
            />
            <p className="mt-4 max-w-[60ch] text-[15px] leading-[1.6] text-[#5C6669]">
              {d.subtitlePrefix} {d.legalName} ({d.binWord}{' '}
              <span className="font-mono text-[#333333] tabular-nums">{STUDIO_INFO.bin}</span>
              ). {d.licenseSentence}
            </p>
          </div>
          <div className="inline-flex max-w-full flex-wrap items-center gap-2.5 self-start border border-[#006570]/25 bg-[#F0F4F5] px-4 py-2.5 font-mono text-[12px] font-medium text-[#006570] lg:self-auto">
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="break-words">{d.licenseBadge}</span>
          </div>
        </div>

        <div className="doc-ledger divide-y divide-[#DCE3E6] border-y border-[#DCE3E6]">
          {docs.map((doc) => (
            <div
              key={doc.id}
              className="doc-row grid grid-cols-1 gap-4 py-6 transition-colors duration-200 hover:bg-[#F0F4F5]/45 sm:grid-cols-12 sm:items-center sm:px-3"
            >
              <div className="flex items-center gap-3 sm:col-span-2">
                <FileText className="h-4 w-4 shrink-0 text-[#006570]" aria-hidden="true" />
                <span className="font-mono text-[12px] font-medium text-[#006570] tabular-nums">
                  {doc.code}
                </span>
              </div>

              <div className="sm:col-span-5">
                <h3 className="text-[16px] font-semibold text-[#333333]">{doc.title}</h3>
                <p className="mt-1.5 max-w-[54ch] text-[14px] leading-[1.55] text-[#5C6669]">
                  {doc.description}
                </p>
              </div>

              <div className="font-mono text-[12px] text-[#5C6669] tabular-nums sm:col-span-2">
                <div>{doc.meta}</div>
                {doc.fileSize && (
                  <div className="mt-0.5 text-[11px] text-[#006570]">PDF · {doc.fileSize}</div>
                )}
              </div>

              <div className="flex w-full flex-wrap items-center gap-2 sm:col-span-3 sm:justify-end">
                {doc.pdfUrl ? (
                  <>
                    <MagneticWrap strength={0.18} className="flex-1 sm:flex-initial">
                      <a
                        href={doc.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 bg-[#006570] px-4 py-2 text-[13px] font-medium text-[#FFFFFF] transition-colors hover:bg-[#00505A] active:scale-[0.97] sm:w-auto"
                      >
                        <span>{doc.status}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </a>
                    </MagneticWrap>
                    <a
                      href={doc.pdfUrl}
                      download
                      className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center border border-[#DCE3E6] text-[#333333] transition-colors hover:border-[#006570] hover:text-[#006570] active:scale-95"
                      aria-label={`${d.downloadAriaPrefix} ${doc.title}`}
                      title={d.downloadPdfTitle}
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </>
                ) : (
                  <a
                    href="#contact"
                    onClick={(e) => {
                      e.preventDefault();
                      document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 border border-[#DCE3E6] px-4 py-2 text-[13px] font-medium text-[#333333] transition-colors hover:border-[#006570] hover:text-[#006570] sm:w-auto"
                  >
                    <span>{doc.status}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
