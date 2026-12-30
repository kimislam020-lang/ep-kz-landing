import React, { useEffect, useRef, useState } from 'react';
import { isFinePointer, prefersReducedMotion } from './gsapSetup';

/**
 * Contextual architectural precision cursor (desktop fine-pointer only).
 * Expands with crisp monochrome/teal micro-label when hovering `[data-cursor="..."]`.
 * Respects prefers-reduced-motion and never blocks clicks (pointer-events-none).
 */
export const CinematicCursor: React.FC = () => {
  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState<string>('');
  const [pressed, setPressed] = useState(false);
  const [interactive, setInteractive] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion() || !isFinePointer()) return;
    setEnabled(true);

    let targetX = -100;
    let targetY = -100;
    let curX = -100;
    let curY = -100;
    let rafId = 0;

    const tick = () => {
      curX += (targetX - curX) * 0.18;
      curY += (targetY - curY) * 0.18;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${curX}px, ${curY}px, 0)`;
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      setVisible(true);

      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>(
        '[data-cursor], a, button, input, textarea, label',
      );
      if (!el) {
        setLabel('');
        setInteractive(false);
        return;
      }
      const customLabel = el.getAttribute('data-cursor') ?? '';
      setLabel(customLabel);
      setInteractive(true);
    };

    const onLeave = () => setVisible(false);
    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  if (!enabled) return null;

  const hasLabel = label.length > 0;

  return (
    <>
      {/* Lagged outer architectural ring / pill */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[70] -translate-x-1/2 -translate-y-1/2 will-change-transform"
        style={{
          opacity: visible ? 1 : 0,
          transition: 'opacity 180ms ease-out',
        }}
      >
        <div
          className="flex items-center justify-center border transition-all duration-200 ease-out"
          style={{
            width: hasLabel ? 78 : interactive ? 38 : 26,
            height: hasLabel ? 30 : interactive ? 38 : 26,
            borderRadius: hasLabel ? 2 : 999,
            borderColor: hasLabel || interactive ? '#006570' : 'rgba(51,51,51,0.35)',
            backgroundColor: hasLabel
              ? 'rgba(0,101,112,0.92)'
              : interactive
                ? 'rgba(0,101,112,0.08)'
                : 'transparent',
            transform: pressed ? 'scale(0.86)' : 'scale(1)',
          }}
        >
          {hasLabel && (
            <span className="font-mono text-[9px] font-medium tracking-[0.12em] text-[#FFFFFF] uppercase">
              {label}
            </span>
          )}
        </div>
      </div>

      {/* Crisp instant center dot */}
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[71] -translate-x-1/2 -translate-y-1/2 will-change-transform"
        style={{
          opacity: visible && !hasLabel ? 1 : 0,
          transition: 'opacity 140ms ease-out',
        }}
      >
        <div className="h-1.5 w-1.5 rounded-full bg-[#006570]" />
      </div>
    </>
  );
};
