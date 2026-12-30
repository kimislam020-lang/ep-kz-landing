import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { SiteLang } from '../data/siteContent';
import { EP_COLORS, EP_LOGO_VIEWBOX, EP_PATHS } from './EpLogo';

export type IntroVariant = 'cad' | 'axes';

interface CadIntroProps {
  lang?: SiteLang;
  active: boolean;
  variant: IntroVariant;
  onComplete: () => void;
}

const SKIP_LABELS: Record<SiteLang, { skip: string; aria: string }> = {
  RU: { skip: 'Пропустить', aria: 'Анимация логотипа EP.KZ' },
  KZ: { skip: 'Өткізіп жіберу', aria: 'EP.KZ логотип анимациясы' },
  EN: { skip: 'Skip', aria: 'EP.KZ logo animation' },
};

type Phase = 'guides' | 'draw' | 'fill' | 'dock' | 'done';

/**
 * Light-theme Architectural CAD Self-Drawing Intro for EP.KZ
 * Matches TZ visual system: #FFFFFF / #F0F4F5 drafting sheet, #006570 teal & #333333 graphite.
 * Smoothly flies & scales pixel-accurately onto `[data-logo-target]` in top-left header.
 */
export const CadIntro: React.FC<CadIntroProps> = ({
  lang = 'RU',
  active,
  variant,
  onComplete,
}) => {
  const [phase, setPhase] = useState<Phase>('guides');
  const [pathLengths, setPathLengths] = useState({
    e: 1200,
    p: 1300,
    k: 420,
    z: 420,
  });
  const [dockStyle, setDockStyle] = useState<React.CSSProperties>({});

  const logoWrapRef = useRef<HTMLDivElement | null>(null);
  const eRef = useRef<SVGPathElement | null>(null);
  const pRef = useRef<SVGPathElement | null>(null);
  const kRef = useRef<SVGPathElement | null>(null);
  const zRef = useRef<SVGPathElement | null>(null);
  const finishedRef = useRef(false);

  useLayoutEffect(() => {
    if (!active) return;
    setPathLengths({
      e: Math.ceil(eRef.current?.getTotalLength() ?? 1200),
      p: Math.ceil(pRef.current?.getTotalLength() ?? 1300),
      k: Math.ceil(kRef.current?.getTotalLength() ?? 420),
      z: Math.ceil(zRef.current?.getTotalLength() ?? 420),
    });
  }, [active, variant]);

  useEffect(() => {
    if (!active) return;
    finishedRef.current = false;

    const prefersReduced =
      typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-reduced-motion') === 'true';

    const finish = () => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      setPhase('done');
      onComplete();
    };

    if (prefersReduced) {
      setPhase('fill');
      const t = window.setTimeout(finish, 240);
      return () => window.clearTimeout(t);
    }

    setPhase('guides');
    setDockStyle({});

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const tDraw = window.setTimeout(
      () => setPhase('draw'),
      variant === 'cad' ? 360 : 300,
    );
    const tFill = window.setTimeout(
      () => setPhase('fill'),
      variant === 'cad' ? 1440 : 1380,
    );
    const tDock = window.setTimeout(() => {
      const el = logoWrapRef.current;
      const target = document.querySelector<HTMLElement>('[data-logo-target]');
      if (el && target) {
        const fromRect = el.getBoundingClientRect();
        const toRect = target.getBoundingClientRect();
        if (fromRect.width > 0 && toRect.width > 0) {
          const scale = toRect.width / fromRect.width;
          const dx =
            toRect.left + toRect.width / 2 - (fromRect.left + fromRect.width / 2);
          const dy =
            toRect.top + toRect.height / 2 - (fromRect.top + fromRect.height / 2);
          setDockStyle({
            transform: `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`,
            transition: 'transform 760ms cubic-bezier(0.16, 1, 0.3, 1)',
          });
        }
      }
      setPhase('dock');
    }, variant === 'cad' ? 2080 : 2140);

    const tEnd = window.setTimeout(() => {
      document.body.style.overflow = prevOverflow;
      finish();
    }, variant === 'cad' ? 2880 : 2940);

    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        document.body.style.overflow = prevOverflow;
        finish();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(tDraw);
      window.clearTimeout(tFill);
      window.clearTimeout(tDock);
      window.clearTimeout(tEnd);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [active, variant, onComplete]);

  if (!active || phase === 'done') return null;

  const palette = EP_COLORS.light;
  const isGuidesOrLater = phase === 'guides' || phase === 'draw' || phase === 'fill';
  const isDrawing = phase === 'draw' || phase === 'fill' || phase === 'dock';
  const isFilled = phase === 'fill' || phase === 'dock';
  const isDocking = phase === 'dock';

  const handleSkip = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    document.body.style.overflow = '';
    setPhase('done');
    onComplete();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label={SKIP_LABELS[lang].aria}
    >
      {/* Light silver/white architectural CAD drafting sheet */}
      <div
        className="cad-grid-light absolute inset-0 bg-[#FFFFFF]"
        style={{
          opacity: isDocking ? 0 : 1,
          transition: 'opacity 680ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 60% at 50% 50%, rgba(240,244,245,0.2) 0%, rgba(240,244,245,0.86) 100%)',
          }}
        />
      </div>

      {/* Variant 2: Corner engineering brackets & scale */}
      {variant === 'axes' && (
        <div
          className="pointer-events-none absolute inset-4 sm:inset-8 md:inset-12"
          style={{
            opacity: isDocking ? 0 : 1,
            transition: 'opacity 420ms ease-out',
          }}
        >
          <span
            className="absolute top-0 left-0 h-8 w-8 border-t border-l border-[#006570]/60"
            style={{
              transform: phase === 'guides' ? 'translate(-12px,-12px)' : 'translate(0,0)',
              transition: 'transform 520ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          />
          <span
            className="absolute top-0 right-0 h-8 w-8 border-t border-r border-[#006570]/60"
            style={{
              transform: phase === 'guides' ? 'translate(12px,-12px)' : 'translate(0,0)',
              transition: 'transform 520ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          />
          <span
            className="absolute bottom-0 left-0 h-8 w-8 border-b border-l border-[#006570]/60"
            style={{
              transform: phase === 'guides' ? 'translate(-12px,12px)' : 'translate(0,0)',
              transition: 'transform 520ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          />
          <span
            className="absolute right-0 bottom-0 h-8 w-8 border-r border-b border-[#006570]/60"
            style={{
              transform: phase === 'guides' ? 'translate(12px,12px)' : 'translate(0,0)',
              transition: 'transform 520ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          />

          <div className="absolute top-3 left-4 font-mono text-[11px] tracking-[0.14em] text-[#5C6669] uppercase tabular-nums">
            <span className="text-[#006570]">M 1:100</span>
            <span className="mx-2 text-[#333333]/25">/</span>
            <span>42.3417° N · 69.5901° E</span>
          </div>

          <div
            className="absolute top-1/2 right-0 left-0 h-px bg-[#006570]/16"
            style={{
              transform: phase === 'guides' ? 'scaleX(0.25)' : 'scaleX(1)',
              transition: 'transform 700ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          />
          <div
            className="absolute top-0 bottom-0 left-[38%] w-px bg-[#006570]/12"
            style={{
              transform: phase === 'guides' ? 'scaleY(0.2)' : 'scaleY(1)',
              transition: 'transform 700ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          />
        </div>
      )}

      {/* Top-right Skip button */}
      <button
        type="button"
        onClick={handleSkip}
        className="fixed top-5 right-5 z-60 border border-[#DCE3E6] bg-[#FFFFFF]/90 px-3.5 py-1.5 font-mono text-[11px] tracking-[0.12em] text-[#333333] uppercase backdrop-blur-sm transition-colors hover:border-[#006570] hover:text-[#006570] sm:top-6 sm:right-8"
        style={{
          opacity: isDocking ? 0 : 1,
          pointerEvents: isDocking ? 'none' : 'auto',
          transition: 'opacity 240ms ease-out',
        }}
      >
        {SKIP_LABELS[lang].skip}
      </button>

      {/* Center Logo Stage */}
      <div
        ref={logoWrapRef}
        className="relative z-50 w-[min(76vw,440px)] origin-center will-change-transform"
        style={dockStyle}
      >
        <svg
          viewBox={EP_LOGO_VIEWBOX}
          className="block h-auto w-full overflow-visible"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* CAD Construction Guides Layer */}
          <g
            style={{
              opacity: isGuidesOrLater && !isFilled ? 1 : isFilled && !isDocking ? 0.18 : 0,
              transition: 'opacity 500ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <line
              x1="-120"
              y1="0"
              x2="820"
              y2="0"
              stroke="rgba(0,101,112,0.28)"
              strokeWidth="1"
              strokeDasharray="6 6"
            />
            <line
              x1="-120"
              y1="107.5"
              x2="820"
              y2="107.5"
              stroke="rgba(0,101,112,0.2)"
              strokeWidth="1"
              strokeDasharray="10 5 2 5"
            />
            <line
              x1="-120"
              y1="220"
              x2="820"
              y2="220"
              stroke="rgba(51,51,51,0.2)"
              strokeWidth="1"
              strokeDasharray="6 6"
            />
            <line
              x1="107.5"
              y1="-70"
              x2="107.5"
              y2="375"
              stroke="rgba(0,101,112,0.2)"
              strokeWidth="1"
              strokeDasharray="10 5 2 5"
            />
            <line
              x1="341"
              y1="-70"
              x2="341"
              y2="375"
              stroke="rgba(0,101,112,0.2)"
              strokeWidth="1"
              strokeDasharray="10 5 2 5"
            />

            {variant === 'cad' && (
              <>
                <circle
                  cx="107.5"
                  cy="107.5"
                  r="107.5"
                  stroke="rgba(0,101,112,0.38)"
                  strokeWidth="1.2"
                />
                <circle
                  cx="341"
                  cy="175"
                  r="100"
                  stroke="rgba(0,101,112,0.38)"
                  strokeWidth="1.2"
                  strokeDasharray="6 4"
                />
                <line
                  x1="36"
                  y1="163"
                  x2="178"
                  y2="21"
                  stroke="rgba(51,51,51,0.28)"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                <path
                  d="M 97 107.5 L 118 107.5 M 107.5 97 L 107.5 118"
                  stroke="#006570"
                  strokeWidth="1.5"
                />
                <path
                  d="M 330.5 175 L 351.5 175 M 341 164.5 L 341 185.5"
                  stroke="#006570"
                  strokeWidth="1.5"
                />
                <line
                  x1="-38"
                  y1="0"
                  x2="-38"
                  y2="215"
                  stroke="rgba(51,51,51,0.32)"
                  strokeWidth="1"
                />
                <path
                  d="M -45 7 L -31 -7 M -45 222 L -31 208"
                  stroke="#333333"
                  strokeWidth="1.3"
                />
                <text
                  x="-54"
                  y="112"
                  fill="#5C6669"
                  fontSize="14"
                  fontFamily="JetBrains Mono, monospace"
                  textAnchor="middle"
                  transform="rotate(-90 -54 112)"
                >
                  R107.5
                </text>
              </>
            )}
          </g>

          {/* Animated Stroke Layer */}
          <g
            style={{
              opacity: isDocking ? 0 : isFilled ? 0.2 : 1,
              transition: 'opacity 420ms ease-out',
            }}
          >
            <path
              ref={eRef}
              d={EP_PATHS.eBracket}
              stroke={palette.teal}
              strokeWidth="2.4"
              strokeLinejoin="miter"
              strokeDasharray={pathLengths.e}
              strokeDashoffset={isDrawing ? 0 : pathLengths.e}
              style={{
                transition: 'stroke-dashoffset 880ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            />
            <path
              ref={pRef}
              d={EP_PATHS.pLoop}
              stroke={palette.teal}
              strokeWidth="2.4"
              strokeLinejoin="miter"
              strokeDasharray={pathLengths.p}
              strokeDashoffset={isDrawing ? 0 : pathLengths.p}
              style={{
                transition: 'stroke-dashoffset 920ms cubic-bezier(0.16, 1, 0.3, 1) 140ms',
              }}
            />
            <circle
              cx={EP_PATHS.dot.cx}
              cy={EP_PATHS.dot.cy}
              r={EP_PATHS.dot.r}
              stroke={palette.kz}
              strokeWidth="2.2"
              strokeDasharray="100"
              strokeDashoffset={isDrawing ? 0 : 100}
              style={{
                transition: 'stroke-dashoffset 450ms cubic-bezier(0.16, 1, 0.3, 1) 480ms',
              }}
            />
            <path
              ref={kRef}
              d={EP_PATHS.kGlyph}
              stroke={palette.kz}
              strokeWidth="2.2"
              strokeDasharray={pathLengths.k}
              strokeDashoffset={isDrawing ? 0 : pathLengths.k}
              style={{
                transition: 'stroke-dashoffset 680ms cubic-bezier(0.16, 1, 0.3, 1) 460ms',
              }}
            />
            <path
              ref={zRef}
              d={EP_PATHS.zGlyph}
              stroke={palette.kz}
              strokeWidth="2.2"
              strokeDasharray={pathLengths.z}
              strokeDashoffset={isDrawing ? 0 : pathLengths.z}
              style={{
                transition: 'stroke-dashoffset 680ms cubic-bezier(0.16, 1, 0.3, 1) 560ms',
              }}
            />
          </g>

          {/* Solid Vector Fill Layer (matches header EpLogo light exactly) */}
          <g
            style={{
              opacity: isFilled ? 1 : 0,
              clipPath:
                variant === 'axes'
                  ? isFilled
                    ? 'inset(0% 0% 0% 0%)'
                    : 'inset(0% 100% 0% 0%)'
                  : undefined,
              transition:
                variant === 'axes'
                  ? 'opacity 360ms ease-out, clip-path 620ms cubic-bezier(0.16, 1, 0.3, 1)'
                  : 'opacity 520ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <path d={EP_PATHS.eBracket} fill={palette.tealSolid} />
            <path d={EP_PATHS.pLoop} fill={palette.tealSolid} />
            <circle
              cx={EP_PATHS.dot.cx}
              cy={EP_PATHS.dot.cy}
              r={EP_PATHS.dot.r}
              fill={palette.kz}
            />
            <path d={EP_PATHS.kGlyph} fill={palette.kz} />
            <path d={EP_PATHS.zGlyph} fill={palette.kz} />
          </g>
        </svg>
      </div>

      {/* Subtle progress axis */}
      <div
        className="pointer-events-none fixed right-0 bottom-8 left-0 flex flex-col items-center gap-2 text-center"
        style={{
          opacity: isDocking ? 0 : isDrawing ? 1 : 0,
          transform: isDocking ? 'translateY(8px)' : 'translateY(0)',
          transition: 'opacity 300ms ease-out, transform 300ms ease-out',
        }}
      >
        <div className="h-px w-36 overflow-hidden bg-[#DCE3E6]">
          <div
            className="h-full bg-[#006570]"
            style={{
              width: isFilled ? '100%' : isDrawing ? '65%' : '15%',
              transition: 'width 520ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          />
        </div>
      </div>
    </div>
  );
};
