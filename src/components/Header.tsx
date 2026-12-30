import React, { useEffect, useState } from 'react';
import { Menu, Phone, X } from 'lucide-react';
import { HEADER_I18N } from '../data/i18n';
import { SiteLang, STUDIO_INFO, UI_TRANSLATIONS } from '../data/siteContent';
import { EpLogo } from './EpLogo';
import { useSiteContent } from '../context/SiteContentContext';
import { ensureGsap, ScrollTrigger } from '../motion/gsapSetup';

interface HeaderProps {
  logoDocked: boolean;
  lang: SiteLang;
  onChangeLang: (lang: SiteLang) => void;
  onNavigateSection: (href: string) => void;
}

const LANGS: SiteLang[] = ['KZ', 'RU', 'EN'];
const SECTION_IDS = ['#projects', '#about', '#services', '#documents', '#contact'] as const;

export const Header: React.FC<HeaderProps> = ({
  logoDocked,
  lang,
  onChangeLang,
  onNavigateSection,
}) => {
  const { cms } = useSiteContent();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const t = UI_TRANSLATIONS[lang].nav;
  const h = HEADER_I18N[lang];

  const navItems = [
    { href: '#projects', label: t.projects },
    { href: '#about', label: t.about },
    { href: '#services', label: t.services },
    { href: '#documents', label: t.documents },
    { href: '#contact', label: t.contact },
  ];

  // Scroll compression & live active-section tracking via ScrollTrigger
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    ensureGsap();
    const triggers: ScrollTrigger[] = [];

    const activeIds = SECTION_IDS;

    activeIds.forEach((id) => {
      const el = document.querySelector(id);
      if (!el) return;
      triggers.push(
        ScrollTrigger.create({
          trigger: el,
          start: 'top 42%',
          end: 'bottom 42%',
          refreshPriority: -1,
          onEnter: () => setActiveSection(id),
          onEnterBack: () => setActiveSection(id),
        }),
      );
    });

    const topEl = document.querySelector('#top');
    if (topEl) {
      triggers.push(
        ScrollTrigger.create({
          trigger: topEl,
          start: 'top 50%',
          end: 'bottom 50%',
          onEnter: () => setActiveSection(''),
          onEnterBack: () => setActiveSection(''),
        }),
      );
    }

    return () => {
      window.removeEventListener('scroll', onScroll);
      triggers.forEach((tr) => tr.kill());
    };
  }, [cms.showProjectsCarousel]);

  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    e.preventDefault();
    setMenuOpen(false);
    onNavigateSection(href);
  };

  return (
    <>
      <header
        className={`fixed top-0 right-0 left-0 z-40 border-b pt-[env(safe-area-inset-top)] text-[#F4F7F8] backdrop-blur-xl backdrop-saturate-150 transition-[background-color,border-color,box-shadow] duration-300 ${
          scrolled
            ? 'border-white/18 bg-[#131C21]/78 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_12px_36px_rgba(8,16,20,0.28)]'
            : 'border-white/15 bg-[#182227]/68 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_8px_28px_rgba(10,18,22,0.14)]'
        }`}
      >
        {/* Subtle smoked-glass specular sheen & cool petrol tint */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/[0.07] via-transparent to-[#006570]/[0.14]"
        />
        <div
          className={`relative mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 transition-[height] duration-300 sm:px-8 lg:px-12 ${
            scrolled ? 'h-16' : 'h-16 lg:h-20'
          }`}
        >
          {/* Exact docking target for CadIntro FLIP animation */}
          <a
            href="#top"
            onClick={(e) => handleLinkClick(e, '#top')}
            className="group flex shrink-0 items-center py-2 focus-visible:outline-2 focus-visible:outline-[#5ED4E2]"
            aria-label={h.homeAria}
          >
            <span
              data-logo-target
              className="block transition-all duration-300 group-hover:scale-[1.03]"
              style={{ opacity: logoDocked ? 1 : 0 }}
            >
              <EpLogo
                variant="dark"
                className={`w-auto transition-[height] duration-300 ${
                  scrolled ? 'h-8 sm:h-9' : 'h-8 sm:h-9 lg:h-10'
                }`}
                showAriaLabel={false}
              />
            </span>
          </a>

          {/* Center Desktop Navigation with animated active-section underline */}
          <nav aria-label={h.navAria} className="hidden items-center gap-7 lg:flex">
            {navItems.map((link) => {
              const isActive = activeSection === link.href;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleLinkClick(e, link.href)}
                  className={`relative py-2 text-[14px] font-medium transition-colors duration-200 ${
                    isActive ? 'text-[#5ED4E2]' : 'text-white/82 hover:text-white'
                  }`}
                >
                  <span>{link.label}</span>
                  <span
                    aria-hidden="true"
                    className="absolute right-0 bottom-0 left-0 h-[2px] origin-left bg-[#3CC5D4] transition-transform duration-300 ease-out"
                    style={{ transform: isActive ? 'scaleX(1)' : 'scaleX(0)' }}
                  />
                </a>
              );
            })}
          </nav>

          {/* Right Controls: Clean KZ RU EN Switcher */}
          <div className="hidden items-center gap-4 lg:flex">
            <div
              className="inline-flex items-center gap-1 font-mono text-[12px]"
              role="group"
              aria-label={h.langGroupAria}
            >
              {LANGS.map((code) => {
                const active = lang === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onChangeLang(code)}
                    aria-pressed={active}
                    className={`px-2 py-1 font-semibold transition-colors ${
                      active
                        ? 'text-[#5ED4E2] underline decoration-[#3CC5D4] decoration-2 underline-offset-4'
                        : 'text-white/65 hover:text-white'
                    }`}
                  >
                    {code}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile Controls: 1-Tap Call + Menu (44x44px touch targets) */}
          <div className="flex items-center gap-2 lg:hidden">
            <a
              href={cms.contactInfo.phoneHref}
              className="inline-flex h-11 w-11 items-center justify-center border border-[#4DD0DE]/35 bg-[#006570]/85 text-white transition-colors hover:bg-[#007B89] active:scale-95"
              aria-label={h.callAria}
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="inline-flex h-11 w-11 items-center justify-center border border-white/20 bg-white/[0.07] text-white/90 transition-colors hover:bg-white/[0.14] active:scale-95"
              aria-label={menuOpen ? h.closeMenuAria : h.openMenuAria}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
            >
              {menuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Animated Smoked-Glass Mobile Navigation Drawer */}
      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label={h.mobileMenuAria}
          className="animate-backdrop-fade fixed inset-0 z-30 flex flex-col justify-between overflow-y-auto border-t border-white/15 bg-[#141D22]/90 px-6 pt-24 pb-[max(2.5rem,env(safe-area-inset-bottom))] text-white backdrop-blur-2xl backdrop-saturate-150 lg:hidden"
        >
          <div>
            <div className="mb-6 flex items-center gap-2 font-mono text-xs">
              {LANGS.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeLang(code)}
                  className={`border px-3 py-1.5 font-semibold transition-colors ${
                    lang === code
                      ? 'border-[#4DD0DE]/40 bg-[#006570] text-white'
                      : 'border-white/20 bg-white/[0.06] text-white/75 hover:bg-white/[0.12] hover:text-white'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>

            <nav
              aria-label={h.mobileNavAria}
              className="flex flex-col divide-y divide-white/15 border-y border-white/15"
            >
              {navItems.map((link, idx) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleLinkClick(e, link.href)}
                  className="py-4 text-xl font-medium text-white/90 transition-all duration-300 hover:translate-x-1 hover:text-[#5ED4E2]"
                  style={{ transitionDelay: `${idx * 35}ms` }}
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          <div className="flex flex-col gap-3">
            <p className="text-center font-mono text-xs text-white/60">
              {STUDIO_INFO.brand} · {h.legalLabel}
            </p>
          </div>
        </div>
      )}
    </>
  );
};
