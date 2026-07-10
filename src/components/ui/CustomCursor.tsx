import React, { useEffect, useRef, useState } from 'react';
import { useAppTheme } from '../../context/AppThemeContext';

export const CustomCursor: React.FC = () => {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isClicked, setIsClicked] = useState(false);

  const { palette } = useAppTheme();
  const color = palette.brand500;       // e.g. "#22c55e"
  const colorLight = palette.brand400;  // e.g. "#4ade80"

  // Update cursor element styles whenever theme changes
  useEffect(() => {
    if (!isVisible) return;
    if (dotRef.current) {
      dotRef.current.style.backgroundColor = color;
      dotRef.current.style.boxShadow = `0 0 8px ${color}`;
    }
    if (ringRef.current) {
      ringRef.current.style.borderColor = `${color}66`; // 40% opacity
    }
  }, [color, colorLight, isVisible]);

  useEffect(() => {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (!isFinePointer) return;

    document.documentElement.classList.add('custom-cursor-active');
    setIsVisible(true);

    const mousePos = { x: 0, y: 0 };
    const ringPos  = { x: 0, y: 0 };

    const handleMouseMove = (e: MouseEvent) => {
      mousePos.x = e.clientX;
      mousePos.y = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mousePos.x}px, ${mousePos.y}px, 0) translate(-50%, -50%)`;
      }
    };

    const handleMouseDown = () => setIsClicked(true);
    const handleMouseUp   = () => setIsClicked(false);

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const interactive =
        target.tagName === 'A' ||
        target.tagName === 'BUTTON' ||
        target.tagName === 'INPUT' ||
        target.tagName === 'SELECT' ||
        target.tagName === 'TEXTAREA' ||
        !!target.closest('a') ||
        !!target.closest('button') ||
        !!target.closest('[role="button"]') ||
        target.classList.contains('cursor-pointer');
      setIsHovered(interactive);
    };

    const handleLeave  = () => {
      if (dotRef.current) dotRef.current.style.opacity = '0';
      if (ringRef.current) ringRef.current.style.opacity = '0';
    };
    const handleEnter  = () => {
      if (dotRef.current) dotRef.current.style.opacity = '1';
      if (ringRef.current) ringRef.current.style.opacity = '1';
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup',   handleMouseUp);
    window.addEventListener('mouseover', handleMouseOver);
    document.addEventListener('mouseleave', handleLeave);
    document.addEventListener('mouseenter', handleEnter);

    // ── Fix: restore native cursor inside notify-bolt / any modal overlay ──
    // notify-bolt appends its overlay to document.body; we watch for it and
    // force cursor:auto so the user's OS cursor reappears inside the popup.
    const fixModalCursor = (node: Element) => {
      (node as HTMLElement).style.cursor = 'auto';
      node.querySelectorAll<HTMLElement>('*').forEach((el) => {
        el.style.cursor = 'auto';
      });
    };
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((m) => {
        m.addedNodes.forEach((n) => {
          if (n.nodeType === 1) {
            const el = n as Element;
            // notify-bolt adds elements with class like 'nb-overlay' or 'notify-bolt'
            if (
              el.classList?.contains('nb-overlay') ||
              el.classList?.contains('nb-container') ||
              el.id?.startsWith('nb-') ||
              (el as HTMLElement).style?.zIndex > '9000'
            ) {
              fixModalCursor(el);
            }
            // Broader: any newly added element with very high z-index (modal)
            el.querySelectorAll<HTMLElement>('[class*="nb-"], [id*="nb-"]').forEach(fixModalCursor);
          }
        });
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });

    let animationFrameId: number;
    const updateRing = () => {
      const ease = 0.15;
      ringPos.x += (mousePos.x - ringPos.x) * ease;
      ringPos.y += (mousePos.y - ringPos.y) * ease;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%)`;
      }
      animationFrameId = requestAnimationFrame(updateRing);
    };
    updateRing();

    return () => {
      document.documentElement.classList.remove('custom-cursor-active');
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup',   handleMouseUp);
      window.removeEventListener('mouseover', handleMouseOver);
      document.removeEventListener('mouseleave', handleLeave);
      document.removeEventListener('mouseenter', handleEnter);
      observer.disconnect();
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  if (!isVisible) return null;

  return (
    <>
      {/* Inner Dot — color driven by inline style (theme-aware) */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 w-2.5 h-2.5 rounded-full pointer-events-none z-[99999] transition-[opacity,background-color,box-shadow] duration-300"
        style={{
          transform: 'translate3d(-100px, -100px, 0)',
          backgroundColor: color,
          boxShadow: `0 0 8px ${color}`,
        }}
      />

      {/* Outer Ring — border and glow react to theme and hover state */}
      <div
        ref={ringRef}
        className="fixed top-0 left-0 rounded-full pointer-events-none z-[99998] transition-[width,height,background-color,border-color,box-shadow] duration-200 ease-out"
        style={{
          transform: 'translate3d(-100px, -100px, 0) translate(-50%, -50%)',
          width:  isHovered ? '3rem' : '1.75rem',
          height: isHovered ? '3rem' : '1.75rem',
          scale: isClicked ? '0.75' : isHovered ? '1.1' : '1',
          backgroundColor: isHovered ? `${color}1a` : 'transparent',
          border: `1px solid ${isHovered ? colorLight : color}66`,
          boxShadow: isHovered ? `0 0 15px ${color}66` : 'none',
        }}
      />
    </>
  );
};

export default CustomCursor;
