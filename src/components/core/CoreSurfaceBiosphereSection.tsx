import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import {
  WILDLIFE_SPECIES,
  type WildlifeSpecies,
} from '../../data/wildlifeData';
import { assetPath } from '../../utils/assetPath';

interface CoreSurfaceBiosphereSectionProps {
  sectionRef: (el: HTMLElement | null) => void;
  onSelectSpecies: (species: WildlifeSpecies) => void;
  selectedSpeciesId?: string | null;
  reducedMotion: boolean;
}

export function CoreSurfaceBiosphereSection({
  sectionRef,
  onSelectSpecies,
  selectedSpeciesId,
  reducedMotion,
}: CoreSurfaceBiosphereSectionProps) {
  return (
    <section
      id="surface-biosphere"
      ref={sectionRef}
      aria-labelledby="core-surface-biosphere-heading"
      className="relative py-20 sm:py-28 lg:py-32 border-t border-white/[0.08]"
    >
      <div className="mx-auto max-w-[1440px] pl-5 pr-16 sm:pl-8 sm:pr-20 md:pr-56 lg:pl-12 lg:pr-60">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="font-mono-tech text-xs tracking-[0.24em] uppercase text-[#F59E0B]">
              0 km · Earth&apos;s Surface — Biosphere
            </p>
            <h2
              id="core-surface-biosphere-heading"
              className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-[0.06em] text-[#E6F1FF]"
            >
              SURFACE BIOSPHERE
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#E6F1FF]/78 max-w-xl">
              Before diving underground, sunlit continents support complex wildlife across every biome.
            </p>
          </div>

          <p className="font-editorial-script text-3xl sm:text-4xl text-[#E6F1FF]/80 leading-none">
            Ten terrestrial icons on Earth&apos;s living crust.
          </p>
        </div>

        {/* Varied Asymmetric Photographic Grid */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-5">
          {WILDLIFE_SPECIES.map((species, index) => {
            const isSelected = selectedSpeciesId === species.id;
            const isWideCard =
              index === 0 || index === 4 || index === 8 || index === 9;
            const colSpanClass = isWideCard ? 'lg:col-span-3' : 'lg:col-span-2';
            const aspectClass = isWideCard ? 'aspect-[16/10]' : 'aspect-[4/3]';

            return (
              <motion.button
                key={species.id}
                type="button"
                data-cursor="inspect"
                onClick={() => onSelectSpecies(species)}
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
                    background: `radial-gradient(circle at 50% 35%, ${species.accentColor}24 0%, transparent 72%)`,
                  }}
                />

                <div
                  className={`relative w-full ${aspectClass} bg-[#020612] overflow-hidden`}
                >
                  <img
                    src={assetPath(species.images[0])}
                    alt={`${species.name} (${species.scientificName})`}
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
                    <ArrowUpRight className="w-3 h-3 text-[#F59E0B]" />
                  </span>
                </div>

                <div className="relative p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-display text-lg font-semibold text-[#E6F1FF] group-hover:text-[#FBBF24] transition-colors">
                        {species.name}
                      </h3>
                      <span
                        className="font-mono-tech text-[10px] tracking-[0.14em] uppercase opacity-80 shrink-0"
                        style={{ color: species.accentColor }}
                      >
                        0 km
                      </span>
                    </div>

                    <p className="mt-1 font-mono-tech text-[11px] text-[#E6F1FF]/62 truncate">
                      {species.habitat}
                    </p>

                    <p className="mt-2.5 text-xs sm:text-sm text-[#E6F1FF]/78 leading-relaxed line-clamp-2">
                      {species.cardFact}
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
