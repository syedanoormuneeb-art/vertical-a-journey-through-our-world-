import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'motion/react';
import { Box } from 'lucide-react';
import type { CoreLayer, CoreLayerId } from '../../data/coreData';
import { fbm3D, ridged3D } from '../../three/noise3d';
import { assetPath } from '../../utils/assetPath';

interface CoreLayerSectionProps {
  layer: CoreLayer;
  sectionRef: (el: HTMLElement | null) => void;
  onInspectCutaway: (layerId: CoreLayerId) => void;
  reducedMotion: boolean;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function mix(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function AnimatedDepthBadge({
  minKm,
  maxKm,
  accentColor,
  reducedMotion,
}: {
  minKm: number;
  maxKm: number;
  accentColor: string;
  reducedMotion: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const [val, setVal] = useState(minKm);

  useEffect(() => {
    if (!inView) return;
    if (reducedMotion) {
      setVal(maxKm);
      return;
    }
    const start = performance.now();
    const duration = 900;
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(minKm + (maxKm - minKm) * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, minKm, maxKm, reducedMotion]);

  return (
    <div ref={ref} className="inline-flex items-baseline gap-2.5">
      <span
        className="font-mono-tech text-3xl sm:text-4xl font-semibold tabular-nums"
        style={{ color: accentColor }}
      >
        {val.toLocaleString()}
      </span>
      <span className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[#E6F1FF]/65">
        km · {minKm.toLocaleString()}–{maxKm.toLocaleString()} km
      </span>
    </div>
  );
}

/**
 * Renders high-resolution procedural geological mineral / magma / dynamo textures on canvas
 * for deep interior layers that cannot be photographed in reality.
 */
function GeologicalSpecimenVisual({
  layer,
}: {
  layer: CoreLayer;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (layer.id === 'crust') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 440;
    const h = 280;
    canvas.width = w;
    canvas.height = h;
    const img = ctx.createImageData(w, h);

    for (let y = 0; y < h; y++) {
      const v = y / h;
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const idx = (y * w + x) * 4;

        let r = 30;
        let g = 20;
        let b = 15;

        if (layer.id === 'upper-mantle') {
          const plume = fbm3D(u * 4.5 + 1.3, v * 3.8 - 0.8, 2.2, 4);
          const vein = ridged3D(u * 8.5 + plume * 0.7, v * 7.2, 1.4, 3);
          const melt = clamp01(Math.pow(vein, 2.2) * 1.4);
          const base = clamp01(plume * 0.65 + 0.45);
          r = mix(42, 165, base) + melt * 110;
          g = mix(34, 74, base) + melt * 62;
          b = mix(18, 22, base) + melt * 12;
        } else if (layer.id === 'lower-mantle') {
          const cell = fbm3D(u * 5.0 - 1.1, v * 4.2 + 0.9, 3.1, 4);
          const strata = ridged3D(u * 5.6, v * 11.0, 2.5, 3);
          const plumeUp = Math.exp(-Math.pow((u - 0.56 + Math.sin(v * 6) * 0.06) * 5.5, 2)) * (0.4 + (1 - v) * 0.6);
          const t = clamp01(cell * 0.55 + 0.45 + strata * 0.25 + plumeUp * 0.55);
          r = mix(72, 244, t);
          g = mix(18, 92, t * t);
          b = mix(12, 26, t);
        } else if (layer.id === 'outer-core') {
          const flow = fbm3D(u * 4.8 + 2.1, v * 3.2, 1.9, 4);
          const eddy = ridged3D(u * 7.8 + flow * 1.4, v * 6.2 - flow * 1.1, 2.7, 3);
          const dynamo = clamp01(eddy * 0.82 + flow * 0.35 + 0.18);
          r = mix(132, 255, dynamo);
          g = mix(48, 210, dynamo);
          b = mix(6, 78, dynamo * dynamo);
        } else {
          // Inner Core incandescent crystalline iron core
          const dx = (u - 0.5) * 1.57;
          const dy = v - 0.5;
          const dist = Math.hypot(dx, dy);
          const crystal = ridged3D(u * 9.0, v * 15.0, 0.8, 3);
          const grain = fbm3D(u * 18.0, v * 18.0, 2.1, 2);
          const glow = clamp01(1 - dist * 1.55);
          const coreHeat = clamp01(glow * 1.1 + crystal * 0.28 + grain * 0.12);
          r = mix(34, 255, Math.pow(coreHeat, 0.55));
          g = mix(14, 248, Math.pow(coreHeat, 0.95));
          b = mix(6, 215, Math.pow(coreHeat, 1.85));
        }

        // Subtle atmospheric film vignette inside frame
        const vig = 1 - Math.pow(Math.hypot((u - 0.5) * 1.4, (v - 0.5) * 1.4), 2.3) * 0.42;
        img.data[idx] = Math.round(clamp01((r * vig) / 255) * 255);
        img.data[idx + 1] = Math.round(clamp01((g * vig) / 255) * 255);
        img.data[idx + 2] = Math.round(clamp01((b * vig) / 255) * 255);
        img.data[idx + 3] = 255;
      }
    }

    ctx.putImageData(img, 0, 0);
  }, [layer.id]);

  if (layer.id === 'crust') {
    return (
      <div className="group relative aspect-[16/10] w-full rounded-3xl overflow-hidden border border-white/12 shadow-[0_28px_80px_rgba(0,0,0,0.65)] bg-[#0B0807]">
        <img
          src={assetPath('assets/earth/earth_day.jpg')}
          alt="NASA Earth continental and oceanic crust surface"
          loading="lazy"
          className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(3, 7, 18, 0.08) 0%, rgba(28, 14, 8, 0.35) 60%, rgba(3, 7, 18, 0.85) 100%)',
          }}
        />
        <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between gap-4">
          <span
            className="font-mono-tech text-[11px] tracking-[0.2em] uppercase"
            style={{ color: layer.accentColor }}
          >
            {layer.indexLabel}
          </span>
          <span className="font-mono-tech text-[11px] tracking-[0.12em] text-[#E6F1FF]/85">
            {layer.visualCaption}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="group relative aspect-[16/10] w-full rounded-3xl overflow-hidden border border-white/12 shadow-[0_28px_80px_rgba(0,0,0,0.65)] bg-[#090505]">
      <canvas
        ref={canvasRef}
        aria-label={layer.visualCaption}
        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, transparent 48%, rgba(3, 7, 18, 0.82) 100%)',
        }}
      />
      <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between gap-4">
        <span
          className="font-mono-tech text-[11px] tracking-[0.2em] uppercase"
          style={{ color: layer.accentColor }}
        >
          {layer.indexLabel}
        </span>
        <span className="font-mono-tech text-[11px] tracking-[0.12em] text-[#E6F1FF]/85 text-right">
          {layer.visualCaption}
        </span>
      </div>
    </div>
  );
}

export function CoreLayerSection({
  layer,
  sectionRef,
  onInspectCutaway,
  reducedMotion,
}: CoreLayerSectionProps) {
  const isReversed =
    layer.id === 'upper-mantle' || layer.id === 'outer-core';

  return (
    <section
      id={layer.id}
      ref={sectionRef}
      aria-labelledby={`core-layer-${layer.id}`}
      className="relative py-20 sm:py-28 lg:py-32 border-t border-white/[0.08]"
    >
      <div className="mx-auto max-w-[1440px] pl-5 pr-16 sm:pl-8 sm:pr-20 md:pr-56 lg:pl-12 lg:pr-60">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* 80% Visual Column */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className={`lg:col-span-7 space-y-4 ${
              isReversed ? 'lg:order-1' : 'lg:order-2'
            }`}
          >
            <GeologicalSpecimenVisual layer={layer} />

            <div className="flex flex-wrap items-center justify-between gap-4 px-1">
              <div className="font-mono-tech text-[11px] tracking-[0.14em] text-[#E6F1FF]/65">
                {layer.composition}
              </div>

              <button
                type="button"
                onClick={() => onInspectCutaway(layer.id)}
                className="btn-interactive group inline-flex items-center gap-2 rounded-xl border border-white/15 bg-black/35 px-4 py-2 font-display text-xs font-semibold tracking-[0.14em] text-[#E6F1FF] hover:border-[#F59E0B] hover:text-[#FEF08A] cursor-pointer whitespace-nowrap"
              >
                <Box
                  className="w-3.5 h-3.5 transition-transform duration-200 group-hover:scale-110"
                  style={{ color: layer.accentColor }}
                />
                <span>Inspect in 3D Cutaway</span>
              </button>
            </div>
          </motion.div>

          {/* 20% Concise Text Column */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, x: isReversed ? 20 : -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className={`lg:col-span-5 space-y-6 ${
              isReversed ? 'lg:order-2' : 'lg:order-1'
            }`}
          >
            <div>
              <p
                className="font-mono-tech text-xs tracking-[0.22em] uppercase"
                style={{ color: layer.accentColor }}
              >
                {layer.indexLabel}
              </p>

              <h2
                id={`core-layer-${layer.id}`}
                className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-[0.06em] text-[#E6F1FF]"
              >
                {layer.name}
              </h2>

              <div className="mt-3">
                <AnimatedDepthBadge
                  minKm={layer.minKm}
                  maxKm={layer.maxKm}
                  accentColor={layer.accentColor}
                  reducedMotion={reducedMotion}
                />
              </div>

              <p className="mt-3 font-mono-tech text-[11px] tracking-[0.14em] text-[#E6F1FF]/62">
                {layer.thickness} · {layer.temperatureEst} · {layer.physicalState}
              </p>

              <p className="mt-4 font-display text-base sm:text-lg text-[#E6F1FF]/92 leading-snug">
                {layer.subtitle}
              </p>
            </div>

            <ul className="space-y-3 border-t border-white/10 pt-5">
              {layer.bullets.map((bullet) => (
                <li
                  key={bullet}
                  className="flex items-start gap-3 text-sm text-[#E6F1FF]/82 leading-relaxed"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{
                      backgroundColor: layer.accentColor,
                      boxShadow: `0 0 8px ${layer.accentColor}`,
                    }}
                  />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>

            {/* Layer Biological Presence / NO KNOWN LIFE Status */}
            <div
              className="rounded-2xl border p-4 sm:p-5"
              style={{
                borderColor: layer.lifeStatus.hasLife
                  ? `${layer.accentColor}45`
                  : 'rgba(248, 113, 113, 0.34)',
                backgroundColor: layer.lifeStatus.hasLife
                  ? 'rgba(255, 255, 255, 0.04)'
                  : 'rgba(15, 23, 42, 0.62)',
              }}
            >
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-sm shrink-0"
                  style={{
                    backgroundColor: layer.lifeStatus.hasLife
                      ? layer.accentColor
                      : '#F87171',
                    boxShadow: layer.lifeStatus.hasLife
                      ? `0 0 10px ${layer.accentColor}`
                      : '0 0 10px rgba(248, 113, 113, 0.85)',
                  }}
                />
                <span
                  className="font-mono-tech text-[11px] font-semibold tracking-[0.2em] uppercase"
                  style={{
                    color: layer.lifeStatus.hasLife
                      ? layer.accentColor
                      : '#FCA5A5',
                  }}
                >
                  {layer.lifeStatus.headline}
                </span>
              </div>
              <ul className="mt-2.5 space-y-1.5 text-xs text-[#E6F1FF]/78">
                {layer.lifeStatus.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <span className="text-[#E6F1FF]/45" aria-hidden="true">
                      —
                    </span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5">
              <div
                className="font-mono-tech text-[11px] tracking-[0.2em] uppercase"
                style={{ color: layer.accentColor }}
              >
                Did You Know?
              </div>
              <p className="mt-1.5 text-sm text-[#E6F1FF]/88 leading-relaxed">
                {layer.didYouKnow}
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
