import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { OCEAN_CREATURES, type OceanCreature } from '../../data/oceanData';
import { assetPath } from '../../utils/assetPath';

interface CreatureGalleryProps {
  onSelectCreature: (creature: OceanCreature) => void;
  selectedCreatureId?: string | null;
  reducedMotion: boolean;
}

export function CreatureGallery({
  onSelectCreature,
  selectedCreatureId,
  reducedMotion,
}: CreatureGalleryProps) {
  return (
    <section
      id="creature-gallery"
      aria-label="Deep-Sea Creature Gallery"
      className="relative py-24 sm:py-32 border-t border-white/[0.08]"
    >
      <div className="relative z-10 mx-auto max-w-[1440px] pl-5 pr-16 sm:pl-8 sm:pr-20 md:pr-56 lg:pl-12 lg:pr-60">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="font-mono-tech text-xs tracking-[0.24em] uppercase text-[#00E5FF]">
              Photographic Specimen Archive · 11 Species
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-[0.06em] text-[#E6F1FF]">
              CREATURES OF THE DEEP
            </h2>
          </div>

          <p className="font-editorial-script text-3xl sm:text-4xl text-[#E6F1FF]/80 leading-none">
            Select any species to inspect up close.
          </p>
        </div>

        {/* 11-Species Image-Led Editorial Grid */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {OCEAN_CREATURES.map((creature, index) => {
            const isSelected = selectedCreatureId === creature.id;
            return (
              <motion.button
                key={creature.id}
                type="button"
                data-cursor="inspect"
                onClick={() => onSelectCreature(creature)}
                initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{
                  duration: 0.45,
                  delay: reducedMotion ? 0 : (index % 4) * 0.04,
                  ease: [0.16, 1, 0.3, 1],
                }}
                whileHover={reducedMotion ? undefined : { y: -4 }}
                whileTap={reducedMotion ? undefined : { scale: 0.985 }}
                className={`group relative text-left rounded-2xl overflow-hidden glass-surface flex flex-col transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'ring-1 ring-[#00E5FF]'
                    : 'hover:border-white/25'
                }`}
              >
                {/* Hover Glow Aura */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-2 opacity-0 group-hover:opacity-65 transition-opacity duration-300"
                  style={{
                    background: `radial-gradient(circle at 50% 35%, ${creature.glowColor}26 0%, transparent 72%)`,
                  }}
                />

                {/* Large Photographic Viewport */}
                <div className="relative w-full aspect-[4/3] bg-[#020612] overflow-hidden">
                  <img
                    src={assetPath(creature.images[0])}
                    alt={`${creature.name} (${creature.scientificName})`}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.07]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(180deg, transparent 48%, rgba(3, 7, 18, 0.85) 100%)',
                    }}
                  />

                  {/* Subtle Explore Micro-Indicator */}
                  <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-lg bg-[#030712]/72 border border-white/15 px-2.5 py-1 font-mono-tech text-[10px] tracking-[0.18em] uppercase text-[#E6F1FF]/85 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200">
                    <span>Explore</span>
                    <ArrowUpRight className="w-3 h-3 text-[#00E5FF] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>

                {/* Minimal Unboxed Metadata */}
                <div className="relative p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display text-base sm:text-lg font-semibold text-[#E6F1FF] group-hover:text-[#00E5FF] transition-colors">
                      {creature.name}
                    </h3>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono-tech text-[11px] text-[#E6F1FF]/65">
                      <span style={{ color: creature.glowColor }}>
                        {creature.depthRange}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{creature.zoneLabel}</span>
                    </div>
                    <p className="mt-1.5 text-xs text-[#E6F1FF]/52 truncate">
                      {creature.habitat}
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
