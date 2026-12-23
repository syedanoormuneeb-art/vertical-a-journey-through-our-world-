import { motion } from 'motion/react';
import { ArrowUp } from 'lucide-react';
import { SKY_OBJECTS, type SkyObject } from '../../data/skyData';
import { assetPath } from '../../utils/assetPath';

interface SkyHeroProps {
  onBeginAscent: () => void;
  onSelectObject: (obj: SkyObject) => void;
  reducedMotion: boolean;
}

export function SkyHero({
  onBeginAscent,
  onSelectObject,
  reducedMotion,
}: SkyHeroProps) {
  const heroOrbital = SKY_OBJECTS.find((o) => o.id === 'iss') ?? SKY_OBJECTS[0];

  return (
    <section
      aria-label="Look Up Sky Hero"
      className="relative min-h-screen flex items-center pt-28 pb-16 overflow-hidden"
    >
      {/* Distant Curved Earth Atmospheric Horizon Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[58vw] sm:-bottom-[62vw] left-1/2 -translate-x-1/2 w-[160vw] h-[72vw] rounded-[100%]"
        style={{
          background:
            'radial-gradient(ellipse at 50% 0%, rgba(14, 165, 233, 0.25) 0%, rgba(11, 31, 51, 0.72) 22%, rgba(3, 7, 18, 0.96) 58%)',
          boxShadow: '0 -12px 70px rgba(56, 189, 248, 0.24)',
          borderTop: '1px solid rgba(253, 230, 138, 0.32)',
        }}
      />

      {/* Contrast Scrim for Crisp Typography Over Daylight Sky */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 26% 50%, rgba(3, 7, 18, 0.62) 0%, rgba(3, 7, 18, 0.24) 56%, rgba(3, 7, 18, 0.08) 100%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1440px] w-full pl-5 pr-16 sm:pl-8 sm:pr-20 md:pr-52 lg:pl-12 lg:pr-56 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Left Editorial Typography */}
        <div className="lg:col-span-6 max-w-xl">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="font-mono-tech text-xs tracking-[0.26em] uppercase text-[#FDE68A]">
              0 km · Sea Level Horizon
            </p>

            <h1 className="mt-4 font-display text-4xl sm:text-6xl lg:text-7xl xl:text-8xl font-extrabold tracking-[0.12em] text-[#E6F1FF] leading-none">
              LOOK UP
            </h1>

            <p className="mt-4 font-editorial-script text-4xl sm:text-5xl text-[#FDE68A] leading-none">
              From the air we breathe to the edge of space.
            </p>

            <p className="mt-4 text-sm sm:text-base text-[#E6F1FF]/82 tracking-wide">
              100 kilometres. Five layers. One extraordinary atmosphere.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <motion.button
                type="button"
                onClick={onBeginAscent}
                whileHover={reducedMotion ? undefined : { scale: 1.03 }}
                whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                className="cta-luminous group inline-flex items-center gap-3 rounded-xl px-7 py-4 font-display text-xs sm:text-sm font-semibold tracking-[0.2em] text-[#E6F1FF] cursor-pointer whitespace-nowrap"
              >
                <span>BEGIN ASCENT</span>
                <ArrowUp className="w-4 h-4 text-[#FDE68A] transition-transform duration-200 group-hover:-translate-y-1" />
              </motion.button>
            </div>
          </motion.div>
        </div>

        {/* Right Photorealistic Orbital Limb Centerpiece */}
        <div className="lg:col-span-6 flex items-center justify-center">
          <motion.button
            type="button"
            data-cursor="inspect"
            onClick={() => onSelectObject(heroOrbital)}
            initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            whileHover={reducedMotion ? undefined : { y: -4 }}
            className="group relative w-full max-w-[580px] aspect-[16/10] rounded-3xl overflow-hidden border border-white/12 shadow-[0_30px_90px_rgba(0,0,0,0.72)] cursor-pointer text-left"
          >
            <img
              src={assetPath('assets/sky/karman_horizon.jpg')}
              alt="Earth's thin blue atmospheric limb photographed from orbit"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(180deg, transparent 48%, rgba(3, 7, 18, 0.82) 100%)',
              }}
            />
            <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-[11px] font-mono-tech tracking-[0.16em] uppercase text-[#E6F1FF]/85">
              <span>Orbital Horizon · Kármán Threshold</span>
              <span className="text-[#FDE68A]">100 km →</span>
            </div>
          </motion.button>
        </div>
      </div>
    </section>
  );
}
