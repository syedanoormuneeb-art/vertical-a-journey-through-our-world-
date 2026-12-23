import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import type { OceanCreature, OceanZone } from '../../data/oceanData';
import { assetPath } from '../../utils/assetPath';

interface AnimatedDepthRangeProps {
  minDepth: number;
  maxDepth: number;
  accentColor: string;
  reducedMotion: boolean;
}

function AnimatedDepthCounter({
  minDepth,
  maxDepth,
  accentColor,
  reducedMotion,
}: AnimatedDepthRangeProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const [displayDepth, setDisplayDepth] = useState(minDepth);

  useEffect(() => {
    if (!inView) return;
    if (reducedMotion) {
      setDisplayDepth(maxDepth);
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const duration = 950;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayDepth(Math.round(minDepth + (maxDepth - minDepth) * eased));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, minDepth, maxDepth, reducedMotion]);

  return (
    <div ref={ref} className="inline-flex items-baseline gap-2.5">
      <span
        className="font-mono-tech text-3xl sm:text-4xl font-semibold tabular-nums"
        style={{ color: accentColor }}
      >
        {displayDepth.toLocaleString()}
      </span>
      <span className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[#E6F1FF]/55">
        m max · {minDepth.toLocaleString()}–{maxDepth.toLocaleString()} m
      </span>
    </div>
  );
}

interface OceanZoneSectionProps {
  zone: OceanZone;
  creatures: OceanCreature[];
  sectionRef: (el: HTMLElement | null) => void;
  onSelectCreature?: (creature: OceanCreature) => void;
  reducedMotion: boolean;
}

export function OceanZoneSection({
  zone,
  creatures,
  sectionRef,
  onSelectCreature,
  reducedMotion,
}: OceanZoneSectionProps) {
  const isReversed = zone.id === 'twilight' || zone.id === 'abyss';

  return (
    <section
      ref={sectionRef}
      id={`zone-${zone.id}`}
      aria-label={`${zone.name} (${zone.depthRange})`}
      className="relative py-20 sm:py-28 lg:py-36 overflow-hidden border-t border-white/[0.06]"
    >
      {/* Subtle Zone Ambient Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(circle at ${isReversed ? '28%' : '72%'} 45%, ${zone.accentColor}16 0%, transparent 62%)`,
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1440px] pl-5 pr-16 sm:pl-8 sm:pr-20 md:pr-56 lg:pl-12 lg:pr-60">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* 80% Visual Composition Column: Large Environmental Photo + Clickable Species Strip */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className={`lg:col-span-7 space-y-5 ${
              isReversed ? 'lg:order-1' : 'lg:order-2'
            }`}
          >
            <div className="group relative aspect-[16/10] w-full rounded-3xl overflow-hidden border border-white/10 shadow-[0_28px_80px_rgba(0,0,0,0.65)]">
              <img
                src={assetPath(zone.environmentImage)}
                alt={zone.environmentAlt}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(3,7,18,0.08) 0%, rgba(3,7,18,0.18) 55%, rgba(3,7,18,0.72) 100%)',
                }}
              />
              <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between gap-4">
                <span
                  className="font-mono-tech text-[11px] tracking-[0.2em] uppercase"
                  style={{ color: zone.accentColor }}
                >
                  {zone.indexLabel}
                </span>
                <span className="font-mono-tech text-[11px] tracking-[0.16em] text-[#E6F1FF]/80">
                  {zone.depthRange}
                </span>
              </div>
            </div>

            {/* Featured Species Photographic Strip */}
            {creatures.length > 0 && (
              <div
                className={`grid gap-4 ${
                  creatures.length === 1
                    ? 'grid-cols-1 sm:grid-cols-2'
                    : creatures.length === 2
                      ? 'grid-cols-1 sm:grid-cols-2'
                      : 'grid-cols-1 sm:grid-cols-3'
                }`}
              >
                {creatures.map((creature) => (
                  <button
                    key={creature.id}
                    type="button"
                    data-cursor="inspect"
                    onClick={() => onSelectCreature?.(creature)}
                    className="btn-interactive group relative flex items-center gap-4 rounded-2xl glass-surface p-3 text-left hover:border-white/25 cursor-pointer"
                  >
                    <div className="relative h-16 w-20 shrink-0 rounded-xl overflow-hidden bg-[#020612]">
                      <img
                        src={assetPath(creature.images[0])}
                        alt={creature.name}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-sm font-semibold text-[#E6F1FF] truncate group-hover:text-[#00E5FF] transition-colors">
                          {creature.name}
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-[#E6F1FF]/45 group-hover:text-[#00E5FF] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </div>
                      <div className="mt-0.5 font-mono-tech text-[11px] text-[#E6F1FF]/60 truncate">
                        {creature.depthRange}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* 20% Minimal Educational Content Column */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, x: isReversed ? 22 : -22 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className={`lg:col-span-5 space-y-6 ${
              isReversed ? 'lg:order-2' : 'lg:order-1'
            }`}
          >
            <div>
              <p
                className="font-mono-tech text-xs tracking-[0.22em] uppercase"
                style={{ color: zone.accentColor }}
              >
                {zone.indexLabel}
              </p>

              <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-[0.06em] text-[#E6F1FF]">
                {zone.name}
              </h2>

              <div className="mt-3">
                <AnimatedDepthCounter
                  minDepth={zone.minDepth}
                  maxDepth={zone.maxDepth}
                  accentColor={zone.accentColor}
                  reducedMotion={reducedMotion}
                />
              </div>

              <p className="mt-4 font-display text-base sm:text-lg text-[#E6F1FF]/90 leading-snug">
                {zone.subtitle}
              </p>
            </div>

            {/* Max 3 Concise Bullets */}
            <ul className="space-y-3 border-t border-white/10 pt-5">
              {zone.bullets.map((bullet) => (
                <li
                  key={bullet}
                  className="flex items-start gap-3 text-sm text-[#E6F1FF]/78 leading-relaxed"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{
                      backgroundColor: zone.accentColor,
                      boxShadow: `0 0 8px ${zone.accentColor}`,
                    }}
                  />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>

            {/* 1 Did You Know? Callout */}
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5">
              <div
                className="font-mono-tech text-[11px] tracking-[0.2em] uppercase"
                style={{ color: zone.accentColor }}
              >
                Did You Know?
              </div>
              <p className="mt-1.5 text-sm text-[#E6F1FF]/86 leading-relaxed">
                {zone.didYouKnow}
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
