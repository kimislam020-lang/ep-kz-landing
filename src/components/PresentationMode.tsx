import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  ShieldCheck,
  X,
} from 'lucide-react';
import { DOCUMENTS_I18N, localizeProject } from '../data/i18n';
import { CONTACT_INFO, PROJECTS, SiteLang, STUDIO_INFO } from '../data/siteContent';
import { ArchitecturalModel3D } from './ArchitecturalModel3D';
import { BlueprintCompareSlider } from './BlueprintCompareSlider';
import { DroneAlbumViewer } from './DroneAlbumViewer';
import { EpLogo } from './EpLogo';

interface PresentationModeProps {
  lang?: SiteLang;
  active: boolean;
  onClose: () => void;
}

const TOTAL_SLIDES = 6;

const DECK_I18N: Record<
  SiteLang,
  {
    aria: string;
    topLabel: string;
    pause: string;
    autoplay: string;
    enterFs: string;
    exitFs: string;
    close: string;
    sinceWord: string;
    line1: string;
    line2: string;
    coverSub: string;
    licenseBadge: string;
    statsBadge: string;
    slide2Title: string;
    slide2Hint: string;
    xraySub: string;
    xrayDesc: string;
    readyHeading: string;
    docsLabel: string;
    docLicense: string;
    docIssued: string;
    docAttestat: string;
    contactsLabel: string;
    cities: string;
    slideAria: string;
    prevSlide: string;
    nextSlide: string;
    catMap: Record<string, string>;
  }
> = {
  RU: {
    aria: 'Режим презентации EP.KZ',
    topLabel: 'Презентация · ТОО «Проект-инжиниринг.кз»',
    pause: 'Пауза',
    autoplay: 'Автопоказ',
    enterFs: 'Во весь экран',
    exitFs: 'Выйти из полного экрана',
    close: 'Закрыть презентацию',
    sinceWord: 'С 2013 года',
    line1: 'ПРОЕКТИРУЕМ',
    line2: 'БУДУЩЕЕ',
    coverSub:
      'Архитектура. Проектирование. Инжиниринг. Комплексная разработка ПСД для промышленных, производственных и общественных объектов.',
    licenseBadge: `Лицензия ${STUDIO_INFO.licenseNumber}`,
    statsBadge: '7 проектов · 36 ракурсов · 3 интерактивные 3D-модели',
    slide2Title: 'Интерактивная 3D-студия (3 объекта · Взрыв-схема · Солнце)',
    slide2Hint: 'Вращайте модель и переключайте проекты прямо в кадре',
    xraySub: 'Рентген CAD ↔ Рендер',
    xrayDesc:
      'Потяните разделительную линию по центру кадра — сравните чертёжную сетку конструктива и финальный фотореалистичный рендер.',
    readyHeading: 'Готовы обсудить ваш проект',
    docsLabel: 'ОФИЦИАЛЬНЫЕ ДОКУМЕНТЫ',
    docLicense: `Государственная лицензия ${STUDIO_INFO.licenseNumber}`,
    docIssued: `Выдана ${STUDIO_INFO.licenseDate} · УГАСК г. Шымкент · БИН ${STUDIO_INFO.bin}`,
    docAttestat: 'Аттестат эксперта № ЭК-001432 (от 19.12.2026)',
    contactsLabel: 'КОНТАКТЫ',
    cities: CONTACT_INFO.cities,
    slideAria: 'Слайд',
    prevSlide: 'Предыдущий слайд',
    nextSlide: 'Следующий слайд',
    catMap: {},
  },
  KZ: {
    aria: 'EP.KZ презентация режимі',
    topLabel: 'Презентация · «Проект-инжиниринг.кз» ЖШС',
    pause: 'Кідірту',
    autoplay: 'Автокөрсету',
    enterFs: 'Толық экран',
    exitFs: 'Толық экраннан шығу',
    close: 'Презентацияны жабу',
    sinceWord: '2013 жылдан бері',
    line1: 'БОЛАШАҚТЫ',
    line2: 'ЖОБАЛАЙМЫЗ',
    coverSub:
      'Сәулет. Жобалау. Инжиниринг. Өнеркәсіптік, өндірістік және қоғамдық нысандарға арналған кешенді ЖСҚ әзірлеу.',
    licenseBadge: 'ГСЛ-19005185 (II санат) лицензиясы',
    statsBadge: '7 жоба · 36 ракурс · 3 интерактивті 3D-модель',
    slide2Title: 'Интерактивті 3D-студия (3 нысан · Жарылыс-схема · Күн)',
    slide2Hint: 'Модельді айналдырып, жобаларды тікелей кадрда ауыстырыңыз',
    xraySub: 'CAD рентген ↔ Рендер',
    xrayDesc:
      'Кадр ортасындағы бөлгіш сызықты жылжытыңыз — конструктивтің сызба торы мен соңғы фотореалистік рендерді салыстырыңыз.',
    readyHeading: 'Жобаңызды талқылауға дайынбыз',
    docsLabel: 'РЕСМИ ҚҰЖАТТАР',
    docLicense: 'ГСЛ-19005185 (II санат) мемлекеттік лицензиясы',
    docIssued: `Берілген күні: ${STUDIO_INFO.licenseDate} · Шымкент қ. МСҚБ · БСН ${STUDIO_INFO.bin}`,
    docAttestat: 'Сарапшы аттестаты № ЭК-001432 (19.12.2026)',
    contactsLabel: 'БАЙЛАНЫС',
    cities: '160021, Қазақстан Республикасы, Шымкент қ., Лесков к-сі, 84',
    slideAria: 'Слайд',
    prevSlide: 'Алдыңғы слайд',
    nextSlide: 'Келесі слайд',
    catMap: {
      Промышленные: 'Өнеркәсіптік',
      'Общественные и курортные': 'Қоғамдық және курорттық',
      Административные: 'Әкімшілік',
    },
  },
  EN: {
    aria: 'EP.KZ presentation mode',
    topLabel: 'Presentation · Project-Engineering.kz LLP',
    pause: 'Pause',
    autoplay: 'Autoplay',
    enterFs: 'Fullscreen',
    exitFs: 'Exit fullscreen',
    close: 'Close presentation',
    sinceWord: 'Since 2013',
    line1: 'DESIGNING',
    line2: 'THE FUTURE',
    coverSub:
      'Architecture. Design. Engineering. Comprehensive PSD documentation for industrial, manufacturing, and public facilities.',
    licenseBadge: 'License GSL-19005185 (Cat. II)',
    statsBadge: '7 projects · 36 views · 3 interactive 3D models',
    slide2Title: 'Interactive 3D Studio (3 models · Explode · Sun)',
    slide2Hint: 'Orbit the model and switch facilities right inside the frame',
    xraySub: 'CAD X-Ray ↔ Render',
    xrayDesc:
      'Drag the split divider across the frame to compare the structural CAD blueprint with the final photorealistic render.',
    readyHeading: 'Ready to discuss your project',
    docsLabel: 'OFFICIAL DOCUMENTS',
    docLicense: 'State License GSL-19005185 (Category II)',
    docIssued: `Issued ${STUDIO_INFO.licenseDate} · GASK Shymkent · BIN ${STUDIO_INFO.bin}`,
    docAttestat: 'Expert Certificate No. EK-001432 (19.12.2026)',
    contactsLabel: 'CONTACTS',
    cities: '84 Leskova St., Shymkent 160021, Republic of Kazakhstan',
    slideAria: 'Slide',
    prevSlide: 'Previous slide',
    nextSlide: 'Next slide',
    catMap: {
      Промышленные: 'Industrial',
      'Общественные и курортные': 'Public & Resort',
      Административные: 'Administrative',
    },
  },
};

export const PresentationMode: React.FC<PresentationModeProps> = ({
  lang = 'RU',
  active,
  onClose,
}) => {
  const [slide, setSlide] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [ep01Idx, setEp01Idx] = useState(0);
  const [ep03Idx, setEp03Idx] = useState(0);

  const deck = DECK_I18N[lang];
  const docsI18n = DOCUMENTS_I18N[lang];
  const ep01Raw = PROJECTS.find((p) => p.id === 'industrial-terminal-fuel') ?? PROJECTS[0];
  const ep05Raw = PROJECTS.find((p) => p.id === 'dome-aquapark-resort') ?? PROJECTS[0];
  const ep03Raw = PROJECTS.find((p) => p.id === 'cou-shymkent-police') ?? PROJECTS[0];
  const ep01 = localizeProject(ep01Raw, lang);
  const ep05 = localizeProject(ep05Raw, lang);
  const ep03 = localizeProject(ep03Raw, lang);

  useEffect(() => {
    if (!active) return;
    setSlide(0);
    setAutoPlay(false);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        onClose();
      } else if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        setSlide((s) => (s + 1) % TOTAL_SLIDES);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSlide((s) => (s - 1 + TOTAL_SLIDES) % TOTAL_SLIDES);
      }
    };

    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    window.addEventListener('keydown', onKey);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('fullscreenchange', onFsChange);
    };
  }, [active, onClose]);

  useEffect(() => {
    if (!active || !autoPlay) return;
    const id = window.setInterval(() => {
      setSlide((s) => (s + 1) % TOTAL_SLIDES);
    }, 8000);
    return () => window.clearInterval(id);
  }, [active, autoPlay]);

  if (!active) return null;

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  return (
    <div
      className="cad-grid-light fixed inset-0 z-[60] flex flex-col justify-between bg-[#FFFFFF] text-[#333333]"
      role="dialog"
      aria-modal="true"
      aria-label={deck.aria}
    >
      {/* Top Minimal Deck Bar */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#DCE3E6] bg-[#FFFFFF]/95 px-5 backdrop-blur-sm sm:px-8">
        <div className="flex items-center gap-4">
          <EpLogo variant="light" className="h-7 w-auto" />
          <span className="hidden h-4 w-px bg-[#DCE3E6] sm:block" aria-hidden="true" />
          <span className="hidden font-mono text-[11px] text-[#5C6669] uppercase sm:inline">
            {deck.topLabel}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoPlay((p) => !p)}
            className={`inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono text-[11px] transition-colors ${
              autoPlay
                ? 'border-[#006570] bg-[#006570] text-[#FFFFFF]'
                : 'border-[#DCE3E6] text-[#333333] hover:border-[#006570]'
            }`}
          >
            {autoPlay ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{autoPlay ? deck.pause : deck.autoplay}</span>
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? deck.exitFs : deck.enterFs}
            className="inline-flex h-8 w-8 items-center justify-center border border-[#DCE3E6] text-[#333333] hover:border-[#006570] hover:text-[#006570]"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => {
              if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
              onClose();
            }}
            aria-label={deck.close}
            className="inline-flex h-8 w-8 items-center justify-center border border-[#DCE3E6] text-[#333333] hover:border-[#006570] hover:bg-[#006570] hover:text-[#FFFFFF]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Main Slide Canvas */}
      <div className="relative flex-1 overflow-y-auto px-5 py-6 sm:px-10 sm:py-8 lg:px-14">
        {slide === 0 && (
          <div className="mx-auto flex h-full max-w-[1280px] flex-col justify-center">
            <span className="font-mono text-[12px] tracking-[0.14em] text-[#006570] uppercase">
              {docsI18n.legalName} · {docsI18n.binWord} {STUDIO_INFO.bin} · {deck.sinceWord}
            </span>
            <h1 className="mt-5 text-[clamp(2.6rem,7vw,6rem)] leading-[0.98] font-bold tracking-[-0.03em] uppercase">
              <span className="block text-[#333333]">{deck.line1}</span>
              <span className="block text-[#006570]">{deck.line2}</span>
            </h1>
            <p className="mt-6 max-w-[54ch] text-[clamp(1.05rem,1.8vw,1.4rem)] leading-[1.5] text-[#5C6669]">
              {deck.coverSub}
            </p>
            <div className="mt-10 inline-flex flex-wrap items-center gap-4 font-mono text-[12px]">
              <span className="inline-flex items-center gap-2 border border-[#006570]/30 bg-[#F0F4F5] px-4 py-2.5 text-[#006570]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>{deck.licenseBadge}</span>
              </span>
              <span className="border border-[#DCE3E6] bg-[#FFFFFF] px-4 py-2.5 text-[#333333]">
                {deck.statsBadge}
              </span>
            </div>
          </div>
        )}

        {slide === 1 && (
          <div className="mx-auto flex h-full max-w-[1360px] flex-col gap-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[#333333] sm:text-3xl">
                {deck.slide2Title}
              </h2>
              <span className="font-mono text-[11px] text-[#006570]">
                {deck.slide2Hint}
              </span>
            </div>
            <div className="min-h-[420px] flex-1 overflow-hidden border border-[#DCE3E6]">
              <ArchitecturalModel3D />
            </div>
          </div>
        )}

        {slide === 2 && (
          <div className="mx-auto grid h-full max-w-[1360px] grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <span className="font-mono text-[12px] font-semibold text-[#006570]">
                {ep01.code} · {deck.catMap[ep01Raw.category] ?? ep01Raw.category}
              </span>
              <h2 className="mt-3 text-3xl leading-[1.1] font-semibold tracking-[-0.02em] text-[#333333]">
                {ep01.title}
              </h2>
              <p className="mt-4 text-[15px] leading-[1.6] text-[#5C6669]">
                {ep01.summary}
              </p>
              <div className="mt-6 divide-y divide-[#DCE3E6] border-y border-[#DCE3E6]">
                {ep01.specs.map((sp) => (
                  <div key={sp.label} className="flex justify-between gap-3 py-2.5 text-[13px]">
                    <span className="text-[#5C6669]">{sp.label}</span>
                    <span className="font-mono font-medium text-[#333333]">{sp.value}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="overflow-hidden border border-[#DCE3E6] lg:col-span-8">
              <DroneAlbumViewer
                lang={lang}
                photos={ep01.photos}
                altBase={ep01.title}
                activeIndex={ep01Idx}
                onChangeIndex={setEp01Idx}
                aspectClassName="aspect-[16/10]"
              />
            </div>
          </div>
        )}

        {slide === 3 && (
          <div className="mx-auto grid h-full max-w-[1360px] grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <span className="font-mono text-[12px] font-semibold text-[#006570]">
                {ep05.code} · {deck.xraySub}
              </span>
              <h2 className="mt-3 text-3xl leading-[1.1] font-semibold tracking-[-0.02em] text-[#333333]">
                {ep05.title}
              </h2>
              <p className="mt-4 text-[15px] leading-[1.6] text-[#5C6669]">
                {deck.xrayDesc}
              </p>
            </div>
            <div className="overflow-hidden border border-[#DCE3E6] lg:col-span-8">
              <BlueprintCompareSlider
                lang={lang}
                src={ep05.image}
                alt={ep05.title}
                code={ep05.code}
                stage={lang === 'EN' ? 'KM / AR' : 'КМ / АР'}
                aspectClassName="aspect-[16/10]"
              />
            </div>
          </div>
        )}

        {slide === 4 && (
          <div className="mx-auto grid h-full max-w-[1360px] grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <span className="font-mono text-[12px] font-semibold text-[#006570]">
                {ep03.code} · {deck.catMap[ep03Raw.category] ?? ep03Raw.category}
              </span>
              <h2 className="mt-3 text-3xl leading-[1.1] font-semibold tracking-[-0.02em] text-[#333333]">
                {ep03.title}
              </h2>
              <p className="mt-4 text-[15px] leading-[1.6] text-[#5C6669]">
                {ep03.summary}
              </p>
              <div className="mt-6 divide-y divide-[#DCE3E6] border-y border-[#DCE3E6]">
                {ep03.specs.map((sp) => (
                  <div key={sp.label} className="flex justify-between gap-3 py-2.5 text-[13px]">
                    <span className="text-[#5C6669]">{sp.label}</span>
                    <span className="font-mono font-medium text-[#333333]">{sp.value}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="overflow-hidden border border-[#DCE3E6] lg:col-span-8">
              <DroneAlbumViewer
                lang={lang}
                photos={ep03.photos}
                altBase={ep03.title}
                activeIndex={ep03Idx}
                onChangeIndex={setEp03Idx}
                aspectClassName="aspect-[16/10]"
              />
            </div>
          </div>
        )}

        {slide === 5 && (
          <div className="mx-auto flex h-full max-w-[1200px] flex-col justify-center">
            <h2 className="text-[clamp(2rem,4.5vw,3.6rem)] font-bold tracking-[-0.025em] text-[#333333]">
              {deck.readyHeading}
            </h2>
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="border border-[#DCE3E6] bg-[#F0F4F5] p-6">
                <span className="font-mono text-[11px] font-semibold text-[#006570]">
                  {deck.docsLabel}
                </span>
                <p className="mt-3 text-[16px] font-semibold text-[#333333]">
                  {deck.docLicense}
                </p>
                <p className="mt-1 text-[14px] text-[#5C6669]">
                  {deck.docIssued}
                </p>
                <p className="mt-4 text-[14px] font-medium text-[#333333]">
                  {deck.docAttestat}
                </p>
              </div>
              <div className="border border-[#DCE3E6] bg-[#FFFFFF] p-6">
                <span className="font-mono text-[11px] font-semibold text-[#006570]">
                  {deck.contactsLabel}
                </span>
                <p className="mt-3 text-[15px] font-medium text-[#333333]">
                  {deck.cities}
                </p>
                <p className="mt-2 font-mono text-[15px] font-semibold text-[#006570]">
                  {CONTACT_INFO.phoneDisplay}
                </p>
                <p className="mt-2 text-[14px] text-[#5C6669]">
                  {CONTACT_INFO.email} · {CONTACT_INFO.website}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Deck Navigation */}
      <div className="flex h-16 shrink-0 items-center justify-between border-t border-[#DCE3E6] bg-[#F0F4F5] px-5 sm:px-8">
        <span className="font-mono text-[12px] font-medium text-[#006570] tabular-nums">
          {String(slide + 1).padStart(2, '0')} / {String(TOTAL_SLIDES).padStart(2, '0')}
        </span>

        <div className="flex items-center gap-1.5">
          {Array.from({ length: TOTAL_SLIDES }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setSlide(idx)}
              aria-label={`${deck.slideAria} ${idx + 1}`}
              className={`h-1.5 transition-all duration-300 ${
                idx === slide ? 'w-8 bg-[#006570]' : 'w-2 bg-[#B8C5C9] hover:bg-[#006570]/60'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSlide((s) => (s - 1 + TOTAL_SLIDES) % TOTAL_SLIDES)}
            aria-label={deck.prevSlide}
            className="inline-flex h-9 w-9 items-center justify-center border border-[#DCE3E6] bg-[#FFFFFF] text-[#333333] hover:border-[#006570] hover:text-[#006570]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setSlide((s) => (s + 1) % TOTAL_SLIDES)}
            aria-label={deck.nextSlide}
            className="inline-flex h-9 w-9 items-center justify-center border border-[#DCE3E6] bg-[#FFFFFF] text-[#333333] hover:border-[#006570] hover:text-[#006570]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
