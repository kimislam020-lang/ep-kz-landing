import React, { useCallback, useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';

import { PROJECTS_I18N } from '../data/i18n';
import { SiteLang } from '../data/siteContent';

interface BlueprintCompareSliderProps {
  lang?: SiteLang;
  src: string;
  alt: string;
  code: string;
  stage?: string;
  aspectClassName?: string;
}

/**
 * Interactive X-Ray Blueprint ↔ Final Render Split Slider:
 * - Left layer: high-contrast architectural CAD blueprint with SVG axis grid,
 *   structural bubbles (A / B / C / D), and engineering ticks.
 * - Right layer: full-color photorealistic render.
 * - Supports mouse drag, touch drag, click-to-jump, and keyboard arrows.
 */
export const BlueprintCompareSlider: React.FC<BlueprintCompareSliderProps> = ({
  lang = 'RU',
  src,
  alt,
  code,
  stage = 'АР / КМ / КЖ',
  aspectClassName = 'aspect-[16/10]',
}) => {
  const v = PROJECTS_I18N[lang].viewer;
  const [split, setSplit] = useState(50);
  const [dragging, setDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const updateFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplit(Math.max(4, Math.min(96, pct)));
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    updateFromClientX(e.clientX);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    updateFromClientX(e.clientX);
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDragging(false);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setSplit((v) => Math.max(4, v - 5));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setSplit((v) => Math.min(96, v + 5));
    }
  };

  return (
    <div
      ref={containerRef}
      role="slider"
      tabIndex={0}
      aria-label={`${v.compareAriaPrefix} ${alt}`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(split)}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onKeyDown={onKeyDown}
      className={`relative w-full touch-none overflow-hidden bg-[#E6ECEE] select-none focus-visible:outline-2 focus-visible:outline-[#006570] ${aspectClassName} cursor-ew-resize`}
    >
      {/* Base Layer (Right Side): Full-Color Final Photorealistic Render */}
      <img
        src={src}
        alt={alt}
        draggable={false}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Clipped Left Layer: Architectural CAD Blueprint X-Ray */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{
          clipPath: `inset(0% ${100 - split}% 0% 0%)`,
        }}
      >
        <img
          src={src}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="h-full w-full object-cover object-center"
          style={{
            filter:
              'grayscale(100%) contrast(1.42) brightness(1.08) invert(6%) sepia(38%) hue-rotate(142deg) saturate(140%)',
          }}
        />

        {/* Teal Drafting Paper Wash */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(135deg, rgba(0,101,112,0.22) 0%, rgba(240,244,245,0.24) 100%)',
          }}
        />

        {/* Crisp SVG Structural Grid & Axis Bubbles */}
        <svg
          viewBox="0 0 800 500"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <g stroke="rgba(255,255,255,0.45)" strokeWidth="0.9">
            {[100, 200, 300, 400, 500, 600, 700].map((x) => (
              <line key={`v-${x}`} x1={x} y1="0" x2={x} y2="500" strokeDasharray="6 6" />
            ))}
            {[100, 200, 300, 400].map((y) => (
              <line key={`h-${y}`} x1="0" y1={y} x2="800" y2={y} strokeDasharray="6 6" />
            ))}
          </g>
          {/* Structural axis bubbles */}
          <g fontFamily="JetBrains Mono, monospace" fontSize="11" textAnchor="middle">
            {[
              { x: 100, label: 'A' },
              { x: 300, label: 'B' },
              { x: 500, label: 'C' },
              { x: 700, label: 'D' },
            ].map((axis) => (
              <g key={axis.label}>
                <circle
                  cx={axis.x}
                  cy="26"
                  r="12"
                  fill="rgba(0,101,112,0.88)"
                  stroke="#FFFFFF"
                  strokeWidth="1.2"
                />
                <text x={axis.x} y="30" fill="#FFFFFF">
                  {axis.label}
                </text>
              </g>
            ))}
          </g>
        </svg>
      </div>

      {/* Top Corner Labels */}
      <div className="pointer-events-none absolute top-3 left-3 z-10 border border-[#006570]/60 bg-[#006570]/92 px-2.5 py-1 font-mono text-[10px] font-medium tracking-[0.08em] text-[#FFFFFF] uppercase">
        {v.cadLabel} · {code}
      </div>
      <div className="pointer-events-none absolute top-3 right-3 z-10 border border-[#DCE3E6] bg-[#FFFFFF]/92 px-2.5 py-1 font-mono text-[10px] font-medium tracking-[0.08em] text-[#333333] uppercase">
        {v.renderLabel} · {stage}
      </div>

      {/* Vertical Split Divider Line & Handle */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 z-20 w-[2px] -translate-x-1/2 bg-[#FFFFFF] shadow-[0_0_12px_rgba(0,101,112,0.65)]"
        style={{ left: `${split}%` }}
      >
        <div className="absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center border-2 border-[#FFFFFF] bg-[#006570] text-[#FFFFFF] shadow-lg">
          <MoveHorizontal className="h-4 w-4" />
        </div>
      </div>

      {/* Bottom Readout */}
      <div className="pointer-events-none absolute bottom-3 left-1/2 z-20 -translate-x-1/2 border border-[#DCE3E6] bg-[#FFFFFF]/90 px-3 py-1 font-mono text-[10px] font-medium text-[#333333] tabular-nums backdrop-blur-xs">
        {Math.round(split)}% {v.cadLabel} / {Math.round(100 - split)}% {v.renderLabel}
      </div>
    </div>
  );
};
