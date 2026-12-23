import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

interface CursorTrailProps {
  reducedMotion: boolean;
}

interface TrailPoint {
  x: number;
  y: number;
}

const ROUTE_COLOR: Record<string, [number, number, number]> = {
  '/': [0, 229, 255],
  '/ocean': [0, 229, 255],
  '/sky': [167, 139, 250],
  '/core': [245, 158, 11],
};

export function CursorTrail({ reducedMotion }: CursorTrailProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { pathname } = useLocation();
  const routeRef = useRef(pathname);
  routeRef.current = pathname;

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;

    // Disable completely on touch / coarse-pointer devices
    const hasFinePointer = window.matchMedia?.('(pointer: fine)').matches;
    const canHover = window.matchMedia?.('(hover: hover)').matches;
    if (!hasFinePointer || !canHover) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    let active = false;
    let targetX = -100;
    let targetY = -100;
    let hoverMode: 'default' | 'interactive' | 'inspect' = 'default';
    let ringScale = 1;
    let ringAlpha = 0.26;

    const trail: TrailPoint[] = Array.from({ length: 7 }, () => ({
      x: -100,
      y: -100,
    }));

    const classifyTarget = (el: EventTarget | null) => {
      if (!(el instanceof Element)) return 'default';
      if (
        el.closest('[data-cursor="inspect"]') ||
        el.closest('canvas') ||
        el.closest('.cta-luminous')
      ) {
        return 'inspect';
      }
      if (
        el.closest('a, button, input, select, [role="button"], [role="tab"]')
      ) {
        return 'interactive';
      }
      return 'default';
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') {
        active = false;
        return;
      }
      if (!active) {
        for (let i = 0; i < trail.length; i++) {
          trail[i].x = e.clientX;
          trail[i].y = e.clientY;
        }
      }
      active = true;
      targetX = e.clientX;
      targetY = e.clientY;
      hoverMode = classifyTarget(e.target);
    };

    const onPointerLeave = () => {
      active = false;
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);

    let rafId = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      if (active) {
        trail[0].x += (targetX - trail[0].x) * 0.34;
        trail[0].y += (targetY - trail[0].y) * 0.34;
        for (let i = 1; i < trail.length; i++) {
          trail[i].x += (trail[i - 1].x - trail[i].x) * 0.42;
          trail[i].y += (trail[i - 1].y - trail[i].y) * 0.42;
        }

        const targetScale =
          hoverMode === 'inspect' ? 1.85 : hoverMode === 'interactive' ? 1.4 : 1.0;
        const targetAlpha =
          hoverMode === 'inspect' ? 0.68 : hoverMode === 'interactive' ? 0.5 : 0.24;
        ringScale += (targetScale - ringScale) * 0.16;
        ringAlpha += (targetAlpha - ringAlpha) * 0.16;

        const rgb = ROUTE_COLOR[routeRef.current] ?? ROUTE_COLOR['/'];

        // Subtle fading luminous trail tail
        for (let i = trail.length - 1; i >= 1; i--) {
          const p = trail[i];
          const progress = 1 - i / trail.length;
          const r = 2.2 * progress + (hoverMode === 'inspect' ? 0.8 : 0);
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${0.22 * progress})`;
          ctx.fill();
        }

        // Soft ambient glow halo around pointer (leaves native OS cursor completely visible)
        const head = trail[0];
        const radius = 14 * ringScale;
        const halo = ctx.createRadialGradient(
          head.x,
          head.y,
          1,
          head.x,
          head.y,
          radius
        );
        halo.addColorStop(
          0,
          `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${ringAlpha * 0.45})`
        );
        halo.addColorStop(1, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0)`);
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(head.x, head.y, radius, 0, Math.PI * 2);
        ctx.fill();

        // Crisp slender ring on interactive / inspectable 3D targets
        if (ringScale > 1.08) {
          ctx.beginPath();
          ctx.arc(head.x, head.y, radius * 0.82, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${ringAlpha * 0.85})`;
          ctx.lineWidth = hoverMode === 'inspect' ? 1.3 : 1.0;
          ctx.stroke();
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-50"
    />
  );
}
