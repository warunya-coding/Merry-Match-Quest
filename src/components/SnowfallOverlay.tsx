import React, { useEffect, useRef } from 'react';

interface SnowfallOverlayProps {
  intensity?: 'normal' | 'celebration';
  fireworks?: boolean;
}

interface Flake {
  x: number;
  y: number;
  r: number;
  speedY: number;
  drift: number;
  phase: number;
  opacity: number;
  isBokeh: boolean;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

const PASTEL_FIREWORK_COLORS = [
  '#EFCB80',
  '#8DD5F5',
  '#F4BFD1',
  '#B8A6E8',
  '#A5DDD0',
  '#FFF6D6',
];

export const SnowfallOverlay: React.FC<SnowfallOverlayProps> = ({
  intensity = 'normal',
  fireworks = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const count = reducedMotion ? 16 : intensity === 'celebration' ? 75 : 50;
    const flakes: Flake[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: i % 8 === 0 ? 4 + Math.random() * 5 : 1.5 + Math.random() * 2.8,
      speedY: 16 + Math.random() * 34,
      drift: (Math.random() - 0.5) * 18,
      phase: Math.random() * Math.PI * 2,
      opacity: i % 8 === 0 ? 0.16 + Math.random() * 0.2 : 0.45 + Math.random() * 0.45,
      isBokeh: i % 8 === 0,
    }));

    const sparks: Spark[] = [];
    let nextBurst = 0.2;

    const spawnFirework = () => {
      const cx = width * (0.18 + Math.random() * 0.64);
      const cy = height * (0.14 + Math.random() * 0.36);
      const paletteA =
        PASTEL_FIREWORK_COLORS[Math.floor(Math.random() * PASTEL_FIREWORK_COLORS.length)];
      const paletteB =
        PASTEL_FIREWORK_COLORS[Math.floor(Math.random() * PASTEL_FIREWORK_COLORS.length)];
      const num = 28;
      for (let i = 0; i < num; i++) {
        const angle = (Math.PI * 2 * i) / num + Math.random() * 0.15;
        const speed = 55 + Math.random() * 130;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 0.9 + Math.random() * 0.6,
          color: i % 2 === 0 ? paletteA : paletteB,
          size: 2.2 + Math.random() * 2.4,
        });
      }
    };

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    if (reducedMotion) {
      ctx.clearRect(0, 0, width, height);
      flakes.forEach((f) => {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(248, 251, 255, ${f.opacity})`;
        ctx.fill();
      });
      return () => window.removeEventListener('resize', handleResize);
    }

    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (const f of flakes) {
        f.phase += dt * 1.1;
        f.y += f.speedY * dt;
        f.x += (f.drift + Math.sin(f.phase) * 14) * dt;

        if (f.y > height + 12) {
          f.y = -12;
          f.x = Math.random() * width;
        }
        if (f.x < -12) f.x = width + 12;
        if (f.x > width + 12) f.x = -12;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        if (f.isBokeh) {
          ctx.fillStyle = `rgba(239, 203, 128, ${f.opacity})`;
        } else {
          ctx.fillStyle = `rgba(248, 251, 255, ${f.opacity})`;
        }
        ctx.fill();
      }

      if (fireworks) {
        nextBurst -= dt;
        if (nextBurst <= 0) {
          spawnFirework();
          nextBurst = 0.85 + Math.random() * 0.75;
        }

        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i];
          s.life += dt;
          if (s.life >= s.maxLife) {
            sparks.splice(i, 1);
            continue;
          }
          s.vy += 90 * dt;
          s.vx *= 0.985;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          const alpha = 1 - s.life / s.maxLife;
          ctx.globalAlpha = alpha;
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [intensity, fireworks]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 h-full w-full"
    />
  );
};
