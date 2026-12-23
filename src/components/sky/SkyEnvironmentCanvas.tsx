import { useEffect, useRef } from 'react';

interface SkyEnvironmentCanvasProps {
  altitudeRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  isMobile: boolean;
}

interface StarDot {
  x: number;
  y: number;
  r: number;
  phase: number;
}

interface CloudPuff {
  x: number;
  y: number;
  w: number;
  h: number;
  speed: number;
  opacity: number;
}

interface Meteor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpRgb(
  c1: [number, number, number],
  c2: [number, number, number],
  t: number
): string {
  return `rgb(${Math.round(lerp(c1[0], c2[0], t))}, ${Math.round(
    lerp(c1[1], c2[1], t)
  )}, ${Math.round(lerp(c1[2], c2[2], t))})`;
}

// Color stops keyed to altitude (0 km -> 100 km)
const SKY_STOPS: Array<{
  km: number;
  top: [number, number, number];
  mid: [number, number, number];
  bottom: [number, number, number];
}> = [
  // Daylight sky blue -> soft cloud horizon & pale gold warmth
  { km: 0, top: [22, 82, 152], mid: [44, 126, 198], bottom: [212, 188, 138] },
  // Upper troposphere: golden sunset glow fading into cobalt
  { km: 12, top: [14, 48, 108], mid: [29, 78, 148], bottom: [142, 104, 88] },
  // Stratosphere: deep atmospheric blue & subtle violet rim
  { km: 50, top: [6, 14, 42], mid: [12, 32, 82], bottom: [34, 46, 98] },
  // Mesosphere: darkening twilight space
  { km: 85, top: [3, 6, 18], mid: [5, 11, 30], bottom: [14, 20, 48] },
  // Thermosphere & Kármán line: black starfield + faint atmospheric limb
  { km: 100, top: [2, 4, 10], mid: [3, 7, 18], bottom: [6, 14, 34] },
];

function sampleSkyPalette(km: number) {
  const k = Math.max(0, Math.min(100, km));
  for (let i = 0; i < SKY_STOPS.length - 1; i++) {
    const a = SKY_STOPS[i];
    const b = SKY_STOPS[i + 1];
    if (k >= a.km && k <= b.km) {
      const t = (k - a.km) / (b.km - a.km);
      return {
        top: lerpRgb(a.top, b.top, t),
        mid: lerpRgb(a.mid, b.mid, t),
        bottom: lerpRgb(a.bottom, b.bottom, t),
      };
    }
  }
  const last = SKY_STOPS[SKY_STOPS.length - 1];
  return {
    top: `rgb(${last.top.join(',')})`,
    mid: `rgb(${last.mid.join(',')})`,
    bottom: `rgb(${last.bottom.join(',')})`,
  };
}

export function SkyEnvironmentCanvas({
  altitudeRef,
  reducedMotion,
  isMobile,
}: SkyEnvironmentCanvasProps) {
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

    const starCount = isMobile ? 75 : 165;
    const stars: StarDot[] = Array.from({ length: starCount }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.7 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
    }));

    const clouds: CloudPuff[] = Array.from(
      { length: isMobile ? 6 : 11 },
      (_, i) => ({
        x: Math.random() * width,
        y: height * (0.38 + (i % 5) * 0.11),
        w: 180 + (i % 4) * 90,
        h: 48 + (i % 3) * 20,
        speed: 8 + (i % 4) * 5,
        opacity: 0.08 + (i % 3) * 0.04,
      })
    );

    const motes = Array.from({ length: isMobile ? 28 : 56 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1 + (i % 3) * 0.7,
      vy: -(4 + (i % 4) * 2.5),
      phase: i * 0.8,
    }));

    const meteors: Meteor[] = [];
    let meteorCooldown = 1.2;

    let rafId = 0;
    let lastTime = performance.now();

    const draw = (now: number) => {
      const dt = Math.min((now - lastTime) * 0.001, 0.05);
      lastTime = now;
      const t = now * 0.001;
      const km = altitudeRef.current;

      const palette = sampleSkyPalette(km);
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, palette.top);
      grad.addColorStop(0.58, palette.mid);
      grad.addColorStop(1, palette.bottom);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Soft warm sunlight halo in lower layers (0 - 28 km)
      const sunStrength = Math.max(0, 1 - km / 28);
      if (sunStrength > 0.01) {
        const sunGrad = ctx.createRadialGradient(
          width * 0.78,
          height * 0.28,
          10,
          width * 0.78,
          height * 0.28,
          width * 0.45
        );
        sunGrad.addColorStop(0, `rgba(254, 240, 138, ${0.32 * sunStrength})`);
        sunGrad.addColorStop(0.45, `rgba(253, 224, 71, ${0.1 * sunStrength})`);
        sunGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = sunGrad;
        ctx.fillRect(0, 0, width, height);
      }

      // Drifting clouds in Troposphere & lower Stratosphere (0 - 20 km)
      const cloudFade = Math.max(0, 1 - km / 20);
      if (cloudFade > 0.02) {
        for (const c of clouds) {
          if (!reducedMotion) {
            c.x += c.speed * dt;
            if (c.x - c.w > width) c.x = -c.w;
          }
          const cGrad = ctx.createRadialGradient(
            c.x,
            c.y,
            c.h * 0.2,
            c.x,
            c.y,
            c.w * 0.65
          );
          cGrad.addColorStop(0, `rgba(248, 250, 252, ${c.opacity * cloudFade})`);
          cGrad.addColorStop(1, 'rgba(248, 250, 252, 0)');
          ctx.fillStyle = cGrad;
          ctx.beginPath();
          ctx.ellipse(c.x, c.y, c.w * 0.7, c.h, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Stars appearing smoothly from 28 km upward
      const starVis = Math.max(0, Math.min(1, (km - 26) / 48));
      if (starVis > 0.01) {
        for (const s of stars) {
          const twinkle = reducedMotion
            ? 0.8
            : 0.55 + 0.45 * Math.sin(t * 2.1 + s.phase);
          ctx.fillStyle = `rgba(230, 241, 255, ${0.85 * starVis * twinkle})`;
          ctx.beginPath();
          ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Shooting meteors in Mesosphere (46 - 88 km)
      if (!reducedMotion && km >= 45 && km <= 90) {
        meteorCooldown -= dt;
        if (meteorCooldown <= 0) {
          meteorCooldown = 0.8 + Math.random() * 1.4;
          meteors.push({
            x: width * (0.2 + Math.random() * 0.75),
            y: height * (0.05 + Math.random() * 0.35),
            vx: -(360 + Math.random() * 240),
            vy: 200 + Math.random() * 150,
            life: 0,
            maxLife: 0.55 + Math.random() * 0.35,
          });
        }
      }

      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.life += dt;
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        const p = m.life / m.maxLife;
        if (p >= 1) {
          meteors.splice(i, 1);
          continue;
        }
        const alpha = Math.sin(p * Math.PI) * 0.9;
        const tailX = m.x - m.vx * 0.14;
        const tailY = m.y - m.vy * 0.14;
        const mGrad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
        mGrad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
        mGrad.addColorStop(0.35, `rgba(125, 211, 252, ${alpha * 0.7})`);
        mGrad.addColorStop(1, 'rgba(124, 58, 237, 0)');
        ctx.strokeStyle = mGrad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();
      }

      // Undulating aurora ribbons in Thermosphere (76 - 100 km)
      const auroraVis = Math.max(0, Math.min(1, (km - 74) / 20));
      if (auroraVis > 0.02) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        for (let b = 0; b < 2; b++) {
          const yBase = height * (0.28 + b * 0.14);
          const aGrad = ctx.createLinearGradient(0, yBase - 80, 0, yBase + 90);
          if (b === 0) {
            aGrad.addColorStop(0, 'rgba(0, 229, 255, 0)');
            aGrad.addColorStop(0.5, `rgba(52, 211, 153, ${0.18 * auroraVis})`);
            aGrad.addColorStop(1, 'rgba(124, 58, 237, 0)');
          } else {
            aGrad.addColorStop(0, 'rgba(124, 58, 237, 0)');
            aGrad.addColorStop(0.5, `rgba(167, 139, 250, ${0.16 * auroraVis})`);
            aGrad.addColorStop(1, 'rgba(0, 229, 255, 0)');
          }
          ctx.fillStyle = aGrad;
          ctx.beginPath();
          ctx.moveTo(0, yBase + 90);
          for (let x = 0; x <= width; x += 60) {
            const wave = reducedMotion
              ? 0
              : Math.sin(x * 0.004 + t * (0.65 + b * 0.25) + b * 2) * 32;
            ctx.lineTo(x, yBase - 45 + wave);
          }
          ctx.lineTo(width, yBase + 90);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // Floating atmospheric dust particles
      for (const p of motes) {
        if (!reducedMotion) {
          p.y += p.vy * dt;
          if (p.y < -10) {
            p.y = height + 10;
            p.x = Math.random() * width;
          }
        }
        const a = 0.2 + 0.15 * Math.sin(t + p.phase);
        ctx.fillStyle =
          km < 40
            ? `rgba(254, 243, 199, ${a})`
            : `rgba(167, 139, 250, ${a})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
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
  }, [altitudeRef, reducedMotion, isMobile]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
    />
  );
}
