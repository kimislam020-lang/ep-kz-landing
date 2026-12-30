import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Paperclip,
  Phone,
  X,
} from 'lucide-react';
import { CONTACT_I18N } from '../data/i18n';
import { SiteLang, UI_TRANSLATIONS } from '../data/siteContent';
import { useSiteContent } from '../context/SiteContentContext';
import { ensureGsap, isFinePointer, prefersReducedMotion } from '../motion/gsapSetup';
import { MagneticWrap } from '../motion/MagneticButton';
import { SplitRevealText } from '../motion/SplitRevealText';

interface ContactSectionProps {
  lang: SiteLang;
  preselectedType?: string;
  preselectedNote?: string;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  lang,
  preselectedType,
  preselectedNote,
}) => {
  const { cms } = useSiteContent();
  const contactInfo = cms.contactInfo;
  const s = UI_TRANSLATIONS[lang].sections;
  const f = UI_TRANSLATIONS[lang].form;
  const c = CONTACT_I18N[lang];
  const displayCities = lang === 'RU' ? contactInfo.cities : c.cities;
  const displayLegalName = lang === 'RU' ? contactInfo.legalName : c.legalName;
  const sectionRef = useRef<HTMLElement | null>(null);
  const qrRef = useRef<HTMLDivElement | null>(null);

  const [selectedTypeIndex, setSelectedTypeIndex] = useState<number>(0);
  const selectedType = c.objectTypes[selectedTypeIndex] ?? c.objectTypes[0];
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('');
  const [fileName, setFileName] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion() || !sectionRef.current) return;
    const gsap = ensureGsap();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.contact-reveal',
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.72,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 82%',
            toggleActions: 'play none none reverse',
          },
        },
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (preselectedType) {
      const mapping: Record<string, number> = {
        Промышленные: 0,
        'Общественные и курортные': 5,
        Административные: 3,
      };
      setSelectedTypeIndex(mapping[preselectedType] ?? 0);
      setSubmitted(false);
    }
    if (preselectedNote) {
      setDescription(c.prefillNote(preselectedNote));
      setSubmitted(false);
    }
  }, [preselectedType, preselectedNote, lang, c]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setFileName(null);
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setError(c.fileTooLarge);
      return;
    }
    setError('');
    setFileName(`${file.name} (${Math.max(1, Math.round(file.size / 1024))} ${c.kbUnit})`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot.trim().length > 0) return;

    if (!name.trim()) {
      setError(f.errName);
      return;
    }
    if (phone.trim().length < 5 && !email.includes('@')) {
      setError(f.errPhone);
      return;
    }
    if (!consent) {
      setError(f.errConsent);
      return;
    }
    setError('');
    setSubmitted(true);
  };

  const handleQrMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion() || !isFinePointer() || !qrRef.current) return;
    const rect = qrRef.current.getBoundingClientRect();
    const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -6;
    const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 6;
    qrRef.current.style.transform = `perspective(700px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg)`;
  };

  const handleQrLeave = () => {
    if (!qrRef.current) return;
    qrRef.current.style.transform = 'perspective(700px) rotateX(0deg) rotateY(0deg)';
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="[contain:layout_style] scroll-mt-20 cad-grid-light border-t border-[#DCE3E6] bg-[#F0F4F5] py-14 text-[#333333] sm:py-16 lg:py-20"
    >
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:px-12">
        {/* Left Contacts + Map + WhatsApp + QR Business Card */}
        <div className="contact-reveal flex flex-col justify-between gap-10 lg:col-span-5">
          <div>
            <SplitRevealText
              text={s.contactTitle}
              as="h2"
              className="text-[clamp(1.9rem,3.4vw,3rem)] leading-[1.08] font-semibold tracking-[-0.025em] text-[#333333]"
            />
            <p className="mt-4 max-w-[44ch] text-[15px] leading-[1.6] text-[#5C6669]">
              {s.contactSubtitle}
            </p>

            <div className="mt-8 divide-y divide-[#DCE3E6] border-y border-[#DCE3E6] bg-[#FFFFFF] px-4 sm:px-5">
              <div className="flex items-center justify-between gap-3 py-4 text-[14px] text-[#333333]">
                <span className="inline-flex min-w-0 items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#006570]" aria-hidden="true" />
                  <span className="min-w-0 break-words">{displayCities}</span>
                </span>
              </div>

              <a
                href={contactInfo.phoneHref}
                className="flex items-center justify-between gap-3 py-4 text-[14px] font-medium text-[#333333] tabular-nums transition-colors hover:text-[#006570]"
              >
                <span className="inline-flex min-w-0 items-center gap-3">
                  <Phone className="h-4 w-4 shrink-0 text-[#006570]" aria-hidden="true" />
                  <span className="min-w-0 break-words">{contactInfo.phoneDisplay}</span>
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[#5C6669]" aria-hidden="true" />
              </a>

              <a
                href={`mailto:${contactInfo.email}`}
                className="flex items-center justify-between gap-3 py-4 text-[14px] text-[#333333] transition-colors hover:text-[#006570]"
              >
                <span className="inline-flex min-w-0 items-center gap-3">
                  <Mail className="h-4 w-4 shrink-0 text-[#006570]" aria-hidden="true" />
                  <span className="min-w-0 break-all">{contactInfo.email}</span>
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[#5C6669]" aria-hidden="true" />
              </a>

              <a
                href={contactInfo.websiteHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 py-4 text-[14px] text-[#333333] transition-colors hover:text-[#006570]"
              >
                <span className="inline-flex min-w-0 items-center gap-3">
                  <Globe className="h-4 w-4 shrink-0 text-[#006570]" aria-hidden="true" />
                  <span className="min-w-0 break-all">{contactInfo.website}</span>
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[#5C6669]" aria-hidden="true" />
              </a>
            </div>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <MagneticWrap strength={0.18} className="w-full sm:w-auto">
                <a
                  href={contactInfo.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 bg-[#006570] px-5 py-3 text-[13px] font-medium text-[#FFFFFF] transition-colors hover:bg-[#00505A] active:scale-[0.98] sm:w-auto"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
              </MagneticWrap>
              <MagneticWrap strength={0.18} className="w-full sm:w-auto">
                <a
                  href={contactInfo.mapHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 border border-[#DCE3E6] bg-[#FFFFFF] px-5 py-3 text-[13px] font-medium text-[#333333] transition-colors hover:border-[#006570] hover:text-[#006570] active:scale-[0.98] sm:w-auto"
                >
                  <MapPin className="h-4 w-4 shrink-0 text-[#006570]" aria-hidden="true" />
                  <span>{s.mapButton}</span>
                </a>
              </MagneticWrap>
            </div>
          </div>

          {/* Interactive 3D-Tilt QR Business Card */}
          <div
            ref={qrRef}
            onPointerMove={handleQrMove}
            onPointerLeave={handleQrLeave}
            className="flex flex-col items-start gap-4 border border-[#DCE3E6] bg-[#FFFFFF] p-5 transition-transform duration-300 ease-out will-change-transform sm:flex-row sm:items-center sm:gap-5"
          >
            <svg
              viewBox="0 0 84 84"
              className="h-20 w-20 shrink-0"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              role="img"
              aria-label={c.qrAria}
            >
              <rect width="84" height="84" fill="#F0F4F5" />
              <rect x="6" y="6" width="22" height="22" stroke="#006570" strokeWidth="4" />
              <rect x="13" y="13" width="8" height="8" fill="#006570" />
              <rect x="56" y="6" width="22" height="22" stroke="#006570" strokeWidth="4" />
              <rect x="63" y="13" width="8" height="8" fill="#006570" />
              <rect x="6" y="56" width="22" height="22" stroke="#006570" strokeWidth="4" />
              <rect x="13" y="63" width="8" height="8" fill="#006570" />
              <g fill="#333333">
                <rect x="34" y="8" width="6" height="6" />
                <rect x="44" y="14" width="6" height="6" />
                <rect x="34" y="22" width="6" height="6" />
                <rect x="8" y="34" width="6" height="6" />
                <rect x="20" y="34" width="6" height="6" />
                <rect x="34" y="34" width="16" height="16" fill="#006570" />
                <rect x="56" y="34" width="6" height="6" />
                <rect x="70" y="34" width="6" height="6" />
                <rect x="34" y="56" width="6" height="6" />
                <rect x="46" y="56" width="6" height="6" />
                <rect x="58" y="56" width="8" height="8" />
                <rect x="70" y="68" width="8" height="8" />
                <rect x="46" y="70" width="6" height="6" />
              </g>
            </svg>
            <div>
              <p className="text-[14px] font-semibold text-[#333333]">{s.qrTitle}</p>
              <p className="mt-1 text-[13px] leading-[1.45] text-[#5C6669]">
                {s.qrSubtitle}
              </p>
              <p className="mt-2 font-mono text-[11px] text-[#006570]">
                {displayLegalName}
              </p>
            </div>
          </div>
        </div>

        {/* Right Full 8-Field TZ Request Form with Real WhatsApp + Email Dispatch */}
        <div className="contact-reveal border border-[#DCE3E6] bg-[#FFFFFF] p-6 sm:p-8 lg:col-span-7 lg:p-10">
          {submitted ? (() => {
            const bl = c.briefLabels;
            const lines = [
              `EP.KZ — ${c.readyHeading}`,
              `${bl.scope}: ${selectedType}`,
              `${bl.name}: ${name.trim()}`,
              company.trim() ? `${bl.company}: ${company.trim()}` : null,
              phone.trim() ? `${bl.phone}: ${phone.trim()}` : null,
              email.trim() ? `${bl.email}: ${email.trim()}` : null,
              address.trim() ? `${bl.address}: ${address.trim()}` : null,
              description.trim() ? `${bl.details}: ${description.trim()}` : null,
              fileName ? `${bl.file}: ${fileName}` : null,
            ].filter(Boolean) as string[];
            const briefText = lines.join('\n');
            const whatsappDispatchHref = `${contactInfo.whatsappHref}?text=${encodeURIComponent(briefText)}`;
            const mailtoDispatchHref = `mailto:${contactInfo.email}?subject=${encodeURIComponent(c.emailSubject)}&body=${encodeURIComponent(briefText)}`;

            return (
              <div className="flex min-h-[440px] flex-col items-start justify-center gap-5">
                <CheckCircle2 className="h-10 w-10 text-[#006570]" aria-hidden="true" />
                <div>
                  <h3 className="text-2xl font-semibold tracking-[-0.02em] text-[#333333]">
                    {f.successTitle}
                  </h3>
                  <p className="mt-2 max-w-[48ch] text-[15px] leading-[1.6] text-[#5C6669]">
                    {c.readySubtitle}
                  </p>
                </div>

                <div className="w-full border border-[#DCE3E6] bg-[#F0F4F5]/55 px-4 py-3 text-[13.5px] leading-[1.55] text-[#333333]">
                  <p>
                    <span className="font-medium text-[#5C6669]">{bl.scope}:</span>{' '}
                    <span className="font-semibold text-[#006570]">{selectedType}</span>
                  </p>
                  <p>
                    <span className="font-medium text-[#5C6669]">{bl.name}:</span> {name}
                    {company ? ` (${company})` : ''}
                  </p>
                  {address && (
                    <p>
                      <span className="font-medium text-[#5C6669]">{bl.address}:</span> {address}
                    </p>
                  )}
                  {fileName && (
                    <p className="mt-1 text-[12.5px] text-[#006570]">
                      {bl.file}: {fileName}
                    </p>
                  )}
                </div>

                <div className="flex w-full flex-col gap-3 pt-1 sm:w-auto sm:flex-row sm:flex-wrap">
                  <MagneticWrap strength={0.16} className="w-full sm:w-auto">
                    <a
                      href={whatsappDispatchHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 bg-[#006570] px-6 py-3.5 text-[14px] font-medium text-[#FFFFFF] transition-colors hover:bg-[#00505A] active:scale-[0.98] sm:w-auto"
                    >
                      <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{c.sendWhatsapp}</span>
                      <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </a>
                  </MagneticWrap>
                  <MagneticWrap strength={0.16} className="w-full sm:w-auto">
                    <a
                      href={mailtoDispatchHref}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 border border-[#006570] bg-[#FFFFFF] px-6 py-3.5 text-[14px] font-medium text-[#006570] transition-colors hover:bg-[#F0F4F5] active:scale-[0.98] sm:w-auto"
                    >
                      <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{c.sendEmail}</span>
                    </a>
                  </MagneticWrap>
                </div>

                {fileName && (
                  <p className="text-[12.5px] text-[#5C6669]">{c.attachFileNote}</p>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName('');
                    setCompany('');
                    setPhone('');
                    setEmail('');
                    setAddress('');
                    setDescription('');
                    setFileName(null);
                    setConsent(false);
                  }}
                  className="mt-2 border border-[#DCE3E6] px-5 py-2.5 text-[13px] font-medium text-[#333333] transition-colors hover:border-[#006570] hover:text-[#006570]"
                >
                  {f.successReset}
                </button>
              </div>
            );
          })() : (
            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
              <input
                type="text"
                name="website_url"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                className="hidden"
                aria-hidden="true"
              />

              <div>
                <p className="text-[13px] font-medium text-[#333333]">{f.objectType}</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {c.objectTypes.map((type, idx) => {
                    const isSelected = selectedTypeIndex === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedTypeIndex(idx)}
                        className={`border px-3.5 py-2 text-[13px] font-medium transition-all duration-150 active:scale-[0.97] ${
                          isSelected
                            ? 'border-[#006570] bg-[#006570] text-[#FFFFFF]'
                            : 'border-[#DCE3E6] bg-[#FFFFFF] text-[#333333] hover:border-[#006570] hover:text-[#006570]'
                        }`}
                      >
                        {type}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[13px] font-medium text-[#333333]">{f.name}</span>
                  <input
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={c.placeholders.name}
                    className="border border-[#DCE3E6] bg-[#F0F4F5]/45 px-4 py-3 text-[16px] text-[#333333] placeholder-[#8A9498] transition-colors focus:border-[#006570] focus:bg-[#FFFFFF] focus:outline-none sm:text-[14px]"
                    required
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[13px] font-medium text-[#333333]">{f.company}</span>
                  <input
                    type="text"
                    autoComplete="organization"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder={c.placeholders.company}
                    className="border border-[#DCE3E6] bg-[#F0F4F5]/45 px-4 py-3 text-[16px] text-[#333333] placeholder-[#8A9498] transition-colors focus:border-[#006570] focus:bg-[#FFFFFF] focus:outline-none sm:text-[14px]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[13px] font-medium text-[#333333]">{f.phone}</span>
                  <input
                    type="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+7 (777) 094-20-82"
                    className="border border-[#DCE3E6] bg-[#F0F4F5]/45 px-4 py-3 font-mono text-[16px] text-[#333333] placeholder-[#8A9498] tabular-nums transition-colors focus:border-[#006570] focus:bg-[#FFFFFF] focus:outline-none sm:text-[14px]"
                    required
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[13px] font-medium text-[#333333]">{f.email}</span>
                  <input
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.kz"
                    className="border border-[#DCE3E6] bg-[#F0F4F5]/45 px-4 py-3 text-[16px] text-[#333333] placeholder-[#8A9498] transition-colors focus:border-[#006570] focus:bg-[#FFFFFF] focus:outline-none sm:text-[14px]"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-medium text-[#333333]">{f.address}</span>
                <input
                  type="text"
                  autoComplete="street-address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={c.placeholders.address}
                  className="border border-[#DCE3E6] bg-[#F0F4F5]/45 px-4 py-3 text-[16px] text-[#333333] placeholder-[#8A9498] transition-colors focus:border-[#006570] focus:bg-[#FFFFFF] focus:outline-none sm:text-[14px]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-medium text-[#333333]">{f.description}</span>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={c.placeholders.description}
                  className="resize-y border border-[#DCE3E6] bg-[#F0F4F5]/45 px-4 py-3 text-[16px] text-[#333333] placeholder-[#8A9498] transition-colors focus:border-[#006570] focus:bg-[#FFFFFF] focus:outline-none sm:text-[14px]"
                />
              </label>

              <div className="flex flex-col gap-1.5">
                <span className="text-[13px] font-medium text-[#333333]">{f.file}</span>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 border border-dashed border-[#006570]/45 bg-[#F0F4F5]/60 px-4 py-2.5 text-[13px] font-medium text-[#006570] transition-colors hover:bg-[#F0F4F5]">
                    <Paperclip className="h-4 w-4" aria-hidden="true" />
                    <span>{fileName ? c.replaceFile : c.chooseFile}</span>
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.dwg,.zip,.doc,.docx"
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                  </label>
                  {fileName ? (
                    <span className="inline-flex items-center gap-2 font-mono text-[12px] text-[#333333]">
                      <span>{fileName}</span>
                      <button
                        type="button"
                        onClick={() => setFileName(null)}
                        aria-label={c.removeFileAria}
                        className="text-[#5C6669] hover:text-[#333333]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  ) : (
                    <span className="text-[12px] text-[#5C6669]">{f.fileHint}</span>
                  )}
                </div>
              </div>

              <label className="flex items-start gap-3 pt-1">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[#006570]"
                  required
                />
                <span className="text-[13px] leading-[1.45] text-[#5C6669]">
                  {f.consent}
                </span>
              </label>

              {error && (
                <p
                  role="alert"
                  className="border border-[#C62828]/35 bg-[#C62828]/8 px-4 py-3 text-[13px] text-[#B71C1C]"
                >
                  {error}
                </p>
              )}

              <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
                <MagneticWrap className="w-full sm:w-auto">
                  <button
                    type="submit"
                    className="group inline-flex min-h-[48px] w-full items-center justify-center gap-2 bg-[#006570] px-7 py-4 text-[14px] font-medium text-[#FFFFFF] transition-colors hover:bg-[#00505A] active:scale-[0.98] sm:w-auto"
                  >
                    <span>{f.submit}</span>
                    <ArrowUpRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </button>
                </MagneticWrap>
                <span className="text-[12px] text-[#5C6669]">
                  {c.fastResponseHint}
                </span>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
