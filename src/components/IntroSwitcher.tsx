import React, { useEffect, useState } from 'react';
import { ChevronDown, Play, X } from 'lucide-react';
import { INTRO_SWITCHER_I18N } from '../data/i18n';
import { SiteLang } from '../data/siteContent';
import { IntroVariant } from './CadIntro';

interface IntroSwitcherProps {
  lang: SiteLang;
  currentVariant: IntroVariant;
  onSelectAndPlay: (variant: IntroVariant) => void;
}

export const IntroSwitcher: React.FC<IntroSwitcherProps> = ({
  lang,
  currentVariant,
  onSelectAndPlay,
}) => {
  const s = INTRO_SWITCHER_I18N[lang];
  const [expanded, setExpanded] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [pastHero, setPastHero] = useState(false);

  // Keep Hero's bottom-right vertical 3-icon toolbar completely pure & uncluttered
  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > 360);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (dismissed || !pastHero) return null;

  return (
    <div className="fixed right-3 bottom-3 z-30 flex flex-col items-end gap-2">
      {expanded && (
        <div className="w-[244px] border border-[#DCE3E6] bg-[#FFFFFF]/96 p-3 text-[#333333] shadow-lg backdrop-blur-md">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="font-mono text-[11px] tracking-[0.08em] text-[#5C6669] uppercase">
              {s.title}
            </span>
            <button
              type="button"
              onClick={() => setDismissed(true)}
              className="p-0.5 text-[#5C6669] transition-colors hover:text-[#333333]"
              aria-label={s.hideAria}
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => onSelectAndPlay('cad')}
              className={`flex items-center justify-between border px-3 py-2 text-left text-[13px] transition-colors ${
                currentVariant === 'cad'
                  ? 'border-[#006570] bg-[#F0F4F5] font-medium text-[#006570]'
                  : 'border-[#DCE3E6] text-[#333333] hover:border-[#006570]'
              }`}
            >
              <span>{s.cadLabel}</span>
              <Play className="h-3.5 w-3.5 shrink-0 text-[#006570]" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onSelectAndPlay('axes')}
              className={`flex items-center justify-between border px-3 py-2 text-left text-[13px] transition-colors ${
                currentVariant === 'axes'
                  ? 'border-[#006570] bg-[#F0F4F5] font-medium text-[#006570]'
                  : 'border-[#DCE3E6] text-[#333333] hover:border-[#006570]'
              }`}
            >
              <span>{s.axesLabel}</span>
              <Play className="h-3.5 w-3.5 shrink-0 text-[#006570]" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="inline-flex items-center gap-1.5 border border-[#DCE3E6] bg-[#FFFFFF]/90 px-2.5 py-1.5 text-[11px] font-medium text-[#333333] opacity-85 shadow-sm backdrop-blur-md transition-all hover:border-[#006570] hover:text-[#006570] hover:opacity-100"
        aria-expanded={expanded}
      >
        <span className="h-1.5 w-1.5 bg-[#006570]" aria-hidden="true" />
        <span className="font-mono">
          {currentVariant === 'cad' ? s.cadLabel : s.axesLabel}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-[#5C6669] transition-transform ${
            expanded ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>
    </div>
  );
};
