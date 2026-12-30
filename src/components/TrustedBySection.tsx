import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  TRUSTED_ARIA_I18N,
  TRUSTED_CLIENT_NAMES,
  TRUSTED_SECTOR_I18N,
} from '../data/i18n';
import { SiteLang } from '../data/siteContent';
import { ensureGsap, prefersReducedMotion, ScrollTrigger } from '../motion/gsapSetup';
import { SplitRevealText } from '../motion/SplitRevealText';

interface TrustedBySectionProps {
  lang: SiteLang;
}

type ClientSector = 'all' | 'gov' | 'industry' | 'commerce';

interface PartnerLogo {
  code: string;
  name: string;
  src: string;
  isBanner?: boolean;
}

interface OfficialClient {
  code: string;
  name: string;
  sector: Exclude<ClientSector, 'all'>;
  sectorLabel: string;
}

const TRUSTED_COPY: Record<
  SiteLang,
  {
    kicker: string;
    title: string;
    subtitle: string;
    statLabel: string;
    logosHeading: string;
    registryHeading: string;
    footnote: string;
    tabs: { id: ClientSector; label: string }[];
  }
> = {
  RU: {
    kicker: 'ПАРТНЁРЫ И ЗАКАЗЧИКИ · 38 ОРГАНИЗАЦИЙ',
    title: 'Нам доверяют',
    subtitle:
      'Промышленные предприятия, строительные компании, коммерческие бренды и государственные учреждения, с которыми EP.KZ реализует проекты по всему Казахстану.',
    statLabel: 'утверждённых заказчиков',
    logosHeading: 'ОФИЦИАЛЬНЫЕ ЛОГОТИПЫ ЗАКАЗЧИКОВ · 10 КОМПАНИЙ',
    registryHeading: 'ОФИЦИАЛЬНЫЙ РЕЕСТР ЗАКАЗЧИКОВ · 28 ОРГАНИЗАЦИЙ',
    footnote:
      'Всего: 38 ранее утверждённых заказчиков. Без учёта новых заказчиков из дополнительно загруженных проектных альбомов.',
    tabs: [
      { id: 'all', label: 'Все' },
      { id: 'gov', label: 'Госсектор и образование' },
      { id: 'industry', label: 'Строительство и промышленность' },
      { id: 'commerce', label: 'Коммерция и сервис' },
    ],
  },
  KZ: {
    kicker: 'СЕРІКТЕСТЕР МЕН ТАПСЫРЫС БЕРУШІЛЕР · 38 ҰЙЫМ',
    title: 'Бізге сенеді',
    subtitle:
      'EP.KZ Қазақстан бойынша жобаларды бірге іске асыратын өнеркәсіптік кәсіпорындар, құрылыс компаниялары, коммерциялық брендтер және мемлекеттік мекемелер.',
    statLabel: 'бекітілген тапсырыс беруші',
    logosHeading: 'ТАПСЫРЫС БЕРУШІЛЕРДІҢ РЕСМИ ЛОГОТИПТЕРІ · 10 КОМПАНИЯ',
    registryHeading: 'ТАПСЫРЫС БЕРУШІЛЕРДІҢ РЕСМИ ТІЗІЛІМІ · 28 ҰЙЫМ',
    footnote:
      'Барлығы: бұрын бекітілген 38 тапсырыс беруші. Қосымша жүктелген жобалық альбомдардағы жаңа тапсырыс берушілерді есептемегенде.',
    tabs: [
      { id: 'all', label: 'Барлығы' },
      { id: 'gov', label: 'Мемлекеттік және білім' },
      { id: 'industry', label: 'Құрылыс және өнеркәсіп' },
      { id: 'commerce', label: 'Коммерция және сервис' },
    ],
  },
  EN: {
    kicker: 'PARTNERS & CLIENTS · 38 ORGANIZATIONS',
    title: 'Trusted by',
    subtitle:
      'Industrial enterprises, construction firms, commercial brands, and public-sector institutions partnering with EP.KZ across Kazakhstan.',
    statLabel: 'approved clients',
    logosHeading: 'OFFICIAL CLIENT LOGOS · 10 COMPANIES',
    registryHeading: 'OFFICIAL CLIENT REGISTRY · 28 ORGANIZATIONS',
    footnote:
      'Total: 38 previously approved clients, excluding new clients from additionally uploaded project albums.',
    tabs: [
      { id: 'all', label: 'All' },
      { id: 'gov', label: 'Public sector & education' },
      { id: 'industry', label: 'Construction & industry' },
      { id: 'commerce', label: 'Commerce & service' },
    ],
  },
};

const PARTNER_LOGOS: PartnerLogo[] = [
  { code: '01', name: 'ТОО «СП Инкай»', src: '/images/partners/inkai.png', isBanner: true },
  { code: '02', name: 'АО «Химфарм»', src: '/images/partners/polpharma-santo.png' },
  { code: '03', name: 'АО «Шымкентмай»', src: '/images/partners/shymkentmai.png' },
  { code: '04', name: 'ТОО «Трансавиа»', src: '/images/partners/transavia.png', isBanner: true },
  { code: '05', name: 'ТОО «Rijk Zwaan Almaty»', src: '/images/partners/rijk-zwaan.png' },
  { code: '06', name: 'ТОО «Beibars Bottlers»', src: '/images/partners/beibars-bottlers.png' },
  { code: '07', name: 'ТОО «Алтын-Дан»', src: '/images/partners/altyn-dan.png' },
  { code: '08', name: 'ТОО «Рекламные материалы»', src: '/images/partners/admart.png' },
  { code: '09', name: 'ТОО «Электрокомплекс-1»', src: '/images/partners/elektrokomplekt.png' },
  {
    code: '10',
    name: 'Шымкентский медицинский колледж',
    src: '/images/partners/shymkent-med-college.png',
  },
];

const OFFICIAL_REGISTRY: OfficialClient[] = [
  { code: '11', name: 'ТОО «Межбольничная 138 аптека»', sector: 'commerce', sectorLabel: 'Медицина' },
  { code: '12', name: 'ГУ «Отдел строительства Сайрамского района»', sector: 'gov', sectorLabel: 'Госсектор' },
  { code: '13', name: 'Аппарат акима с. Акбулак', sector: 'gov', sectorLabel: 'Акимат' },
  { code: '14', name: 'ГУ «Отдел ЖКХ Сайрамского района»', sector: 'gov', sectorLabel: 'Госсектор' },
  { code: '15', name: 'Аппарат акима с. Аксукент', sector: 'gov', sectorLabel: 'Акимат' },
  { code: '16', name: 'Аппарат акима с. Казыгурт', sector: 'gov', sectorLabel: 'Акимат' },
  {
    code: '17',
    name: 'КГУ «Отдел ЖКХ, пассажирского транспорта и автомобильных дорог Тюлькубасского района»',
    sector: 'gov',
    sectorLabel: 'Госсектор',
  },
  { code: '18', name: 'Шымкентский высший медицинский колледж', sector: 'gov', sectorLabel: 'Образование' },
  { code: '19', name: 'ТОО «Talan Construction»', sector: 'industry', sectorLabel: 'Строительство' },
  { code: '20', name: 'ТОО «Alatau Duty Free»', sector: 'commerce', sectorLabel: 'Коммерция' },
  { code: '21', name: 'ТОО «Юг Стройконструкция»', sector: 'industry', sectorLabel: 'Строительство' },
  { code: '22', name: 'ТОО «Самал-Транзит»', sector: 'commerce', sectorLabel: 'Логистика' },
  { code: '23', name: 'ТОО «Промсвязь»', sector: 'industry', sectorLabel: 'Промышленность' },
  { code: '24', name: 'ТОО «Sin Yuan Steel»', sector: 'industry', sectorLabel: 'Промышленность' },
  { code: '25', name: 'ТОО «ВВГ комфорт»', sector: 'commerce', sectorLabel: 'Сервис' },
  { code: '26', name: 'ТОО «Hyundai Premium Astana»', sector: 'commerce', sectorLabel: 'Автосервис' },
  { code: '27', name: 'ТОО «Temp»', sector: 'commerce', sectorLabel: 'Коммерция' },
  { code: '28', name: 'ТОО «Sunkar Building-A»', sector: 'industry', sectorLabel: 'Строительство' },
  { code: '29', name: 'ТОО «Ажио Микс»', sector: 'commerce', sectorLabel: 'Коммерция' },
  { code: '30', name: 'ТОО «Baikra»', sector: 'commerce', sectorLabel: 'Коммерция' },
  { code: '31', name: 'ТОО «Арай-комфорт»', sector: 'commerce', sectorLabel: 'Сервис' },
  { code: '32', name: 'ТОО «А.Биик»', sector: 'industry', sectorLabel: 'Строительство' },
  { code: '33', name: 'ТОО «Good Invest»', sector: 'commerce', sectorLabel: 'Инвестиции' },
  { code: '34', name: 'ТОО «Azanat»', sector: 'commerce', sectorLabel: 'Коммерция' },
  { code: '35', name: 'ТОО «Политэк»', sector: 'industry', sectorLabel: 'Промышленность' },
  { code: '36', name: 'ТОО «Акбар-2»', sector: 'commerce', sectorLabel: 'Коммерция' },
  { code: '37', name: 'ТОО «BaiNaz Group»', sector: 'commerce', sectorLabel: 'Группа компаний' },
  { code: '38', name: 'ТОО «NURTAU Distribution Company»', sector: 'commerce', sectorLabel: 'Дистрибуция' },
];

export const TrustedBySection: React.FC<TrustedBySectionProps> = ({ lang }) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeSector, setActiveSector] = useState<ClientSector>('all');
  const [perView, setPerView] = useState<number>(5);
  const [partnerOffset, setPartnerOffset] = useState<number>(0);
  const [carouselHovered, setCarouselHovered] = useState<boolean>(false);
  const [sectionInView, setSectionInView] = useState<boolean>(false);
  const touchStartXRef = useRef<number | null>(null);
  const copy = TRUSTED_COPY[lang];
  const sectorMap = TRUSTED_SECTOR_I18N[lang];
  const aria = TRUSTED_ARIA_I18N[lang];
  const displayClientName = (code: string, ruName: string) =>
    lang === 'RU' ? ruName : (TRUSTED_CLIENT_NAMES[lang][code] ?? ruName);

  // Responsive visible cards: 1 narrow phone, 2 phone landscape/sm, 3 tablet, 4 small laptop, 5 desktop
  useEffect(() => {
    const updatePerView = () => {
      const w = window.innerWidth;
      setPerView(w >= 1280 ? 5 : w >= 1024 ? 4 : w >= 768 ? 3 : w >= 480 ? 2 : 1);
    };
    updatePerView();
    window.addEventListener('resize', updatePerView, { passive: true });
    return () => window.removeEventListener('resize', updatePerView);
  }, []);

  const maxOffset = Math.max(0, PARTNER_LOGOS.length - perView);

  useEffect(() => {
    setPartnerOffset((cur) => Math.min(cur, maxOffset));
  }, [maxOffset]);

  // Track visibility so partner carousel auto-slide pauses off-screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => setSectionInView(entries.some((e) => e.isIntersecting)),
      { threshold: 0.1 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!sectionInView || carouselHovered || prefersReducedMotion() || maxOffset === 0) return;
    const id = window.setInterval(() => {
      setPartnerOffset((prev) => (prev >= maxOffset ? 0 : prev + 1));
    }, 4500);
    return () => window.clearInterval(id);
  }, [sectionInView, carouselHovered, maxOffset]);

  const handlePartnerPrev = () => {
    setPartnerOffset((prev) => (prev <= 0 ? maxOffset : prev - 1));
  };
  const handlePartnerNext = () => {
    setPartnerOffset((prev) => (prev >= maxOffset ? 0 : prev + 1));
  };

  const handlePartnerTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };
  const handlePartnerTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const dx = (e.changedTouches[0]?.clientX ?? touchStartXRef.current) - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(dx) > 40) {
      if (dx < 0) handlePartnerNext();
      else handlePartnerPrev();
    }
  };

  const visibleRegistry = useMemo(() => {
    if (activeSector === 'all') return OFFICIAL_REGISTRY;
    return OFFICIAL_REGISTRY.filter((c) => c.sector === activeSector);
  }, [activeSector]);

  useEffect(() => {
    if (prefersReducedMotion() || !sectionRef.current) return;
    const gsap = ensureGsap();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.trusted-logo-card',
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.045,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.trusted-logos-grid',
            start: 'top 86%',
            toggleActions: 'play none none reverse',
          },
        },
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 60);
    return () => window.clearTimeout(id);
  }, [activeSector]);

  return (
    <section
      id="trusted"
      ref={sectionRef}
      className="[contain:layout_style] scroll-mt-20 cad-grid-subtle border-t border-[#DCE3E6] bg-[#FFFFFF] py-16 text-[#333333] sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Header Row */}
        <div className="flex flex-col justify-between gap-6 pb-10 lg:flex-row lg:items-end">
          <div className="max-w-[680px]">
            <div className="mb-3 flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.06em] text-[#006570] uppercase">
              <span className="h-px w-6 bg-[#006570]" aria-hidden="true" />
              <span>{copy.kicker}</span>
            </div>
            <SplitRevealText
              text={copy.title}
              as="h2"
              className="text-[clamp(1.9rem,3.4vw,3rem)] leading-[1.08] font-semibold tracking-[-0.025em] text-[#333333]"
            />
            <p className="mt-4 max-w-[62ch] text-[15px] leading-[1.6] text-[#5C6669]">
              {copy.subtitle}
            </p>
          </div>

          <div className="inline-flex shrink-0 items-baseline gap-3 self-start border border-[#DCE3E6] bg-[#F0F4F5]/75 px-5 py-3 lg:self-end">
            <span className="font-mono text-[clamp(1.9rem,2.8vw,2.6rem)] leading-none font-semibold text-[#006570] tabular-nums">
              38
            </span>
            <span className="text-[12.5px] leading-[1.3] font-medium text-[#5C6669]">
              {copy.statLabel}
            </span>
          </div>
        </div>

        {/* Part 1: Horizontal 5-Card Official Partner Logos Carousel */}
        <div className="mb-4 flex items-center justify-between">
          <span className="font-mono text-[11px] font-semibold tracking-[0.05em] text-[#5C6669] uppercase">
            {copy.logosHeading}
          </span>
        </div>

        <div
          className="relative flex items-center gap-2 sm:gap-3"
          role="region"
          aria-roledescription="carousel"
          aria-label={aria.carouselAria}
          onMouseEnter={() => setCarouselHovered(true)}
          onMouseLeave={() => setCarouselHovered(false)}
          onTouchStart={handlePartnerTouchStart}
          onTouchEnd={handlePartnerTouchEnd}
        >
          {/* Thin Left Arrow */}
          <button
            type="button"
            onClick={handlePartnerPrev}
            aria-label={aria.prevPartners}
            className="inline-flex h-11 w-9 shrink-0 items-center justify-center text-[#8B989C] transition-colors hover:text-[#006570] focus-visible:outline-2 focus-visible:outline-[#006570] sm:h-12 sm:w-10"
          >
            <ChevronLeft className="h-7 w-7 sm:h-8 sm:w-8" strokeWidth={1.35} aria-hidden="true" />
          </button>

          {/* Horizontal Sliding Track */}
          <div className="min-w-0 flex-1 overflow-hidden" aria-label={aria.logosAria}>
            <div
              className="trusted-logos-grid flex transition-transform duration-500 ease-out will-change-transform"
              style={{
                transform: `translate3d(-${(partnerOffset * 100) / perView}%, 0, 0)`,
              }}
            >
              {PARTNER_LOGOS.map((partner) => (
                <div
                  key={partner.code}
                  className="trusted-logo-card shrink-0 px-2"
                  style={{ width: `${100 / perView}%` }}
                >
                  <div className="group relative flex min-h-[158px] flex-col justify-between border border-[#DCE3E6] bg-[#FFFFFF] p-4 shadow-[0_4px_16px_rgba(14,24,28,0.04)] transition-all duration-200 hover:border-[#006570]/45 hover:bg-[#F7FAFA] sm:min-h-[168px] sm:p-5">
                    <span
                      className="font-mono text-[10px] font-medium text-[#9AA8AD] tabular-nums"
                      aria-hidden="true"
                    >
                      {partner.code}
                    </span>

                    <div className="flex flex-1 items-center justify-center py-2">
                      <img
                        src={partner.src}
                        alt={displayClientName(partner.code, partner.name)}
                        loading="lazy"
                        decoding="async"
                        className={`max-h-[68px] max-w-[88%] object-contain transition-transform duration-300 group-hover:scale-[1.04] ${
                          partner.isBanner ? 'rounded-[4px] shadow-[0_2px_10px_rgba(14,24,28,0.08)]' : ''
                        }`}
                      />
                    </div>

                    <p className="text-center text-[11.5px] leading-[1.35] font-medium text-[#5C6669] transition-colors group-hover:text-[#333333]">
                      {displayClientName(partner.code, partner.name)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Thin Right Arrow */}
          <button
            type="button"
            onClick={handlePartnerNext}
            aria-label={aria.nextPartners}
            className="inline-flex h-11 w-9 shrink-0 items-center justify-center text-[#8B989C] transition-colors hover:text-[#006570] focus-visible:outline-2 focus-visible:outline-[#006570] sm:h-12 sm:w-10"
          >
            <ChevronRight className="h-7 w-7 sm:h-8 sm:w-8" strokeWidth={1.35} aria-hidden="true" />
          </button>
        </div>

        {/* Minimal Carousel Pagination Dots (WCAG 2.5.8 24x24px touch targets) */}
        {maxOffset > 0 && (
          <div className="mt-3 flex items-center justify-center">
            {Array.from({ length: maxOffset + 1 }).map((_, idx) => {
              const active = idx === partnerOffset;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPartnerOffset(idx)}
                  aria-label={`${idx + 1} / ${maxOffset + 1}`}
                  aria-pressed={active}
                  className="group inline-flex h-6 min-w-[24px] items-center justify-center focus-visible:outline-2 focus-visible:outline-[#006570]"
                >
                  <span
                    className={`h-1.5 transition-all duration-300 ${
                      active ? 'w-5 bg-[#006570]' : 'w-1.5 bg-[#C5CFD3] group-hover:bg-[#006570]/65'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        )}

        {/* Part 2: Official Registry of Remaining 28 Clients */}
        <div className="mt-10 flex flex-col justify-between gap-4 border-b border-[#DCE3E6] pb-4 lg:flex-row lg:items-center">
          <span className="font-mono text-[11px] font-semibold tracking-[0.05em] text-[#5C6669] uppercase">
            {copy.registryHeading}
          </span>

          <div
            className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
            role="tablist"
            aria-label={aria.filterAria}
          >
            {copy.tabs.map((tab) => {
              const active = activeSector === tab.id;
              const tabCount =
                tab.id === 'all'
                  ? OFFICIAL_REGISTRY.length
                  : OFFICIAL_REGISTRY.filter((c) => c.sector === tab.id).length;

              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveSector(tab.id)}
                  className={`min-h-[38px] shrink-0 border px-3 py-1.5 text-[11.5px] font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'border-[#006570] bg-[#006570] text-[#FFFFFF]'
                      : 'border-[#DCE3E6] bg-[#FFFFFF] text-[#5C6669] hover:border-[#006570] hover:text-[#006570]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`ml-1.5 font-mono text-[10px] tabular-nums ${
                      active ? 'text-[#CFE4E8]' : 'text-[#8B989C]'
                    }`}
                  >
                    {tabCount}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 border-t border-l border-[#DCE3E6] bg-[#FFFFFF] sm:grid-cols-2 lg:grid-cols-4">
          {visibleRegistry.map((client) => (
            <div
              key={client.code}
              className="group flex min-h-[84px] flex-col justify-between border-r border-b border-[#DCE3E6] px-4 py-3.5 transition-colors duration-150 hover:bg-[#F7FAFA]"
            >
              <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                <span className="font-semibold text-[#006570] tabular-nums">
                  {client.code}
                </span>
                <span className="text-[#8B989C] uppercase">
                  {sectorMap[client.sectorLabel] ?? client.sectorLabel}
                </span>
              </div>
              <p className="mt-2 break-words text-[13px] leading-[1.38] font-medium text-[#333333] transition-colors group-hover:text-[#006570]">
                {displayClientName(client.code, client.name)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
