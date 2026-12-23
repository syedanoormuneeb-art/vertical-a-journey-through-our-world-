import { motion } from 'motion/react';
import { ArrowDown, ArrowUpRight, Layers } from 'lucide-react';
import { assetPath } from '../../utils/assetPath';

interface CoreHeroProps {
  onBeginDescent: () => void;
  onJumpToCutaway: () => void;
  reducedMotion: boolean;
}

export function CoreHero({
  onBeginDescent,
  onJumpToCutaway,
  reducedMotion,
}: CoreHeroProps) {
  return (
    <section
      aria-label="Dig Down Earth Core Hero"
      className="relative min-h-screen flex items-center pt-28 pb-16 overflow-hidden"
    >
      {/* Subtle Subterranean Planetary Horizon Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[56vw] sm:-bottom-[60vw] left-1/2 -translate-x-1/2 w-[162vw] h-[70vw] rounded-[100%]"
        style={{
          background:
            'radial-gradient(ellipse at 50% 0%, rgba(234, 88, 12, 0.24) 0%, rgba(62, 24, 14, 0.72) 24%, rgba(3, 7, 18, 0.96) 60%)',
          boxShadow: '0 -14px 75px rgba(234, 88, 12, 0.22)',
          borderTop: '1px solid rgba(245, 158, 11, 0.34)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1440px] w-full pl-5 pr-16 sm:pl-8 sm:pr-20 md:pr-52 lg:pl-12 lg:pr-56 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Editorial Typography */}
        <div className="lg:col-span-6 max-w-xl">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="font-mono-tech text-xs tracking-[0.26em] uppercase text-[#F59E0B]">
              0 km · Continental Surface
            </p>

            <h1 className="mt-4 font-display text-4xl sm:text-6xl lg:text-7xl xl:text-8xl font-bold tracking-[0.12em] text-[#E6F1FF] leading-none">
              DIG DOWN
            </h1>

            <p className="mt-3 font-editorial-script text-4xl sm:text-5xl text-[#FBBF24] leading-none">
              Into the living furnace of our world.
            </p>

            <p className="mt-5 font-display text-lg sm:text-xl font-medium text-[#E6F1FF]/92 leading-snug">
              Beneath your feet lies a world of unimaginable heat and pressure.
            </p>

            <p className="mt-3 text-sm sm:text-base text-[#E6F1FF]/74 tracking-wide">
              6,371 kilometres to the centre of our planet.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <motion.button
                type="button"
                onClick={onBeginDescent}
                whileHover={reducedMotion ? undefined : { scale: 1.025 }}
                whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                className="group relative inline-flex items-center gap-3 rounded-xl px-7 py-4 font-display text-xs sm:text-sm font-semibold tracking-[0.2em] text-[#E6F1FF] cursor-pointer whitespace-nowrap border border-[#F59E0B]/60 bg-gradient-to-br from-[#EA580C]/30 to-[#DC2626]/20 shadow-[0_0_32px_rgba(234,88,12,0.28)] hover:border-[#FEF08A]/80 hover:shadow-[0_0_42px_rgba(245,158,11,0.42)] transition-all"
              >
                <span>BEGIN DESCENT</span>
                <ArrowDown className="w-4 h-4 text-[#FBBF24] transition-transform duration-200 group-hover:translate-y-1" />
              </motion.button>

              <motion.button
                type="button"
                onClick={onJumpToCutaway}
                whileHover={reducedMotion ? undefined : { y: -1 }}
                whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                className="btn-interactive group inline-flex items-center gap-2 rounded-xl border border-white/15 bg-black/30 px-5 py-4 font-display text-xs font-semibold tracking-[0.16em] text-[#E6F1FF]/85 hover:border-[#F59E0B]/55 hover:text-[#FEF08A] cursor-pointer whitespace-nowrap"
              >
                <Layers className="w-4 h-4 text-[#EA580C] transition-transform duration-200 group-hover:scale-110" />
                <span>3D EARTH CUTAWAY</span>
              </motion.button>
            </div>
          </motion.div>
        </div>

        {/* Right Photorealistic Planetary & Subterranean Core Portal */}
        <div className="lg:col-span-6 flex items-center justify-center lg:justify-end">
          <motion.button
            type="button"
            data-cursor="inspect"
            onClick={onJumpToCutaway}
            initial={reducedMotion ? false : { opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            whileHover={reducedMotion ? undefined : { y: -4 }}
            aria-label="Jump to interactive 3D Earth Cutaway"
            className="group relative w-full max-w-[540px] aspect-[16/11] rounded-3xl overflow-hidden border border-white/15 bg-[#090505] shadow-[0_32px_90px_rgba(0,0,0,0.75)] cursor-pointer text-left"
          >
            {/* Photorealistic Earth View */}
            <img
              src={assetPath('assets/earth/earth_fallback.jpg')}
              alt="Planet Earth sunlit surface over dark space"
              className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105 opacity-80"
            />

            {/* Geothermal Core Radiance Blending from Below */}
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle at 64% 62%, rgba(254, 240, 138, 0.44) 0%, rgba(245, 158, 11, 0.34) 22%, rgba(220, 38, 38, 0.24) 44%, rgba(3, 7, 18, 0.72) 78%)',
                mixBlendMode: 'screen',
              }}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(180deg, rgba(3, 7, 18, 0.1) 0%, rgba(3, 7, 18, 0.88) 100%)',
              }}
            />

            {/* Subtle Glowing Depth Beacon */}
            <div
              aria-hidden="true"
              className="absolute right-8 sm:right-12 top-1/2 -translate-y-1/2 w-24 h-24 sm:w-32 sm:h-32 rounded-full pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle, rgba(255,251,235,0.95) 0%, rgba(253,224,71,0.65) 28%, rgba(234,88,12,0.28) 60%, transparent 76%)',
                boxShadow: '0 0 64px rgba(245, 158, 11, 0.5)',
              }}
            />

            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex items-end justify-between gap-4">
              <div>
                <div className="font-mono-tech text-[10px] tracking-[0.22em] uppercase text-[#FBBF24]">
                  Interactive 3D Cutaway
                </div>
                <div className="mt-1 font-display text-base sm:text-lg font-semibold text-[#E6F1FF] group-hover:text-[#FEF08A] transition-colors">
                  Slice Open Planet Earth
                </div>
                <div className="mt-0.5 font-mono-tech text-[11px] text-[#E6F1FF]/65">
                  Crust · Mantle · Liquid Iron · Solid Core
                </div>
              </div>

              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-black/45 text-[#FEF08A] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </div>
          </motion.button>
        </div>
      </div>
    </section>
  );
}
