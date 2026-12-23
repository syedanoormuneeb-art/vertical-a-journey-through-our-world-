import { useEffect, useRef, type MutableRefObject } from 'react';

interface CoreEnvironmentCanvasProps {
  depthRef: MutableRefObject<number>;
  reducedMotion: boolean;
  isMobile: boolean;
}

interface PaletteStop {
  depth: number;
  top: [number, number, number];
  bottom: [number, number, number];
  glow: [number, number, number];
  accent: [number, number, number];
}

// Smooth transition: Rocky Dark Brown -> Burnt Orange -> Molten Red -> Outer Core Gold -> White-Hot Inner Core
const PALETTE_STOPS: PaletteStop[] = [
  {
    depth: 0,
    top: [14, 10, 9],
    bottom: [26, 17, 13],
    glow: [180, 95, 35],
    accent: [217, 119, 6],
  },
  {
    depth: 70,
    top: [28, 16, 11],
    bottom: [44, 21, 13],
    glow: [234, 88, 12],
    accent: [234, 88, 12],
  },
  {
    depth: 660,
    top: [42, 16, 10],
    bottom: [64, 20, 11],
    glow: [220, 56, 22],
    accent: [239, 68, 68],
  },
  {
    depth: 2890,
    top: [54, 18, 9],
    bottom: [88, 32, 8],
    glow: [245, 132, 18],
    accent: [245, 158, 11],
  },
  {
    depth: 5150,
    top: [44, 22, 7],
    bottom: [96, 52, 10],
    glow: [253, 210, 75],
    accent: [254, 240, 138],
  },
  {
    depth: 6371,
    top: [28, 18, 8],
    bottom: [78, 48, 12],
    glow: [255, 246, 185],
    accent: [255, 248, 214],
  },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function samplePalette(depthKm: number) {
  const d = Math.max(0, Math.min(6371, depthKm));
  for (let i = 0; i < PALETTE_STOPS.length - 1; i++) {
    const a = PALETTE_STOPS[i];
    const b = PALETTE_STOPS[i + 1];
    if (d >= a.depth && d <= b.depth) {
      const span = Math.max(1, b.depth - a.depth);
      const t = (d - a.depth) / span;
      return {
        top: [
          Math.round(lerp(a.top[0], b.top[0], t)),
          Math.round(lerp(a.top[1], b.top[1], t)),
          Math.round(lerp(a.top[2], b.top[2], t)),
        ],
        bottom: [
          Math.round(lerp(a.bottom[0], b.bottom[0], t)),
          Math.round(lerp(a.bottom[1], b.bottom[1], t)),
          Math.round(lerp(a.bottom[2], b.bottom[2], t)),
        ],
        glow: [
          Math.round(lerp(a.glow[0], b.glow[0], t)),
          Math.round(lerp(a.glow[1], b.glow[1], t)),
          Math.round(lerp(a.glow[2], b.glow[2], t)),
        ],
        accent: [
          Math.round(lerp(a.accent[0], b.accent[0], t)),
          Math.round(lerp(a.accent[1], b.accent[1], t)),
          Math.round(lerp(a.accent[2], b.accent[2], t)),
        ],
      };
    }
  }
  const last = PALETTE_STOPS[PALETTE_STOPS.length - 1];
  return {
    top: last.top,
    bottom: last.bottom,
    glow: last.glow,
    accent: last.accent,
  };
}

interface EmberParticle {
  x: number;
  y: number;
  radius: number;
  vy: number;
  vxPhase: number;
  alpha: number;
  heat: number;
}

interface FracturePath {
  pts: Array<{ x: number; y: number }>;
  minDepth: number;
  phase: number;
}

export function CoreEnvironmentCanvas({
  depthRef,
  reducedMotion,
  isMobile,
}: CoreEnvironmentCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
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
    window.addEventListener('resize', resize);

    // Rising magma / ember motes
    const emberCount = isMobile ? 36 : 78;
    const embers: EmberParticle[] = Array.from({ length: emberCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 0.9 + Math.random() * 2.2,
      vy: 14 + Math.random() * 28,
      vxPhase: Math.random() * Math.PI * 2,
      alpha: 0.25 + Math.random() * 0.6,
      heat: Math.random(),
    }));

    // Subtle procedural tectonic crack lines seeded across viewport
    const crackCount = isMobile ? 5 : 9;
    const fractures: FracturePath[] = Array.from({ length: crackCount }, (_, idx) => {
      const startX = ((idx + 0.35) / crackCount) * width + (Math.random() - 0.5) * 90;
      const startY = Math.random() * height;
      const segs = 6;
      const pts: Array<{ x: number; y: number }> = [{ x: startX, y: startY }];
      let cx = startX;
      let cy = startY;
      for (let s = 0; s < segs; s++) {
        cx += (Math.random() - 0.5) * 95;
        cy += (Math.random() - 0.35) * 78;
        pts.push({ x: cx, y: cy });
      }
      return {
        pts,
        minDepth: Math.random() * 2600,
        phase: Math.random() * Math.PI * 2,
      };
    });

    let rafId = 0;
    let lastTime = performance.now();

    const drawFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const t = now * 0.001;
      const depth = depthRef.current;
      const norm = Math.max(0, Math.min(1, depth / 6371));
      const pal = samplePalette(depth);

      // 1. Deep geological gradient base
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, `rgb(${pal.top[0]}, ${pal.top[1]}, ${pal.top[2]})`);
      grad.addColorStop(1, `rgb(${pal.bottom[0]}, ${pal.bottom[1]}, ${pal.bottom[2]})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // 2. Moving ambient light plumes (convective thermal currents)
      const lightX1 = width * (0.28 + Math.sin(t * 0.17) * 0.14);
      const lightY1 = height * (0.35 + Math.cos(t * 0.13) * 0.12);
      const rad1 = Math.max(width, height) * (0.48 + norm * 0.18);
      const plume1 = ctx.createRadialGradient(lightX1, lightY1, 0, lightX1, lightY1, rad1);
      plume1.addColorStop(
        0,
        `rgba(${pal.glow[0]}, ${pal.glow[1]}, ${pal.glow[2]}, ${0.14 + norm * 0.18})`
      );
      plume1.addColorStop(1, 'rgba(3, 7, 18, 0)');
      ctx.fillStyle = plume1;
      ctx.fillRect(0, 0, width, height);

      // Secondary deeper golden/white-hot core pulse rising from bottom as depth nears 6,371 km
      const corePulse = 0.85 + Math.sin(t * 1.6) * 0.15;
      const coreStrength = Math.pow(Math.max(0, (depth - 2200) / 4171), 1.35) * corePulse;
      if (coreStrength > 0.01) {
        const coreGrad = ctx.createRadialGradient(
          width * 0.5,
          height * 0.92,
          0,
          width * 0.5,
          height * 0.92,
          Math.max(width, height) * 0.72
        );
        coreGrad.addColorStop(
          0,
          `rgba(255, 248, 205, ${coreStrength * 0.34})`
        );
        coreGrad.addColorStop(
          0.4,
          `rgba(${pal.accent[0]}, ${pal.accent[1]}, ${pal.accent[2]}, ${coreStrength * 0.2})`
        );
        coreGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = coreGrad;
        ctx.fillRect(0, 0, width, height);
      }

      // 3. Glowing geological cracks / fissures (strongest in crust & mantle, softening in liquid core)
      const crackVisibility =
        depth < 3400
          ? 0.18 + 0.25 * Math.sin(Math.min(1, depth / 1800) * Math.PI * 0.5)
          : Math.max(0.05, 0.25 * (1 - (depth - 3400) / 3000));

      for (let i = 0; i < fractures.length; i++) {
        const f = fractures[i];
        const flicker = reducedMotion ? 0.85 : 0.65 + Math.sin(t * 1.3 + f.phase) * 0.35;
        const alpha = crackVisibility * flicker;
        if (alpha <= 0.02) continue;

        ctx.save();
        ctx.beginPath();
        f.pts.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.strokeStyle = `rgba(${pal.glow[0]}, ${pal.glow[1]}, ${pal.glow[2]}, ${alpha * 0.55})`;
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();

        ctx.strokeStyle = `rgba(255, 224, 150, ${alpha * 0.45})`;
        ctx.lineWidth = 1.0;
        ctx.stroke();
        ctx.restore();
      }

      // 4. Subtle heat-haze thermal shimmer ribbons
      if (!reducedMotion && depth > 120) {
        const hazeIntensity = Math.min(0.11, 0.03 + norm * 0.08);
        ctx.save();
        for (let b = 0; b < 4; b++) {
          const yBase = ((b + 0.5) / 4) * height + Math.sin(t * 0.6 + b * 1.7) * 28;
          const hazeGrad = ctx.createLinearGradient(0, yBase - 45, 0, yBase + 45);
          hazeGrad.addColorStop(0, 'rgba(255, 180, 90, 0)');
          hazeGrad.addColorStop(
            0.5,
            `rgba(${pal.accent[0]}, ${pal.accent[1]}, ${pal.accent[2]}, ${hazeIntensity})`
          );
          hazeGrad.addColorStop(1, 'rgba(255, 180, 90, 0)');
          ctx.fillStyle = hazeGrad;
          ctx.fillRect(0, yBase - 45, width, 90);
        }
        ctx.restore();
      }

      // 5. Rising magma / crystalline ember particles
      for (let i = 0; i < embers.length; i++) {
        const p = embers[i];
        if (!reducedMotion) {
          p.y -= p.vy * (0.55 + norm * 0.8) * dt;
          p.x += Math.sin(t * 1.1 + p.vxPhase) * 9 * dt;
          if (p.y < -16) {
            p.y = height + 16;
            p.x = Math.random() * width;
          }
          if (p.x < -16) p.x = width + 16;
          if (p.x > width + 16) p.x = -16;
        }

        const rCol = Math.round(lerp(pal.glow[0], 255, p.heat));
        const gCol = Math.round(lerp(pal.glow[1], 244, p.heat * norm));
        const bCol = Math.round(lerp(pal.glow[2], 185, p.heat * norm));
        const alpha = p.alpha * (0.4 + norm * 0.55);

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${alpha})`;
        ctx.fill();
      }

      // Subtle dark outer vignette to frame readable typography
      const vignette = ctx.createRadialGradient(
        width * 0.5,
        height * 0.5,
        Math.min(width, height) * 0.35,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.85
      );
      vignette.addColorStop(0, 'rgba(3, 7, 18, 0)');
      vignette.addColorStop(1, 'rgba(3, 7, 18, 0.58)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);

      if (!reducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [depthRef, reducedMotion, isMobile]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none"
    />
  );
}
