import {useEffect, useRef, useState} from 'react';

const TRAIL_COUNT = 5;

export function GoldCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const trailRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) {
      return;
    }

    setEnabled(true);
    document.body.classList.add('gold-cursor-enabled');

    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    const trail = Array.from({length: TRAIL_COUNT}, () => ({x: -100, y: -100}));
    let hovered = false;
    let pressed = false;
    let visible = false;
    let rafId = 0;

    const isInteractive = (el: EventTarget | null) => {
      if (!(el instanceof Element)) return false;
      return Boolean(
        el.closest('a, button, [role="button"], input, select, textarea, summary'),
      );
    };

    const handleMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      visible = true;
      hovered = isInteractive(e.target);
    };

    const handleLeave = () => {
      visible = false;
    };

    const handleDown = () => {
      pressed = true;
    };

    const handleUp = () => {
      pressed = false;
    };

    const tick = () => {
      ringX += (targetX - ringX) * 0.16;
      ringY += (targetY - ringY) * 0.16;

      // Update gentle golden trail chain
      for (let i = 0; i < TRAIL_COUNT; i++) {
        const leader = i === 0 ? {x: targetX, y: targetY} : trail[i - 1];
        trail[i].x += (leader.x - trail[i].x) * 0.28;
        trail[i].y += (leader.y - trail[i].y) * 0.28;
        const node = trailRefs.current[i];
        if (node) {
          const factor = 1 - i / (TRAIL_COUNT + 1);
          node.style.opacity = visible ? String(factor * 0.42) : '0';
          node.style.transform = `translate3d(${trail[i].x}px, ${trail[i].y}px, 0) translate(-50%, -50%) scale(${factor})`;
        }
      }

      if (dotRef.current) {
        const dotScale = pressed ? 0.72 : hovered ? 1.5 : 1;
        dotRef.current.style.opacity = visible ? '1' : '0';
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%) scale(${dotScale})`;
      }

      if (ringRef.current) {
        const ringScale = pressed ? 0.82 : hovered ? 1.68 : 1;
        ringRef.current.style.opacity = visible ? (hovered ? '0.95' : '0.62') : '0';
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${ringScale})`;
        ringRef.current.style.borderColor = hovered
          ? 'rgba(242, 201, 76, 0.95)'
          : 'rgba(212, 175, 55, 0.56)';
        ringRef.current.style.boxShadow = hovered
          ? '0 0 26px rgba(242, 201, 76, 0.38)'
          : '0 0 14px rgba(212, 175, 55, 0.16)';
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', handleMove, {passive: true});
    document.addEventListener('mouseleave', handleLeave);
    window.addEventListener('mousedown', handleDown, {passive: true});
    window.addEventListener('mouseup', handleUp, {passive: true});
    rafId = window.requestAnimationFrame(tick);

    return () => {
      document.body.classList.remove('gold-cursor-enabled');
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
      aria-hidden="true"
    >
      {Array.from({length: TRAIL_COUNT}).map((_, i) => (
        <div
          key={i}
          ref={(el) => {
            trailRefs.current[i] = el;
          }}
          className="fixed top-0 left-0 h-2 w-2 rounded-full bg-[#D4AF37] blur-[0.8px] will-change-transform"
          style={{opacity: 0}}
        />
      ))}
      <div
        ref={ringRef}
        className="fixed top-0 left-0 h-8 w-8 rounded-full border border-[#D4AF37]/60 bg-[#D4AF37]/[0.05] transition-[opacity,border-color,box-shadow] duration-200 will-change-transform"
        style={{opacity: 0}}
      />
      <div
        ref={dotRef}
        className="fixed top-0 left-0 h-1.5 w-1.5 rounded-full bg-[#F2C94C] shadow-[0_0_12px_rgba(242,201,76,0.95)] transition-opacity duration-150 will-change-transform"
        style={{opacity: 0}}
      />
    </div>
  );
}
