import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import type { SkyLayer, SkyObject } from '../../data/skyData';
import type { BirdSpecies } from '../../data/birdsData';
import { assetPath } from '../../utils/assetPath';

function AnimatedAltitudeCounter({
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
    let rafId = 0;
    const start = performance.now();
    const duration = 950;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setVal(Math.round(minKm + (maxKm - minKm) * eased));
      if (t < 1) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, minKm, maxKm, reducedMotion]);

  return (
    <div ref={ref} className="inline-flex items-baseline gap-2.5">
      <span
        className="font-mono-tech text-3xl sm:text-4xl font-semibold tabular-nums"
        style={{ color: accentColor }}
      >
        {val}
      </span>
      <span className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[#E6F1FF]/65">
        km · {minKm}–{maxKm} km
      </span>
    </div>
  );
}

interface SkyLayerSectionProps {
  layer: SkyLayer;
  objects: SkyObject[];
  creatures: BirdSpecies[];
  selectedCreatureId?: string | null;
  sectionRef: (el: HTMLElement | null) => void;
  onSelectObject: (obj: SkyObject) => void;
  onSelectCreature: (creature: BirdSpecies) => void;
  reducedMotion: boolean;
}

export function SkyLayerSection({
  layer,
  objects,
  creatures,
  selectedCreatureId,
  sectionRef,
  onSelectObject,
  onSelectCreature,
  reducedMotion,
}: SkyLayerSectionProps) {
  const isReversed =
    layer.id === 'stratosphere' || layer.id === 'thermosphere';

  const statusColor =
    layer.lifeStatus.status === 'abundant'
      ? '#34D399'
      : layer.lifeStatus.status === 'transitional'
        ? '#00E5FF'
        : '#94A3B8';

  return (
    <section
      ref={sectionRef}
      id={`sky-${layer.id}`}
      aria-label={`${layer.name} (${layer.altitudeRange})`}
      className="relative py-20 sm:py-28 lg:py-36 overflow-hidden border-t border-white/10"
    >
      {/* Subtle Contrast Scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            layer.id === 'troposphere'
              ? 'linear-gradient(180deg, rgba(3, 7, 18, 0.36) 0%, rgba(3, 7, 18, 0.48) 100%)'
              : 'linear-gradient(180deg, rgba(3, 7, 18, 0.22) 0%, rgba(3, 7, 18, 0.38) 100%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1440px] pl-5 pr-16 sm:pl-8 sm:pr-20 md:pr-56 lg:pl-12 lg:pr-60">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* 80% Visual Column: Large NASA Atmospheric Photograph */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className={`lg:col-span-7 space-y-5 ${
              isReversed ? 'lg:order-1' : 'lg:order-2'
            }`}
          >
            <div className="group relative aspect-[16/10] w-full rounded-3xl overflow-hidden border border-white/12 shadow-[0_28px_80px_rgba(0,0,0,0.65)]">
              <img
                src={assetPath(layer.image)}
                alt={layer.imageAlt}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(180deg, transparent 48%, rgba(3, 7, 18, 0.78) 100%)',
                }}
              />
              <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between gap-4">
                <span
                  className="font-mono-tech text-[11px] tracking-[0.2em] uppercase"
                  style={{ color: layer.accentColor }}
                >
                  {layer.indexLabel}
                </span>
                <span className="font-mono-tech text-[11px] tracking-[0.16em] text-[#E6F1FF]/85">
                  {layer.altitudeRange}
                </span>
              </div>
            </div>

            {(objects.length > 0 || (layer.id === 'stratosphere' && creatures.length > 0)) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {objects.map((obj) => (
                  <button
                    key={obj.id}
                    type="button"
                    data-cursor="inspect"
                    onClick={() => onSelectObject(obj)}
                    className="btn-interactive group relative flex items-center gap-4 rounded-2xl glass-surface p-3 text-left hover:border-white/25 cursor-pointer"
                  >
                    <div className="relative h-16 w-20 shrink-0 rounded-xl overflow-hidden bg-[#020612]">
                      <img
                        src={assetPath(obj.image)}
                        alt={obj.name}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-sm font-semibold text-[#E6F1FF] truncate group-hover:text-[#00E5FF] transition-colors">
                          {obj.name}
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-[#E6F1FF]/45 group-hover:text-[#00E5FF] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </div>
                      <div className="mt-0.5 font-mono-tech text-[11px] text-[#E6F1FF]/60 truncate">
                        {obj.altitude}
                      </div>
                    </div>
                  </button>
                ))}

                {layer.id === 'stratosphere' &&
                  creatures.map((bird) => (
                    <button
                      key={bird.id}
                      type="button"
                      data-cursor="inspect"
                      onClick={() => onSelectCreature(bird)}
                      className={`btn-interactive group relative flex items-center gap-4 rounded-2xl glass-surface p-3 text-left hover:border-white/25 cursor-pointer ${
                        selectedCreatureId === bird.id ? 'ring-1 ring-[#00E5FF]' : ''
                      }`}
                    >
                      <div className="relative h-16 w-20 shrink-0 rounded-xl overflow-hidden bg-[#020612]">
                        <img
                          src={assetPath(bird.images[0])}
                          alt={bird.name}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-sm font-semibold text-[#E6F1FF] truncate group-hover:text-[#00E5FF] transition-colors">
                            {bird.name}
                          </span>
                          <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-[#E6F1FF]/45 group-hover:text-[#00E5FF] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </div>
                        <div className="mt-0.5 font-mono-tech text-[11px] text-[#00E5FF]/85 truncate">
                          {bird.flightCeiling}
                        </div>
                      </div>
                    </button>
                  ))}
              </div>
            )}
          </motion.div>

          {/* 20% Minimal Text Column */}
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

              <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-[0.06em] text-[#E6F1FF]">
                {layer.name}
              </h2>

              <div className="mt-3">
                <AnimatedAltitudeCounter
                  minKm={layer.minKm}
                  maxKm={layer.maxKm}
                  accentColor={layer.accentColor}
                  reducedMotion={reducedMotion}
                />
              </div>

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

            {/* Layer Biological Presence Indicator */}
            <div
              className="rounded-2xl border p-4 sm:p-5"
              style={{
                borderColor: `${statusColor}40`,
                backgroundColor:
                  layer.lifeStatus.status === 'none'
                    ? 'rgba(15, 23, 42, 0.58)'
                    : 'rgba(255, 255, 255, 0.04)',
              }}
            >
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-sm shrink-0"
                  style={{
                    backgroundColor: statusColor,
                    boxShadow: `0 0 10px ${statusColor}`,
                  }}
                />
                <span
                  className="font-mono-tech text-[11px] font-semibold tracking-[0.2em] uppercase"
                  style={{ color: statusColor }}
                >
                  {layer.lifeStatus.headline}
                </span>
              </div>
              <p className="mt-2 text-xs sm:text-sm text-[#E6F1FF]/82 leading-relaxed">
                {layer.lifeStatus.detail}
              </p>
            </div>

            <div className="rounded-2xl bg-white/[0.05] border border-white/10 p-5">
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

        {/* Troposphere Integrated Aerial Life Grid (Birds, Bats & Flying Insects) */}
        {layer.id === 'troposphere' && creatures.length > 0 && (
          <div className="mt-16 sm:mt-20 pt-12 border-t border-white/10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <p className="font-mono-tech text-xs tracking-[0.22em] uppercase text-[#38BDF8]">
                  Life Inside the Troposphere · 0 – 12 km
                </p>
                <h3 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-[0.06em] text-[#E6F1FF]">
                  AERIAL LIFE OF THE LOWER SKY
                </h3>
              </div>
              <p className="font-editorial-script text-2xl sm:text-3xl text-[#E6F1FF]/78 leading-none">
                Birds, nocturnal bats, and wind-borne insects share this breathing shell.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-5">
              {creatures.map((creature, index) => {
                const isSelected = selectedCreatureId === creature.id;
                const isFeatured =
                  index === 1 || index === 4 || index === 8 || index === 10 || index === 11;
                const colSpanClass = isFeatured ? 'lg:col-span-3' : 'lg:col-span-2';
                const aspectClass = isFeatured ? 'aspect-[16/10]' : 'aspect-[4/3]';

                return (
                  <motion.button
                    key={creature.id}
                    type="button"
                    data-cursor="inspect"
                    onClick={() => onSelectCreature(creature)}
                    initial={reducedMotion ? false : { opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{
                      duration: 0.45,
                      delay: reducedMotion ? 0 : (index % 3) * 0.05,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    whileHover={reducedMotion ? undefined : { y: -4 }}
                    whileTap={reducedMotion ? undefined : { scale: 0.99 }}
                    className={`${colSpanClass} group relative text-left rounded-2xl overflow-hidden glass-surface flex flex-col transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? 'ring-1 ring-[#38BDF8]'
                        : 'hover:border-white/28 hover:shadow-[0_18px_46px_rgba(0,0,0,0.6)]'
                    }`}
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-2 opacity-0 group-hover:opacity-65 transition-opacity duration-300"
                      style={{
                        background: `radial-gradient(circle at 50% 35%, ${creature.accentColor}26 0%, transparent 72%)`,
                      }}
                    />

                    <div className={`relative w-full ${aspectClass} bg-[#020612] overflow-hidden`}>
                      <img
                        src={assetPath(creature.images[0])}
                        alt={`${creature.name} (${creature.scientificName})`}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.06]"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 pointer-events-none"
                        style={{
                          background:
                            'linear-gradient(180deg, transparent 44%, rgba(3, 7, 18, 0.88) 100%)',
                        }}
                      />

                      <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-lg bg-[#030712]/74 border border-white/15 px-2.5 py-1 font-mono-tech text-[10px] tracking-[0.18em] uppercase text-[#E6F1FF]/90 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200">
                        <span>Inspect</span>
                        <ArrowUpRight className="w-3 h-3 text-[#38BDF8]" />
                      </span>
                    </div>

                    <div className="relative p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-baseline justify-between gap-3">
                          <h4 className="font-display text-lg font-semibold text-[#E6F1FF] group-hover:text-[#38BDF8] transition-colors">
                            {creature.name}
                          </h4>
                          <span
                            className="font-mono-tech text-[10px] tracking-[0.12em] uppercase opacity-85 shrink-0 tabular-nums"
                            style={{ color: creature.accentColor }}
                          >
                            {creature.wingspan}
                          </span>
                        </div>

                        <p className="mt-1 font-mono-tech text-[11px] text-[#E6F1FF]/62 truncate">
                          {creature.habitat}
                        </p>

                        <p className="mt-2.5 text-xs sm:text-sm text-[#E6F1FF]/78 leading-relaxed line-clamp-2">
                          {creature.cardFact}
                        </p>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

