import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { ThemeMode } from '../hooks/useTheme';

interface AutoDot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseVx: number;
  baseVy: number;
  radius: number;
  baseRadius: number;
  alpha: number;
  phase: number;
}

interface GridDot {
  ox: number;
  oy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseRadius: number;
}

interface RippleWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

interface AmbientBackgroundProps {
  theme: ThemeMode;
}

export function AmbientBackground({ theme }: AmbientBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = useReducedMotion();
  const themeRef = useRef<ThemeMode>(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reducedMotion) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let animationFrameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let isPaused = document.hidden;
    let time = 0;

    const pointer = {
      x: width * 0.5,
      y: height * 0.4,
      targetX: width * 0.5,
      targetY: height * 0.4,
      prevX: width * 0.5,
      prevY: height * 0.4,
      vx: 0,
      vy: 0,
      speed: 0,
      active: false,
      radius: 220,
    };

    let autoDots: AutoDot[] = [];
    let gridDots: GridDot[] = [];
    const ripples: RippleWave[] = [];

    const buildField = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Layer 1: Smooth drifting constellation dots
      const autoCount = Math.min(90, Math.max(38, Math.floor((width * height) / 15000)));
      autoDots = Array.from({ length: autoCount }, (_, i) => {
        const baseVx = (Math.random() - 0.5) * 0.55 || 0.22;
        const baseVy = (Math.random() - 0.5) * 0.55 || -0.22;
        const baseRadius = Math.random() * 1.45 + 0.85;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: baseVx,
          vy: baseVy,
          baseVx,
          baseVy,
          radius: baseRadius,
          baseRadius,
          alpha: 0.2 + (i % 4) * 0.08,
          phase: Math.random() * Math.PI * 2,
        };
      });

      // Layer 2: Interactive cursor-reactive matrix
      const spacing = width < 768 ? 54 : 44;
      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;
      const offsetX = (width - (cols - 1) * spacing) / 2;
      const offsetY = (height - (rows - 1) * spacing) / 2;

      gridDots = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const ox = offsetX + c * spacing;
          const oy = offsetY + r * spacing;
          gridDots.push({
            ox,
            oy,
            x: ox,
            y: oy,
            vx: 0,
            vy: 0,
            baseRadius: width < 768 ? 0.9 : 1.0,
          });
        }
      }
    };

    buildField();

    const onResize = () => buildField();

    const onPointerMove = (e: PointerEvent) => {
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
      pointer.active = true;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
      pointer.active = true;
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 10,
        maxRadius: 340,
        alpha: 0.72,
      });
    };

    const onVisibilityChange = () => {
      isPaused = document.hidden;
      if (!isPaused) {
        animationFrameId = requestAnimationFrame(animate);
      }
    };

    const animate = () => {
      if (isPaused) return;
      time += 0.016;

      const isGolden = themeRef.current === 'golden';
      const dotRgb = isGolden ? '240, 193, 75' : '255, 255, 255';
      const secondaryRgb = isGolden ? '253, 248, 234' : '255, 255, 255';
      const bgFadeRgba = isGolden ? 'rgba(6, 6, 7, 0)' : 'rgba(12, 13, 14, 0)';

      pointer.prevX = pointer.x;
      pointer.prevY = pointer.y;
      pointer.x += (pointer.targetX - pointer.x) * 0.42;
      pointer.y += (pointer.targetY - pointer.y) * 0.42;
      pointer.vx = pointer.x - pointer.prevX;
      pointer.vy = pointer.y - pointer.prevY;
      pointer.speed = Math.min(Math.hypot(pointer.vx, pointer.vy), 45);

      ctx.clearRect(0, 0, width, height);

      if (pointer.active) {
        const glow = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 340);
        glow.addColorStop(0, `rgba(${dotRgb}, ${isGolden ? '0.12' : '0.085'})`);
        glow.addColorStop(0.45, `rgba(${dotRgb}, 0.038)`);
        glow.addColorStop(1, bgFadeRgba);
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        const rip = ripples[i];
        rip.radius += 10.5;
        rip.alpha *= 0.94;
        if (rip.radius >= rip.maxRadius || rip.alpha < 0.02) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${dotRgb}, ${(rip.alpha * 0.35).toFixed(3)})`;
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }

      const spring = 0.085;
      const damping = 0.84;
      for (let i = 0; i < gridDots.length; i++) {
        const dot = gridDots[i];
        let energy = 0;

        const autoTargetX = dot.ox + Math.sin(time + dot.oy * 0.014) * 3.2;
        const autoTargetY = dot.oy + Math.cos(time + dot.ox * 0.014) * 3.2;

        if (pointer.active) {
          const dx = dot.x - pointer.x;
          const dy = dot.y - pointer.y;
          const dist = Math.hypot(dx, dy);

          if (dist < pointer.radius && dist > 0.001) {
            const norm = 1 - dist / pointer.radius;
            energy = norm;
            const push = norm * norm * (2.8 + pointer.speed * 0.12);
            dot.vx += (dx / dist) * push + pointer.vx * norm * 0.065;
            dot.vy += (dy / dist) * push + pointer.vy * norm * 0.065;

            if (dist < 115) {
              const lineAlpha = (1 - dist / 115) * 0.2;
              ctx.beginPath();
              ctx.moveTo(dot.x, dot.y);
              ctx.lineTo(pointer.x, pointer.y);
              ctx.strokeStyle = `rgba(${dotRgb}, ${lineAlpha.toFixed(3)})`;
              ctx.lineWidth = 0.6;
              ctx.stroke();
            }
          }
        }

        for (let r = 0; r < ripples.length; r++) {
          const rip = ripples[r];
          const rdx = dot.x - rip.x;
          const rdy = dot.y - rip.y;
          const rdist = Math.hypot(rdx, rdy);
          const band = Math.abs(rdist - rip.radius);
          if (band < 36 && rdist > 1) {
            const waveForce = (1 - band / 36) * rip.alpha * 3.0;
            dot.vx += (rdx / rdist) * waveForce;
            dot.vy += (rdy / rdist) * waveForce;
            energy = Math.max(energy, (1 - band / 36) * rip.alpha);
          }
        }

        dot.vx += (autoTargetX - dot.x) * spring;
        dot.vy += (autoTargetY - dot.y) * spring;
        dot.vx *= damping;
        dot.vy *= damping;
        dot.x += dot.vx;
        dot.y += dot.vy;

        const disp = Math.hypot(dot.x - dot.ox, dot.y - dot.oy);
        const visualEnergy = Math.min(1, Math.max(energy, disp / 26));
        const radius = dot.baseRadius + visualEnergy * 2.1;
        const alpha = 0.12 + visualEnergy * 0.62;

        ctx.beginPath();
        ctx.arc(dot.x, dot.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${visualEnergy > 0.32 ? dotRgb : secondaryRgb}, ${alpha.toFixed(3)})`;
        ctx.fill();
      }

      for (let i = 0; i < autoDots.length; i++) {
        const p1 = autoDots[i];

        p1.vx += (p1.baseVx + Math.sin(time * 0.75 + p1.phase) * 0.1 - p1.vx) * 0.04;
        p1.vy += (p1.baseVy + Math.cos(time * 0.75 + p1.phase) * 0.1 - p1.vy) * 0.04;

        if (pointer.active) {
          const dx = p1.x - pointer.x;
          const dy = p1.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 185 && dist > 1) {
            const norm = 1 - dist / 185;
            p1.vx += (dx / dist) * norm * 0.8 + pointer.vx * norm * 0.045;
            p1.vy += (dy / dist) * norm * 0.8 + pointer.vy * norm * 0.045;
            p1.radius = p1.baseRadius + norm * 1.9;
          } else {
            p1.radius += (p1.baseRadius - p1.radius) * 0.1;
          }
        }

        p1.x += p1.vx;
        p1.y += p1.vy;

        if (p1.x < -10) p1.x = width + 10;
        else if (p1.x > width + 10) p1.x = -10;
        if (p1.y < -10) p1.y = height + 10;
        else if (p1.y > height + 10) p1.y = -10;

        ctx.beginPath();
        ctx.arc(p1.x, p1.y, p1.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${dotRgb}, ${p1.alpha})`;
        ctx.fill();

        for (let j = i + 1; j < autoDots.length; j++) {
          const p2 = autoDots[j];
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 115) {
            const lineAlpha = (1 - dist / 115) * 0.15;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(${dotRgb}, ${lineAlpha.toFixed(3)})`;
            ctx.lineWidth = 0.55;
            ctx.stroke();
          }
        }
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);

    if (!isPaused) {
      animationFrameId = requestAnimationFrame(animate);
    }

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [reducedMotion]);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
      <div className="fixed inset-0 bg-canvas-ink transition-colors duration-500" />
      <div
        className="fixed top-[-18vw] left-[-12vw] w-[60vw] h-[60vw] rounded-full blur-[160px] pointer-events-none transition-colors duration-500"
        style={{
          backgroundColor:
            theme === 'golden' ? 'rgba(240, 193, 75, 0.085)' : 'rgba(255, 255, 255, 0.03)',
        }}
      />
      <div
        className="fixed bottom-[-18vw] right-[-10vw] w-[52vw] h-[52vw] rounded-full blur-[160px] pointer-events-none transition-colors duration-500"
        style={{
          backgroundColor:
            theme === 'golden' ? 'rgba(180, 130, 30, 0.075)' : 'rgba(255, 255, 255, 0.025)',
        }}
      />

      <canvas ref={canvasRef} className="fixed inset-0 w-full h-full pointer-events-none opacity-95" />
      <div className="fixed inset-0 noir-grain z-30" />
    </div>
  );
}
