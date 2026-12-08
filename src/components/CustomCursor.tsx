import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { ThemeMode } from '../hooks/useTheme';

const TRAIL_COUNT = 5;

interface CustomCursorProps {
  theme: ThemeMode;
}

export function CustomCursor({ theme }: CustomCursorProps) {
  const reducedMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  const visibleRef = useRef(false);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const followerRef = useRef<HTMLDivElement | null>(null);
  const trailRefs = useRef<(HTMLDivElement | null)[]>([]);

  const isGolden = theme === 'golden';
  const glowColor = isGolden ? 'rgba(240, 193, 75, 0.55)' : 'rgba(255, 255, 255, 0.55)';
  const strongGlow = isGolden ? 'rgba(240, 193, 75, 0.88)' : 'rgba(255, 255, 255, 0.85)';

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined' || !window.matchMedia) {
      document.documentElement.classList.remove('has-custom-cursor');
      setEnabled(false);
      return;
    }

    const pointerFine = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!pointerFine.matches) {
      document.documentElement.classList.remove('has-custom-cursor');
      setEnabled(false);
      return;
    }

    setEnabled(true);
    document.documentElement.classList.add('has-custom-cursor');

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let followerX = mouseX;
    let followerY = mouseY;
    const trailPoints = Array.from({ length: TRAIL_COUNT }, () => ({ x: mouseX, y: mouseY }));
    let hasMoved = false;
    let rafId = 0;

    const interactiveSelectors =
      'a, button, [role="button"], input, textarea, .carousel-slide, .carousel-dot, .hero-cycle-btn, #hero-quote';

    const updateVisibility = (next: boolean) => {
      if (visibleRef.current !== next) {
        visibleRef.current = next;
        setVisible(next);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (!hasMoved) {
        hasMoved = true;
        followerX = mouseX;
        followerY = mouseY;
        trailPoints.forEach((pt) => {
          pt.x = mouseX;
          pt.y = mouseY;
        });
      }
      updateVisibility(true);

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      }
    };

    const onPointerDown = () => setIsPressed(true);
    const onPointerUp = () => setIsPressed(false);
    const onPointerLeave = () => {
      updateVisibility(false);
      setIsPressed(false);
      setIsHovering(false);
    };
    const onPointerEnter = () => {
      if (hasMoved) updateVisibility(true);
    };

    const onMouseOver = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (target?.closest(interactiveSelectors)) {
        setIsHovering(true);
      }
    };

    const onMouseOut = (e: MouseEvent) => {
      const target = e.target as Element | null;
      const related = e.relatedTarget as Element | null;
      if (target?.closest(interactiveSelectors) && !related?.closest(interactiveSelectors)) {
        setIsHovering(false);
      }
    };

    const renderCursor = () => {
      const dx = mouseX - followerX;
      const dy = mouseY - followerY;
      followerX += dx * 0.42;
      followerY += dy * 0.42;

      const speed = Math.min(Math.hypot(dx, dy), 45);
      const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
      const stretchX = 1 + speed * 0.012;
      const stretchY = Math.max(0.76, 1 - speed * 0.006);

      if (followerRef.current) {
        followerRef.current.style.transform = `translate3d(${followerX}px, ${followerY}px, 0) translate(-50%, -50%) rotate(${angleDeg}deg) scale(${stretchX}, ${stretchY})`;
      }

      let prevX = mouseX;
      let prevY = mouseY;
      for (let i = 0; i < TRAIL_COUNT; i++) {
        const pt = trailPoints[i];
        const followRate = 0.56 - i * 0.07;
        pt.x += (prevX - pt.x) * followRate;
        pt.y += (prevY - pt.y) * followRate;
        prevX = pt.x;
        prevY = pt.y;

        const el = trailRefs.current[i];
        if (el) {
          const trailScale = Math.max(0.25, 1 - i * 0.16);
          el.style.transform = `translate3d(${pt.x}px, ${pt.y}px, 0) translate(-50%, -50%) scale(${trailScale})`;
          el.style.opacity = speed > 1.5 && visibleRef.current ? String(0.5 - i * 0.09) : '0';
        }
      }

      rafId = requestAnimationFrame(renderCursor);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    document.addEventListener('pointerenter', onPointerEnter);
    document.addEventListener('mouseover', onMouseOver);
    document.addEventListener('mouseout', onMouseOut);
    rafId = requestAnimationFrame(renderCursor);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('pointerenter', onPointerEnter);
      document.removeEventListener('mouseover', onMouseOver);
      document.removeEventListener('mouseout', onMouseOut);
      document.documentElement.classList.remove('has-custom-cursor');
    };
  }, [reducedMotion]);

  if (!enabled) return null;

  return (
    <>
      {/* Fast Theme-Adaptive Spark Trail */}
      {Array.from({ length: TRAIL_COUNT }).map((_, idx) => (
        <div
          key={idx}
          ref={(el) => {
            trailRefs.current[idx] = el;
          }}
          aria-hidden="true"
          className="hidden md:block fixed top-0 left-0 w-1.5 h-1.5 rounded-full bg-accent pointer-events-none z-[9998] opacity-0 transition-opacity duration-75"
          style={{
            boxShadow: `0 0 8px ${glowColor}`,
          }}
        />
      ))}

      {/* Fast Velocity-Stretching Circle Follower */}
      <div
        ref={followerRef}
        aria-hidden="true"
        className={`hidden md:block fixed top-0 left-0 rounded-full pointer-events-none z-[9999] ${
          isGolden ? '' : 'mix-blend-difference'
        } backdrop-blur-[1.5px] transition-[width,height,border-color,background,box-shadow,opacity] duration-150 ease-out ${
          visible ? 'opacity-100' : 'opacity-0'
        } ${
          isPressed
            ? 'w-[28px] h-[28px] border-2 border-accent bg-accent/20'
            : isHovering
              ? 'w-[60px] h-[60px] border border-accent bg-accent/15'
              : 'w-[34px] h-[34px] border border-accent/60 bg-accent/[0.04]'
        }`}
        style={{
          boxShadow: isPressed || isHovering ? `0 0 22px ${glowColor}` : undefined,
        }}
      />

      {/* Instant Center Dot */}
      <div
        ref={dotRef}
        aria-hidden="true"
        className={`hidden md:block fixed top-0 left-0 w-[6px] h-[6px] rounded-full bg-accent pointer-events-none z-[10000] transition-opacity duration-100 ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          boxShadow: `0 0 10px ${strongGlow}`,
        }}
      />
    </>
  );
}
