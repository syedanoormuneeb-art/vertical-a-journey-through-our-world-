import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import type {
  UndergroundOrganism,
  UndergroundZoneInfo,
} from '../../data/undergroundLifeData';
import { assetPath } from '../../utils/assetPath';

interface CoreUndergroundZoneSectionProps {
  zone: UndergroundZoneInfo;
  organisms: UndergroundOrganism[];
  sectionRef: (el: HTMLElement | null) => void;
  onSelectOrganism: (organism: UndergroundOrganism) => void;
  selectedOrganismId?: string | null;
  reducedMotion: boolean;
}

export function CoreUndergroundZoneSection({
  zone,
  organisms,
  sectionRef,
  onSelectOrganism,
  selectedOrganismId,
  reducedMotion,
}: CoreUndergroundZoneSectionProps) {
  const isDeepCrust = zone.id === 'deep-crust';

  return (
    <section
      id={zone.id}
      ref={sectionRef}
      aria-labelledby={`underground-zone-${zone.id}`}
      className="relative py-20 sm:py-28 lg:py-32 border-t border-white/[0.08]"
    >
      <div className="mx-auto max-w-[1440px] pl-5 pr-16 sm:pl-8 sm:pr-20 md:pr-56 lg:pl-12 lg:pr-60">
        {/* Header + Concise Scientific Distinction */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 space-y-4"
          >
            <p
              className="font-mono-tech text-xs tracking-[0.22em] uppercase"
              style={{ color: zone.accentColor }}
            >
              {zone.indexLabel}
            </p>
            <h2
              id={`underground-zone-${zone.id}`}
              className="font-display text-3xl sm:text-5xl font-bold tracking-[0.06em] text-[#E6F1FF]"
            >
              {zone.name}
            </h2>
            <p className="font-display text-base sm:text-lg text-[#E6F1FF]/90 leading-snug max-w-xl">
              {zone.subtitle}
            </p>

            <div
              className="inline-flex items-center gap-2.5 rounded-xl border px-3.5 py-2 font-mono-tech text-[11px] tracking-[0.16em] uppercase"
              style={{
                borderColor: `${zone.accentColor}48`,
                backgroundColor: 'rgba(15, 23, 42, 0.55)',
                color: zone.accentColor,
              }}
            >
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-sm shrink-0"
                style={{
                  backgroundColor: zone.accentColor,
                  boxShadow: `0 0 8px ${zone.accentColor}`,
                }}
              />
              <span>{zone.organismNotice}</span>
            </div>
          </motion.div>

          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 space-y-4"
          >
            <ul className="space-y-2.5">
              {zone.bullets.map((bullet) => (
                <li
                  key={bullet}
                  className="flex items-start gap-3 text-sm text-[#E6F1FF]/82 leading-relaxed"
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

            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 sm:p-5">
              <div
                className="font-mono-tech text-[11px] tracking-[0.2em] uppercase"
                style={{ color: zone.accentColor }}
              >
                Did You Know?
              </div>
              <p className="mt-1 text-sm text-[#E6F1FF]/86 leading-relaxed">
                {zone.didYouKnow}
              </p>
            </div>
          </motion.div>
        </div>

        {/* Photographic & Scientific Microscopy Organism Grid */}
        <div
          className={`mt-10 grid gap-5 ${
            isDeepCrust
              ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-6'
          }`}
        >
          {organisms.map((organism, index) => {
            const isSelected = selectedOrganismId === organism.id;
            const colSpanClass = isDeepCrust
              ? 'lg:col-span-2'
              : index === 0 || index === 4
                ? 'lg:col-span-3'
                : index === 5
                  ? 'lg:col-span-3'
                  : 'lg:col-span-2';
            const aspectClass =
              isDeepCrust || index === 0 || index === 4 || index === 5
                ? 'aspect-[16/10]'
                : 'aspect-[4/3]';

            return (
              <motion.button
                key={organism.id}
                type="button"
                data-cursor="inspect"
                onClick={() => onSelectOrganism(organism)}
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
                    ? 'ring-1 ring-[#F59E0B]'
                    : 'hover:border-white/25 hover:shadow-[0_18px_46px_rgba(0,0,0,0.6)]'
                }`}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-2 opacity-0 group-hover:opacity-60 transition-opacity duration-300"
                  style={{
                    background: `radial-gradient(circle at 50% 35%, ${organism.accentColor}24 0%, transparent 72%)`,
                  }}
                />

                <div
                  className={`relative w-full ${aspectClass} bg-[#020612] overflow-hidden`}
                >
                  <img
                    src={assetPath(organism.images[0])}
                    alt={`${organism.name} (${organism.scientificName})`}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.06]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(180deg, transparent 44%, rgba(3, 7, 18, 0.9) 100%)',
                    }}
                  />

                  <span
                    className="absolute bottom-3 left-3.5 font-mono-tech text-[10px] tracking-[0.14em] uppercase"
                    style={{ color: organism.accentColor }}
                  >
                    {organism.badgeLabel}
                  </span>

                  <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-lg bg-[#030712]/74 border border-white/15 px-2.5 py-1 font-mono-tech text-[10px] tracking-[0.18em] uppercase text-[#E6F1FF]/90 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200">
                    <span>Inspect</span>
                    <ArrowUpRight className="w-3 h-3 text-[#F59E0B]" />
                  </span>
                </div>

                <div className="relative p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-display text-lg font-semibold text-[#E6F1FF] group-hover:text-[#FBBF24] transition-colors">
                        {organism.name}
                      </h3>
                      <span
                        className="font-mono-tech text-[10px] tracking-[0.12em] uppercase opacity-80 shrink-0 tabular-nums"
                        style={{ color: organism.accentColor }}
                      >
                        {organism.depthRange}
                      </span>
                    </div>

                    <p className="mt-1 font-mono-tech text-[11px] text-[#E6F1FF]/62 truncate">
                      {organism.habitat}
                    </p>

                    <p className="mt-2.5 text-xs sm:text-sm text-[#E6F1FF]/78 leading-relaxed line-clamp-2">
                      {organism.cardFact}
                    </p>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
