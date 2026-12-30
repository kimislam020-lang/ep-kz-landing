import React from 'react';
import { ArrowUp } from 'lucide-react';
import { FOOTER_I18N } from '../data/i18n';
import { SiteLang, STUDIO_INFO } from '../data/siteContent';
import { EpLogo } from './EpLogo';
import { MagneticWrap } from '../motion/MagneticButton';

interface FooterProps {
  lang: SiteLang;
  onNavigateSection: (href: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  lang,
  onNavigateSection,
}) => {
  const f = FOOTER_I18N[lang];
  return (
    <footer className="border-t border-[#DCE3E6] bg-[#FFFFFF] text-[#5C6669]">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-5 py-10 pb-[max(2.5rem,env(safe-area-inset-bottom))] sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
          <EpLogo variant="light" className="h-8 w-auto self-start" />
          <p className="text-[13px] text-[#5C6669] tabular-nums">
            © 2013–2026 {STUDIO_INFO.brand} · {f.copyrightTail}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <MagneticWrap strength={0.18}>
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                onNavigateSection('#top');
              }}
              className="inline-flex min-h-[42px] items-center gap-1.5 border border-[#DCE3E6] px-3.5 py-2 text-[13px] text-[#333333] transition-colors hover:border-[#006570] hover:text-[#006570] active:scale-[0.97]"
            >
              <span>{f.backToTop}</span>
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </MagneticWrap>
        </div>
      </div>
    </footer>
  );
};
