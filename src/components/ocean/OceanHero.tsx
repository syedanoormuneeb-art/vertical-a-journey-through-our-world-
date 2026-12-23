import { motion } from 'motion/react';
import { ArrowDown } from 'lucide-react';
import { assetPath } from '../../utils/assetPath';

interface OceanHeroProps {
  onBeginDescent: () => void;
  reducedMotion: boolean;
}

export function OceanHero({ onBeginDescent, reducedMotion }: OceanHeroProps) {
  return (
    <section
      aria-label="The Deep Ocean Hero"
      className="relative min-h-screen flex items-center pt-28 pb-16 overflow-hidden"
    >
      {/* Full-bleed atmospheric deep ocean backdrop */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 68% 48%, rgba(0, 229, 255, 0.14) 0%, rgba(11, 31, 51, 0.45) 42%, rgba(3, 7, 18, 0.94) 78%)',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1440px] w-full pl-5 pr-16 sm:pl-8 sm:pr-20 md:pr-52 lg:pl-12 lg:pr-56 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Left Editorial Typography */}
        <div className="lg:col-span-6 max-w-xl">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="font-mono-tech text-xs tracking-[0.26em] uppercase text-[#00E5FF]">
              0 m · Epipelagic Threshold
            </p>

            <h1 className="mt-4 font-display text-4xl sm:text-6xl lg:text-7xl xl:text-8xl font-extrabold tracking-[0.12em] text-[#E6F1FF] leading-none">
              THE DEEP
            </h1>

            <p className="mt-4 font-editorial-script text-4xl sm:text-5xl text-[#00E5FF] leading-none">
              Where sunlight ends, life reinvents light.
            </p>

            <p className="mt-4 text-sm sm:text-base text-[#E6F1FF]/78 leading-relaxed max-w-md">
              Earth&apos;s last true wilderness begins beneath the sunlit surface. Scroll to descend 10,000 meters.
            </p>

            <div className="mt-9 flex items-center gap-5">
              <motion.button
                type="button"
                onClick={onBeginDescent}
                whileHover={reducedMotion ? undefined : { scale: 1.03 }}
                whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                className="cta-luminous group inline-flex items-center gap-3 rounded-xl px-7 py-4 font-display text-xs sm:text-sm font-semibold tracking-[0.2em] text-[#E6F1FF] cursor-pointer whitespace-nowrap"
              >
                <span>BEGIN DESCENT</span>
                <ArrowDown className="w-4 h-4 text-[#00E5FF] transition-transform duration-200 group-hover:translate-y-1" />
              </motion.button>
            </div>
          </motion.div>
        </div>

        {/* Right Photorealistic Deep-Ocean Specimen Centerpiece */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 relative flex items-center justify-center"
        >
          <div className="relative w-full max-w-[580px] aspect-[4/3] rounded-3xl overflow-hidden border border-white/10 shadow-[0_30px_90px_rgba(0,0,0,0.75)]">
            <img
              src={assetPath('assets/creatures/jellyfish.png')}
              alt="Deep-sea bioluminescent jellyfish photographed in abyssal darkness"
              className="w-full h-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle at 50% 45%, transparent 45%, rgba(3, 7, 18, 0.72) 100%)',
              }}
            />
            <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-[11px] font-mono-tech tracking-[0.16em] uppercase text-[#E6F1FF]/75">
              <span>Atolla wyvillei · Midnight Zone</span>
              <span className="text-[#00E5FF]">1,000 – 4,000 m</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
