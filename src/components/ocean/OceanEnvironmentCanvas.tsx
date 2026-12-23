import { useEffect, useRef } from 'react';

interface OceanEnvironmentCanvasProps {
  depthRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  isMobile: boolean;
}

interface Particle {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  phase: number;
  kind: 'bubble' | 'snow' | 'bio';
  hue: 'cyan' | 'violet';
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpRgb(
  c1: [number, number, number],
  c2: [number, number, number],
  t: number
): string {
  const r = Math.round(lerp(c1[0], c2[0], t));
  const g = Math.round(lerp(c1[1], c2[1], t));
  const b = Math.round(lerp(c1[2], c2[2], t));
  return `rgb(${r}, ${g}, ${b})`;
}

// Smooth color stops keyed to depth (meters)
const DEPTH_STOPS: Array<{
  d: number;
  top: [number, number, number];
  bottom: [number, number, number];
}> = [
  { d: 0, top: [10, 82, 138], bottom: [6, 36, 72] },
  { d: 200, top: [8, 46, 94], bottom: [4, 20, 48] },
  { d: 1000, top: [5, 18, 46], bottom: [3, 9, 24] },
  { d: 4000, top: [3, 8, 22], bottom: [2, 4, 12] },
  { d: 6000, top: [2, 5, 14], bottom: [1, 2, 7] },
  { d: 10000, top: [1, 2, 7], bottom: [0, 1, 4] },
];

function sampleDepthPalette(depth: number): { top: string; bottom: string } {
  const d = Math.max(0, Math.min(10000, depth));
  for (let i = 0; i < DEPTH_STOPS.length - 1; i++) {
    const a = DEPTH_STOPS[i];
    const b = DEPTH_STOPS[i + 1];
    if (d >= a.d && d <= b.d) {
      const t = (d - a.d) / (b.d - a.d);
      return {
        top: lerpRgb(a.top, b.top, t),
        bottom: lerpRgb(a.bottom, b.bottom, t),
      };
    }
  }
  const last = DEPTH_STOPS[DEPTH_STOPS.length - 1];
  return {
    top: `rgb(${last.top.join(',')})`,
    bottom: `rgb(${last.bottom.join(',')})`,
  };
}

export function OceanEnvironmentCanvas({
  depthRef,
  reducedMotion,
  isMobile,
}: OceanEnvironmentCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const count = isMobile ? 48 : 96;
    const particles: Particle[] = Array.from({ length: count }, (_, i) => {
      const mod = i % 5;
      const kind: Particle['kind'] =
        mod === 0 ? 'bubble' : mod <= 2 ? 'bio' : 'snow';
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r:
          kind === 'bubble'
            ? 1.5 + Math.random() * 3.2
            : kind === 'bio'
              ? 1.2 + Math.random() * 2.4
              : 0.8 + Math.random() * 1.4,
        vy:
          kind === 'bubble'
            ? -(18 + Math.random() * 26)
            : 6 + Math.random() * 14,
        vx: (Math.random() - 0.5) * 8,
        phase: Math.random() * Math.PI * 2,
        kind,
        hue: i % 3 === 0 ? 'violet' : 'cyan',
      };
    });

    let rafId = 0;
    let lastTime = performance.now();

    const draw = (now: number) => {
      const dt = Math.min((now - lastTime) * 0.001, 0.05);
      lastTime = now;
      const t = now * 0.001;
      const depth = depthRef.current;

      const palette = sampleDepthPalette(depth);
      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, palette.top);
      bgGrad.addColorStop(1, palette.bottom);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Volumetric sunlight shafts fading smoothly from 0m to 750m
      const sunStrength = Math.max(0, 1 - depth / 750);
      if (sunStrength > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const rayCount = isMobile ? 4 : 7;
        for (let i = 0; i < rayCount; i++) {
          const sway = reducedMotion ? 0 : Math.sin(t * 0.35 + i * 1.1) * 42;
          const xTop = ((i + 0.4) / rayCount) * width + sway;
          const rayW = (width / rayCount) * (0.45 + (i % 3) * 0.14);
          const rayGrad = ctx.createLinearGradient(xTop, 0, xTop + 140, height * 0.85);
          const alpha = (0.075 + (i % 2) * 0.03) * sunStrength;
          rayGrad.addColorStop(0, `rgba(125, 211, 252, ${alpha})`);
          rayGrad.addColorStop(0.55, `rgba(0, 229, 255, ${alpha * 0.45})`);
          rayGrad.addColorStop(1, 'rgba(0, 229, 255, 0)');

          ctx.fillStyle = rayGrad;
          ctx.beginPath();
          ctx.moveTo(xTop - rayW * 0.4, 0);
          ctx.lineTo(xTop + rayW * 0.4, 0);
          ctx.lineTo(xTop + rayW * 1.15 + 160, height * 0.9);
          ctx.lineTo(xTop - rayW * 0.2 + 120, height * 0.9);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // Particles: bubbles near surface, marine snow & bioluminescence below
      const bubbleFade = Math.max(0, 1 - depth / 600);
      const bioBoost = Math.min(1, Math.max(0.18, depth / 1600));

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!reducedMotion) {
          p.y += p.vy * dt;
          p.x += (p.vx + Math.sin(t * 0.9 + p.phase) * 6) * dt;
          if (p.y < -16) {
            p.y = height + 16;
            p.x = Math.random() * width;
          } else if (p.y > height + 16) {
            p.y = -16;
            p.x = Math.random() * width;
          }
          if (p.x < -16) p.x = width + 16;
          if (p.x > width + 16) p.x = -16;
        }

        if (p.kind === 'bubble') {
          if (bubbleFade <= 0.02) continue;
          ctx.strokeStyle = `rgba(186, 230, 253, ${0.42 * bubbleFade})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.stroke();
        } else if (p.kind === 'bio') {
          const pulse = reducedMotion
            ? 0.5
            : 0.45 + 0.55 * Math.sin(t * 1.8 + p.phase);
          const alpha = 0.55 * bioBoost * pulse;
          ctx.fillStyle =
            p.hue === 'cyan'
              ? `rgba(0, 229, 255, ${alpha})`
              : `rgba(168, 85, 247, ${alpha})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(226, 241, 255, ${0.14 + 0.1 * (1 - sunStrength)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [depthRef, reducedMotion, isMobile]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
    />
  );
}
